package indexnow

import (
	"bytes"
	"compress/gzip"
	"context"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"reflect"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

func sitemapIndexXML(urls ...string) []byte {
	var b strings.Builder
	b.WriteString(`<?xml version="1.0"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`)
	for _, u := range urls {
		fmt.Fprintf(&b, "<sitemap><loc>%s</loc></sitemap>", u)
	}
	b.WriteString(`</sitemapindex>`)
	return []byte(b.String())
}

func urlsetXML(urls ...string) []byte {
	var b strings.Builder
	b.WriteString(`<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`)
	for _, u := range urls {
		fmt.Fprintf(&b, "<url><loc>%s</loc></url>", u)
	}
	b.WriteString(`</urlset>`)
	return []byte(b.String())
}

func TestReadSitemapPreservesOrderAndBoundsConcurrency(t *testing.T) {
	const count = 40
	children := make([]string, count)
	for i := range count {
		children[i] = fmt.Sprintf("https://example.com/s%02d.xml", i)
	}
	indexBody := sitemapIndexXML(children...)

	var inFlight, maxInFlight atomic.Int64
	h := &http.Client{Transport: roundTrip(func(r *http.Request) (*http.Response, error) {
		if r.URL.Path == "/sitemap.xml" {
			return respond(200, indexBody), nil
		}
		n := inFlight.Add(1)
		defer inFlight.Add(-1)
		for {
			m := maxInFlight.Load()
			if n <= m || maxInFlight.CompareAndSwap(m, n) {
				break
			}
		}
		time.Sleep(15 * time.Millisecond)
		var idx int
		if _, err := fmt.Sscanf(r.URL.Path, "/s%d.xml", &idx); err != nil {
			return respond(404, nil), nil
		}
		return respond(200, urlsetXML(fmt.Sprintf("https://example.com/p%02d", idx))), nil
	})}

	entries, err := ReadSitemap(context.Background(), h, "https://example.com/sitemap.xml")
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	want := make([]string, count)
	got := make([]string, len(entries))
	for i := range count {
		want[i] = fmt.Sprintf("https://example.com/p%02d", i)
	}
	for i, e := range entries {
		got[i] = e.Loc
	}
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("order mismatch:\ngot  %v\nwant %v", got, want)
	}
	if m := maxInFlight.Load(); m > sitemapConcurrency {
		t.Fatalf("max in-flight = %d, want <= %d", m, sitemapConcurrency)
	}
	if m := maxInFlight.Load(); m < 2 {
		t.Fatalf("max in-flight = %d, expected concurrent child fetches", m)
	}
}

func TestReadSitemapReportsRealErrorNotCanceled(t *testing.T) {
	children := make([]string, 20)
	for i := range children {
		children[i] = fmt.Sprintf("https://example.com/s%02d.xml", i)
	}
	indexBody := sitemapIndexXML(children...)

	h := &http.Client{Transport: roundTrip(func(r *http.Request) (*http.Response, error) {
		if r.URL.Path == "/sitemap.xml" {
			return respond(200, indexBody), nil
		}
		if r.URL.Path == "/s03.xml" {
			return respond(503, nil), nil
		}
		select {
		case <-r.Context().Done():
			return nil, r.Context().Err()
		case <-time.After(10 * time.Millisecond):
			return respond(200, urlsetXML("https://example.com/ok")), nil
		}
	})}

	entries, err := ReadSitemap(context.Background(), h, "https://example.com/sitemap.xml")
	if err == nil {
		t.Fatalf("expected error, got %d entries", len(entries))
	}
	if errors.Is(err, context.Canceled) {
		t.Fatalf("expected HTTP 503 error, got cancellation: %v", err)
	}
	if !strings.Contains(err.Error(), "HTTP 503") {
		t.Fatalf("expected HTTP 503 error, got: %v", err)
	}
	if entries != nil {
		t.Fatalf("expected nil entries on failure, got %d", len(entries))
	}
}

