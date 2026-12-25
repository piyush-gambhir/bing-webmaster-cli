package cmd

import (
	"encoding/json"
	"net/http"
	"path/filepath"
	"testing"
)

func TestUserAddReusesGetUserSitesForBareHost(t *testing.T) {
	const sitesJSON = `{"d":[` +
		`{"Url":"https://www.example.com/","IsVerified":true,"AuthenticationCode":"AUTHCODE"},` +
		`{"Url":"https://sub.example.com/","IsVerified":true,"AuthenticationCode":"SUBCODE"}` +
		`]}`

	cases := []struct {
		name     string
		args     []string
		wantSite string
		wantDel  string
		wantCode string
	}{
		{
			name:     "bare host without auth-code reuses sites",
			args:     []string{"--site", "example.com", "users", "add", "dev@example.com", "--role", "read-only", "-o", "json"},
			wantSite: "https://www.example.com/",
			wantDel:  "https://www.example.com/",
			wantCode: "AUTHCODE",
		},
		{
			name:     "bare host with delegated-url and no auth-code reuses sites",
			args:     []string{"--site", "example.com", "users", "add", "dev@example.com", "--role", "read-write", "--delegated-url", "https://sub.example.com/", "-o", "json"},
			wantSite: "https://www.example.com/",
			wantDel:  "https://sub.example.com/",
			wantCode: "SUBCODE",
		},
		{
			name:     "full URL without auth-code fetches sites once",
			args:     []string{"--site", "https://www.example.com/", "users", "add", "dev@example.com", "--role", "admin", "-o", "json"},
			wantSite: "https://www.example.com/",
			wantDel:  "https://www.example.com/",
			wantCode: "AUTHCODE",
		},
		{
			name:     "bare host with auth-code fetches sites once",
			args:     []string{"--site", "example.com", "users", "add", "dev@example.com", "--role", "read-only", "--auth-code", "MANUAL", "-o", "json"},
			wantSite: "https://www.example.com/",
			wantDel:  "https://www.example.com/",
			wantCode: "MANUAL",
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			isolate(t)
			t.Setenv("BWT_API_KEY", "k")

			var getSitesCalls, addRoleCalls int
			var addBody map[string]any
			f := &fake{handle: func(r *http.Request, body string) *http.Response {
				switch filepath.Base(r.URL.Path) {
				case "GetUserSites":
					getSitesCalls++
					return reply(200, sitesJSON)
				case "AddSiteRoles":
					addRoleCalls++
					if err := json.Unmarshal([]byte(body), &addBody); err != nil {
						t.Errorf("invalid AddSiteRoles body %q: %v", body, err)
					}
					return reply(200, `{"d":null}`)
				default:
					t.Errorf("unexpected call %s %s", r.Method, r.URL.Path)
					return reply(500, "{}")
				}
			}}

			res := run(t, f, "", tc.args...)
			if res.err != nil {
				t.Fatalf("unexpected error: %v (out=%q err=%q)", res.err, res.out, res.errOut)
			}
			if getSitesCalls != 1 {
				t.Fatalf("GetUserSites calls = %d; want 1", getSitesCalls)
			}
			if addRoleCalls != 1 {
				t.Fatalf("AddSiteRoles calls = %d; want 1", addRoleCalls)
			}
			if addBody["siteUrl"] != tc.wantSite || addBody["delegatedUrl"] != tc.wantDel || addBody["authenticationCode"] != tc.wantCode {
				t.Fatalf("AddSiteRoles body = %#v; want siteUrl=%q delegatedUrl=%q authenticationCode=%q",
					addBody, tc.wantSite, tc.wantDel, tc.wantCode)
			}
		})
	}
}
