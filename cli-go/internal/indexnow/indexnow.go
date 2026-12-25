package indexnow

import (
	"bytes"
	"compress/gzip"
	"context"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"encoding/xml"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"regexp"
	"strings"
	"sync"
	"sync/atomic"
	"time"
)

var Endpoints = map[string]string{
	"indexnow": "https://api.indexnow.org/indexnow",
	"bing":     "https://www.bing.com/indexnow",
}

const MaxBatch = 10000

var keyPattern = regexp.MustCompile(`^[A-Za-z0-9-]{8,128}$`)

func GenerateKey() (string, error) {
	b := make([]byte, 16)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return hex.EncodeToString(b), nil
}

func ValidKey(k string) bool { return keyPattern.MatchString(k) }

func DefaultKeyLocation(host, key string) string { return "https://" + host + "/" + key + ".txt" }

func CanonicalHost(ctx context.Context, h *http.Client, host string) (string, error) {
	c := *h
	c.CheckRedirect = func(req *http.Request, via []*http.Request) error {
		if len(via) >= 5 {
			return errors.New("too many redirects")
		}
		return nil
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, "https://"+host+"/", nil)
	if err != nil {
		return host, err
	}
	res, err := c.Do(req)
	if err != nil {
		return host, err
	}
	defer res.Body.Close()
	_, _ = io.Copy(io.Discard, io.LimitReader(res.Body, 1<<16))
	final := strings.ToLower(res.Request.URL.Hostname())
	if final == "" || final == host {
		return host, nil
	}
	if final == "www."+host || host == "www."+final {
		return final, nil
	}
	return host, nil
}

func HostOf(raw string) (string, error) {
	u, err := url.Parse(raw)
	if err != nil || (u.Scheme != "http" && u.Scheme != "https") || u.Host == "" {
		return "", fmt.Errorf("not an absolute http(s) URL: %q", raw)
	}
	return strings.ToLower(u.Host), nil
}

func CheckKey(ctx context.Context, h *http.Client, keyLocation, key string) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, keyLocation, nil)
	if err != nil {
		return err
	}
	req.Header.Set("User-Agent", "bwt")
	client := *h
	client.CheckRedirect = func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }
	res, err := client.Do(req)
	if err != nil {
		return fmt.Errorf("could not fetch %s: %w", keyLocation, err)
	}
	defer res.Body.Close()
	if res.StatusCode >= 300 && res.StatusCode < 400 {
		loc := res.Header.Get("Location")
		msg := fmt.Sprintf("%s redirects to %s (HTTP %d); host the key file at the exact location", keyLocation, loc, res.StatusCode)
		if u, err := url.Parse(loc); err == nil && u.Host != "" {
			msg += fmt.Sprintf(". If your pages are served from %s, use --host %s so the key and the submitted URLs share a host", u.Host, u.Host)
		}
		return errors.New(msg)
	}
	if res.StatusCode != http.StatusOK {
		return fmt.Errorf("%s returned HTTP %d; upload a text file containing only the key", keyLocation, res.StatusCode)
	}
	b, err := io.ReadAll(io.LimitReader(res.Body, 1024))
	if err != nil {
		return err
	}
	if got := strings.TrimSpace(string(b)); got != key {
		return fmt.Errorf("%s does not contain the expected key", keyLocation)
	}
	return nil
}

type Batch struct {
	Host string   `json:"host" yaml:"host"`
	URLs []string `json:"urls" yaml:"urls"`
}

func Plan(urls []string, max int) ([]Batch, error) {
	if max <= 0 || max > MaxBatch {
		max = MaxBatch
	}
	seen := map[string]bool{}
	byHost := map[string][]string{}
	var hosts []string
	for _, raw := range urls {
		raw = strings.TrimSpace(raw)
		if raw == "" || seen[raw] {
			continue
		}
		host, err := HostOf(raw)
		if err != nil {
			return nil, err
		}
		seen[raw] = true
		if _, ok := byHost[host]; !ok {
			hosts = append(hosts, host)
		}
		byHost[host] = append(byHost[host], raw)
	}
	var batches []Batch
	for _, host := range hosts {
		list := byHost[host]
		for len(list) > 0 {
			n := min(max, len(list))
			batches = append(batches, Batch{Host: host, URLs: list[:n]})
			list = list[n:]
		}
	}
	if len(batches) == 0 {
		return nil, errors.New("no URLs to submit")
	}
	return batches, nil
}