func TestReadSitemapRejectsNestedIndexAndTooManyEntries(t *testing.T) {
	nestedIndex := sitemapIndexXML("https://example.com/leaf.xml")
	root := sitemapIndexXML("https://example.com/ok.xml", "https://example.com/nested.xml")
	h := &http.Client{Transport: roundTrip(func(r *http.Request) (*http.Response, error) {
		switch r.URL.Path {
		case "/sitemap.xml":
			return respond(200, root), nil
		case "/nested.xml":
			return respond(200, nestedIndex), nil
		default:
			return respond(200, urlsetXML("https://example.com/p")), nil
		}
	})}
	if _, err := ReadSitemap(context.Background(), h, "https://example.com/sitemap.xml"); err == nil || !strings.Contains(err.Error(), "nested sitemap index") {
		t.Fatalf("expected nested sitemap index error, got %v", err)
	}

	origMax := maxEntries
	maxEntries = 10
	t.Cleanup(func() { maxEntries = origMax })

	var big bytes.Buffer
	big.WriteString(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`)
	for i := range 6 {
		fmt.Fprintf(&big, "<url><loc>https://example.com/%d</loc></url>", i)
	}
	big.WriteString(`</urlset>`)
	bigBytes := big.Bytes()
	root2 := sitemapIndexXML("https://example.com/a.xml", "https://example.com/b.xml")
	h2 := &http.Client{Transport: roundTrip(func(r *http.Request) (*http.Response, error) {
		if r.URL.Path == "/sitemap.xml" {
			return respond(200, root2), nil
		}
		return respond(200, bigBytes), nil
	})}
	if _, err := ReadSitemap(context.Background(), h2, "https://example.com/sitemap.xml"); err == nil || !strings.Contains(err.Error(), "more than 10 URLs") {
		t.Fatalf("expected too-many-URLs error, got %v", err)
	}
}

func TestReadSitemapReusesConnectionsOnDefaultTransport(t *testing.T) {
	var mu sync.Mutex
	addrs := map[string]int{}
	var srv *httptest.Server
	srv = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		mu.Lock()
		addrs[r.RemoteAddr]++
		mu.Unlock()
		if r.URL.Path == "/sitemap.xml" {
			children := make([]string, 32)
			for i := range children {
				children[i] = fmt.Sprintf("%s/s%02d.xml", srv.URL, i)
			}
			_, _ = w.Write(sitemapIndexXML(children...))
			return
		}
		time.Sleep(10 * time.Millisecond)
		_, _ = w.Write(urlsetXML(srv.URL + r.URL.Path))
	}))
	defer srv.Close()

	entries, err := ReadSitemap(context.Background(), &http.Client{Timeout: 10 * time.Second}, srv.URL+"/sitemap.xml")
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if len(entries) != 32 {
		t.Fatalf("got %d entries, want 32", len(entries))
	}
	mu.Lock()
	defer mu.Unlock()
	if len(addrs) > sitemapConcurrency {
		t.Fatalf("33 requests opened %d connections, want <= %d (pooled per-host)", len(addrs), sitemapConcurrency)
	}
}

func TestReadSitemapRejectsCorruptGzipTrailer(t *testing.T) {
	var gz bytes.Buffer
	z := gzip.NewWriter(&gz)
	_, _ = z.Write(urlsetXML("https://example.com/a"))
	_ = z.Close()
	corrupt := append([]byte(nil), gz.Bytes()...)
	corrupt[len(corrupt)-1] ^= 0xff // flip CRC/ISIZE trailer byte

	h := &http.Client{Transport: roundTrip(func(r *http.Request) (*http.Response, error) {
		return respond(200, corrupt), nil
	})}
	if _, err := ReadSitemap(context.Background(), h, "https://example.com/bad.xml.gz"); err == nil {
		t.Fatal("expected corrupt gzip trailer error")
	}
}
