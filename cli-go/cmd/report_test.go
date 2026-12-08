package cmd

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
)

// fakeGH puts a gh stub first on PATH that logs each call and answers
// `issue list` with listJSON; it returns the log path.
func fakeGH(t *testing.T, listJSON string) string {
	t.Helper()
	if runtime.GOOS == "windows" {
		t.Skip("shell stub")
	}
	binDir := t.TempDir()
	logPath := filepath.Join(binDir, "calls.log")
	script := `#!/bin/sh
echo "ARGS: $*" >> "` + logPath + `"
case "$1 $2" in
  "issue list") printf '%s' '` + listJSON + `' ;;
  "issue create") cat >> "` + logPath + `"; echo "https://github.com/piyush-gambhir/bing-webmaster-cli/issues/42" ;;
  "issue comment") cat >> "` + logPath + `" ;;
esac
`
	if err := os.WriteFile(filepath.Join(binDir, "gh"), []byte(script), 0o755); err != nil {
		t.Fatal(err)
	}
	t.Setenv("PATH", binDir+string(os.PathListSeparator)+os.Getenv("PATH"))
	return logPath
}

func runExecute(f *fake, args ...string) (int, string, string) {
	var out, errOut bytes.Buffer
	a := &app{in: strings.NewReader(""), out: &out, errOut: &errOut, transport: (&fake{}).transport()}
	if f != nil {
		a.transport = f.transport()
	}
	code := execute(context.Background(), a, args)
	return code, out.String(), errOut.String()
}

func TestReportBugFilesScrubbedIssueWithLastFailure(t *testing.T) {
	isolate(t)
	t.Setenv("BWT_NO_UPDATE_NOTIFIER", "1")
	log := fakeGH(t, `[]`)
	t.Setenv("BWT_API_KEY", "bwtkey0123456789abcdef")
	f := &fake{handle: func(*http.Request, string) *http.Response {
		return reply(400, `{"ErrorCode":14,"Message":"NotAuthorized for https://shop.example-private.com/ owner bob@acme.com"}`)
	}}
	if code, _, _ := runExecute(f, "url", "info", "https://shop.example-private.com/p/1", "-s", "https://shop.example-private.com/"); code == 0 {
		t.Fatal("expected the url info call to fail")
	}
	t.Setenv("BWT_API_KEY", "")
	code, out, stderr := runExecute(nil, "report-bug", "-t", "url info fails for bob@acme.com", "-d", "on shop.example-private.com", "-o", "json")
	if code != 0 {
		t.Fatalf("exit %d: %s", code, stderr)
	}
	var res struct{ Action, URL string }
	if err := json.Unmarshal([]byte(out), &res); err != nil || res.Action != "created" || !strings.HasSuffix(res.URL, "/issues/42") {
		t.Fatalf("result = %q (%v)", out, err)
	}
	calls, _ := os.ReadFile(log)
	c := string(calls)
	for _, want := range []string{"issue create -R piyush-gambhir/bing-webmaster-cli --title [bwt] url info fails for <email>",
		"--label agent-report", "bwt url info <value> -s <value>", "### Error", "NotAuthorized"} {
		if !strings.Contains(c, want) {
			t.Errorf("gh calls lack %q:\n%s", want, c)
		}
	}
	for _, leak := range []string{"example-private", "bob@", "bwtkey0123456789abcdef"} {
		if strings.Contains(c, leak) {
			t.Errorf("report leaked %q:\n%s", leak, c)
		}
	}
}