func Meaning(status int) (string, bool) {
	switch status {
	case 200:
		return "received", true
	case 202:
		return "received; key validation pending", true
	case 400:
		return "bad request: invalid format", false
	case 403:
		return "key not valid: the key file was not found or does not match", false
	case 422:
		return "unprocessable: URLs do not belong to the host, or the key does not match the protocol", false
	case 429:
		return "too many requests (potential spam); slow down", false
	default:
		return http.StatusText(status), false
	}
}

type Result struct {
	Host    string `json:"host" yaml:"host"`
	Count   int    `json:"count" yaml:"count"`
	Status  int    `json:"http_status" yaml:"http_status"`
	Meaning string `json:"meaning" yaml:"meaning"`
	OK      bool   `json:"ok" yaml:"ok"`
}

func Submit(ctx context.Context, h *http.Client, endpoint string, b Batch, key, keyLocation string) (Result, error) {
	body := map[string]any{"host": b.Host, "key": key, "urlList": b.URLs}
	if keyLocation != "" {
		body["keyLocation"] = keyLocation
	}
	payload, err := json.Marshal(body)
	if err != nil {
		return Result{}, err
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, endpoint, bytes.NewReader(payload))
	if err != nil {
		return Result{}, err
	}
	req.Header.Set("Content-Type", "application/json; charset=utf-8")
	req.Header.Set("User-Agent", "bwt")
	client := *h
	client.CheckRedirect = func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }
	res, err := client.Do(req)
	if err != nil {
		return Result{}, fmt.Errorf("IndexNow request failed: %w", err)
	}
	defer res.Body.Close()
	_, _ = io.Copy(io.Discard, io.LimitReader(res.Body, 64<<10))
	meaning, ok := Meaning(res.StatusCode)
	return Result{Host: b.Host, Count: len(b.URLs), Status: res.StatusCode, Meaning: meaning, OK: ok}, nil
}

type Entry struct {
	Loc     string `xml:"loc"`
	LastMod string `xml:"lastmod"`
}

const (
	maxSitemapBytes    = 50 << 20
	maxChildren        = 1000
	sitemapConcurrency = 8
)

var (
	maxEntries        = 500000
	errTooManyEntries = errors.New("sitemaps list more than 500000 URLs")
)

func ReadSitemap(ctx context.Context, h *http.Client, sitemapURL string) ([]Entry, error) {
	if h == nil {
		h = &http.Client{}
	}
	client := h
	if h.Transport == nil {
		if base, ok := http.DefaultTransport.(*http.Transport); ok {
			tr := base.Clone()
			tr.MaxIdleConnsPerHost = max(tr.MaxIdleConnsPerHost, sitemapConcurrency)
			defer tr.CloseIdleConnections()
			c := *h
			c.Transport = tr
			client = &c
		}
	}
	root, children, err := readOne(ctx, client, sitemapURL)
	if err != nil {
		return nil, err
	}
	if len(children) == 0 {
		return root, nil
	}
	if len(children) > maxChildren {
		return nil, fmt.Errorf("sitemap index lists %d sitemaps; the limit is %d", len(children), maxChildren)
	}
	if len(children) == 1 {
		entries, nested, err := readOne(ctx, client, children[0].Loc)
		if err != nil {
			return nil, err
		}
		if len(nested) > 0 {
			return nil, fmt.Errorf("%s is a nested sitemap index; only one level is supported", children[0].Loc)
		}
		if len(entries) > maxEntries {
			return nil, fmt.Errorf("sitemaps list more than %d URLs", maxEntries)
		}
		return entries, nil
	}

	walkCtx, cancel := context.WithCancel(ctx)
	defer cancel()

	results := make([][]Entry, len(children))
	errs := make([]error, len(children))
	var total atomic.Int64
	var failed atomic.Bool

	jobs := make(chan int, len(children))
	for i := range children {
		jobs <- i
	}
	close(jobs)

	workers := min(sitemapConcurrency, len(children))
	var wg sync.WaitGroup
	wg.Add(workers)
	for range workers {
		go func() {
			defer wg.Done()
			for i := range jobs {
				if failed.Load() {
					return
				}
				entries, nested, err := readOne(walkCtx, client, children[i].Loc)
				if err != nil {
					errs[i] = err
					failed.Store(true)
					cancel()
					return
				}
				if len(nested) > 0 {
					errs[i] = fmt.Errorf("%s is a nested sitemap index; only one level is supported", children[i].Loc)
					failed.Store(true)
					cancel()
					return
				}
				if total.Add(int64(len(entries))) > int64(maxEntries) {
					errs[i] = errTooManyEntries
					failed.Store(true)
					cancel()
					return
				}
				results[i] = entries
			}
		}()
	}
	wg.Wait()

	var firstErr error
	for _, err := range errs {
		if err == nil {
			continue
		}
		if firstErr == nil || (errors.Is(firstErr, context.Canceled) && !errors.Is(err, context.Canceled)) {
			firstErr = err
		}
	}
	if firstErr != nil {
		if errors.Is(firstErr, errTooManyEntries) {
			return nil, fmt.Errorf("sitemaps list more than %d URLs", maxEntries)
		}
		return nil, firstErr
	}

	totalLen := 0
	for _, entries := range results {
		totalLen += len(entries)
	}
	all := make([]Entry, 0, totalLen)
	for _, entries := range results {
		all = append(all, entries...)
	}
	return all, nil
}

