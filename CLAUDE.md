# Bing Webmaster CLI agent guide

Use `bwt --help` and `docs/commands.md` for current flags; `bwt/SKILL.md` has operational guidance.

- Implementation: Go/Cobra in `cli-go/`; module `github.com/piyush-gambhir/bing-webmaster-cli/cli-go`.
- `make test`, `make vet`, `make build`, and `make docs` run from the repo root. `make docs` regenerates
  both `docs/commands.md` and `docs/api-coverage.md`. A unit test fails when `api-coverage.md` drifts;
  CI fails when either drifts.
- Every Bing method lives in `internal/registry` with its verb, parameters, and effect. Commands declare
  the methods they call with `annotate`, which sets `mutates` and `experimental` from the registry. Never
  hand-write those annotations for registry methods, and never classify effect by HTTP verb.
- The registry is tested against the vendored documentation snapshot
  (`internal/registry/testdata/bing-webmaster-api.methods.json`). When upstream changes, refresh it as
  `docs/compatibility.md` describes and update the sha256 there.
- Adding or reclassifying a command changes the safety manifest digest in `cmd/safety_manifest_test.go`;
  review the annotations, then update the digest deliberately.
- Credentials: secrets go to the OS keychain through `internal/secrets`; the plaintext file is only for
  explicit `--insecure-storage`. Never write secrets to the config file, stdout, logs, or errors. API keys
  travel in the URL, so keep using the client's redaction.
- Login is an API key: `bwt auth login` checks it with Bing before saving. There is no browser OAuth login,
  because Bing's OAuth registration rejects loopback redirect URIs (verified 2026-10-04); do not add one back
  without a public redirect design. `--access-token` / `BWT_ACCESS_TOKEN` stay for externally obtained tokens.
- Bing quirks verified live: country codes (geo) and market codes (deep-link blocks) must be lowercase;
  URL information methods returned UnknownError on a site without crawl data (cause undocumented, so never
  report it as "not indexed"); GetSiteMoves returns 404.
- Preserve stdout as command data and stderr as diagnostics. No automatic retries, and no background calls
  except one: the update notice's release check (`cmd/notify.go`, `internal/update`). It runs at most once a
  day, only when stderr is a terminal, never for `update`, `version`, `completion`, `help`, or dev builds,
  and is off under `CI`, `--quiet`, `BWT_NO_UPDATE_NOTIFIER`, or `NO_UPDATE_NOTIFIER`. Only the one run
  a day that sends the check waits for it, at most `update.NoticeWait` (1s) after the output; a cached answer
  never waits. Do not add others.
- Do not present performance rows as complete, submissions as indexed, or empty legacy results as healthy.
- Tests use fake transports, temporary configs, and `keyring.MockInit()`; never the network or a real keychain.
- Document user-visible changes in README.md, docs/, `bwt/SKILL.md`, and the guide pages in
  `web/content/docs/`. The site's command reference and API coverage pages are generated from `docs/` by
  `web/scripts/sync-reference.mjs`; never edit `web/content/docs/reference/` by hand (it is gitignored).
- When commands, flags, or auth change, also update `docs/llms.txt` (every top-level command is listed there)
  and `docs/CREDENTIALS.md`.
- Releases: bump `cli-go/VERSION` in a pull request; merging to `main` tags and publishes it (see
  CONTRIBUTING.md). Never push release tags by hand. `main` requires pull requests and passing checks.

## Bug reports from agents

`bwt report-bug` (`cmd/report.go`, `internal/report`) files scrubbed public GitHub issues labeled
`agent-report`. `execute` in `cmd/root.go` records every failed command (masked, with its typed values
removed from the error via `MaskArgsValues` and `Config.Values`) and panic for it. `NO_BUG_REPORTS` or
`BWT_NO_BUG_REPORTS` turns all of it off (`report.Disabled`), including the crash hint. Reports are public,
so scrubbing errs toward removing too much. `internal/report` is dependency-free and copied verbatim from
the reference copy in linear-cli; never edit it here, change it there first and keep the copies in sync. `reportHosts` may list only
public hosts that are identical for every user: site URLs identify the user and must stay scrubbed. Triage
with `gh issue list -R piyush-gambhir/bing-webmaster-cli --label agent-report`.