func TestReportBugCommentsOnDuplicateAndDryRunFilesNothing(t *testing.T) {
	isolate(t)
	t.Setenv("BWT_NO_UPDATE_NOTIFIER", "1")
	log := fakeGH(t, `[{"number":7,"title":"[bwt] crash on list","url":"https://github.com/piyush-gambhir/bing-webmaster-cli/issues/7"}]`)
	if code, out, stderr := runExecute(nil, "report-bug", "-t", "crash on list", "--dry-run"); code != 0 || !strings.Contains(out, "Title: [bwt] crash on list") {
		t.Fatalf("dry run: %d %q %q", code, out, stderr)
	}
	if calls, _ := os.ReadFile(log); len(calls) != 0 {
		t.Fatalf("dry run called gh: %s", calls)
	}
	code, out, stderr := runExecute(nil, "report-bug", "-t", "crash on list", "-o", "json", "--read-only")
	if code != 0 || !strings.Contains(out, `"commented"`) || !strings.Contains(out, "/issues/7") {
		t.Fatalf("duplicate: %d %q %q", code, out, stderr)
	}
	if calls, _ := os.ReadFile(log); !strings.Contains(string(calls), "ARGS: issue comment 7") || strings.Contains(string(calls), "issue create") {
		t.Fatalf("expected a comment on #7, got:\n%s", calls)
	}
}

func TestReportBugWithoutGHPrintsLink(t *testing.T) {
	isolate(t)
	t.Setenv("BWT_NO_UPDATE_NOTIFIER", "1")
	t.Setenv("PATH", t.TempDir()) // no gh on PATH
	code, out, stderr := runExecute(nil, "report-bug", "-t", "something broke")
	if code != 0 || !strings.HasPrefix(out, "https://github.com/piyush-gambhir/bing-webmaster-cli/issues/new?") {
		t.Fatalf("%d %q %q", code, out, stderr)
	}
}

func TestReportBugRemovesTypedValuesFromError(t *testing.T) {
	isolate(t)
	t.Setenv("BWT_NO_UPDATE_NOTIFIER", "1")
	fakeGH(t, `[]`)
	t.Setenv("BWT_API_KEY", "bwtkey0123456789abcdef")
	f := &fake{handle: func(*http.Request, string) *http.Response {
		return reply(400, `{"ErrorCode":3,"Message":"InvalidParameter: no data for zorblaxco widgets"}`)
	}}
	if code, _, _ := runExecute(f, "keywords", "stats", "zorblaxco widgets"); code == 0 {
		t.Fatal("expected the keyword call to fail")
	}
	t.Setenv("BWT_API_KEY", "")
	code, out, stderr := runExecute(nil, "report-bug", "-t", "keywords stats fails", "--dry-run")
	if code != 0 || !strings.Contains(out, "### Error") || !strings.Contains(out, "InvalidParameter") {
		t.Fatalf("%d %q %q", code, out, stderr)
	}
	if strings.Contains(strings.ToLower(out), "zorblaxco") {
		t.Fatalf("report kept a typed value:\n%s", out)
	}
}

func TestReportBugOffSwitch(t *testing.T) {
	isolate(t)
	t.Setenv("BWT_NO_UPDATE_NOTIFIER", "1")
	log := fakeGH(t, `[]`)
	t.Setenv("BWT_API_KEY", "bwtkey0123456789abcdef")
	t.Setenv("BWT_NO_BUG_REPORTS", "1")
	f := &fake{handle: func(*http.Request, string) *http.Response {
		return reply(400, `{"ErrorCode":3,"Message":"InvalidParameter"}`)
	}}
	if code, _, _ := runExecute(f, "keywords", "stats", "widgets"); code == 0 {
		t.Fatal("expected the keyword call to fail")
	}
	if _, err := os.Stat(filepath.Join(filepath.Dir(os.Getenv("BWT_CONFIG")), "last-failure.json")); err == nil {
		t.Fatal("a failure was recorded with BWT_NO_BUG_REPORTS=1")
	}
	code, _, stderr := runExecute(nil, "report-bug", "-t", "something broke")
	if code == 0 || !strings.Contains(stderr, "BWT_NO_BUG_REPORTS") {
		t.Fatalf("report-bug while off: %d %q", code, stderr)
	}
	if calls, _ := os.ReadFile(log); len(calls) != 0 {
		t.Fatalf("gh was called while reporting is off: %s", calls)
	}
	if msg := crashed("boom"); strings.Contains(msg, "report-bug") {
		t.Fatalf("crash hint mentions report-bug while off: %q", msg)
	}
}