func readOne(ctx context.Context, h *http.Client, sitemapURL string) (urls, sitemaps []Entry, err error) {
	if _, err := HostOf(sitemapURL); err != nil {
		return nil, nil, err
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, sitemapURL, nil)
	if err != nil {
		return nil, nil, err
	}
	req.Header.Set("User-Agent", "bwt")
	res, err := h.Do(req)
	if err != nil {
		return nil, nil, fmt.Errorf("could not fetch sitemap %s: %w", sitemapURL, err)
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return nil, nil, fmt.Errorf("sitemap %s returned HTTP %d", sitemapURL, res.StatusCode)
	}
	b, err := io.ReadAll(io.LimitReader(res.Body, maxSitemapBytes+1))
	if err != nil {
		return nil, nil, err
	}
	if len(b) >= 2 && b[0] == 0x1f && b[1] == 0x8b {
		z, err := gzip.NewReader(bytes.NewReader(b))
		if err != nil {
			return nil, nil, fmt.Errorf("sitemap %s: %w", sitemapURL, err)
		}
		b, err = io.ReadAll(io.LimitReader(z, maxSitemapBytes+1))
		cerr := z.Close()
		if err != nil {
			return nil, nil, fmt.Errorf("sitemap %s: %w", sitemapURL, err)
		}
		if len(b) <= maxSitemapBytes && cerr != nil {
			return nil, nil, fmt.Errorf("sitemap %s: %w", sitemapURL, cerr)
		}
	}
	if len(b) > maxSitemapBytes {
		return nil, nil, fmt.Errorf("sitemap %s exceeds 50 MB", sitemapURL)
	}
	var doc struct {
		XMLName  xml.Name
		URLs     []Entry `xml:"url"`
		Sitemaps []Entry `xml:"sitemap"`
	}
	if err := xml.Unmarshal(b, &doc); err != nil {
		return nil, nil, fmt.Errorf("sitemap %s is not valid XML", sitemapURL)
	}
	switch doc.XMLName.Local {
	case "urlset":
		return doc.URLs, nil, nil
	case "sitemapindex":
		return nil, doc.Sitemaps, nil
	default:
		return nil, nil, fmt.Errorf("sitemap %s has root <%s>, expected urlset or sitemapindex", sitemapURL, doc.XMLName.Local)
	}
}

var lastmodLayouts = []string{time.RFC3339Nano, "2006-01-02T15:04Z07:00", "2006-01-02"}

func ParseLastMod(s string) (time.Time, bool) {
	s = strings.TrimSpace(s)
	for _, layout := range lastmodLayouts {
		if t, err := time.Parse(layout, s); err == nil {
			return t, true
		}
	}
	return time.Time{}, false
}

func ChangedSince(entries []Entry, since time.Time) (kept []string, missingLastmod int) {
	sy, sm, sd := since.Date()
	floor := time.Date(sy, sm, sd, 0, 0, 0, 0, time.UTC)
	for _, e := range entries {
		t, ok := ParseLastMod(e.LastMod)
		if !ok {
			missingLastmod++
			continue
		}
		y, m, d := t.Date()
		if !time.Date(y, m, d, 0, 0, 0, 0, time.UTC).Before(floor) {
			kept = append(kept, strings.TrimSpace(e.Loc))
		}
	}
	return kept, missingLastmod
}
