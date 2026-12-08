---
name: bwt
description: "Guide for driving Bing Webmaster Tools from the terminal with the `bwt` CLI. Use whenever the user mentions Bing Webmaster Tools, Bing search performance (clicks, impressions, top queries or pages for their site on Bing), Bing crawl stats or crawl issues, submitting URLs, sitemaps or page content to Bing, IndexNow, Bing keyword research, inbound links Bing found, blocking URLs or page previews in Bing, geo targeting, URL parameters, Fetch as Bingbot, or delegating Bing Webmaster access to users."
---

# Bing Webmaster Tools CLI: agent guide

The `bwt` binary talks to the Bing Webmaster JSON API (all 59 non-obsolete methods) and IndexNow. Always
pass `-o json --no-input`; data goes to stdout, notes and errors to stderr.

## Setup check

```bash
bwt auth status -o json            # active credential source and default site; no network call
bwt auth status --verify -o json   # plus one GetUserSites call
bwt doctor -o json                 # config, credentials, site, PATH
```

Not logged in? Ask the user to run `bwt auth login` (it needs their API key from Bing Webmaster Tools >
Settings > API Access > API Key). In CI, set `BWT_API_KEY`. Never print, echo, or invent a key; prefer the
environment variable over `--api-key`, which lands in shell history.

Several accounts: each login is a profile (`bwt auth list -o json`). Pass `--profile <name>` for one command;
don't run `bwt auth use` or `bwt sites use` unless asked.

## Sites

`--site`/`-s` > `BWT_SITE` > the profile's default site. Use a URL exactly as `bwt sites list -o json` prints
it (scheme and trailing slash), or a bare host (`example.com`), which is matched; an ambiguous match is an
error. Site URLs are the user's private data: keep them out of anything you publish.

## Safety

- Use `--read-only` unless the user asked for a change; it blocks every Bing write, local credential change,
  and self-update before any request. `BWT_READ_ONLY=1` cannot be undone by a flag.
- Preview every write with `--dry-run` (prints the requests, sends nothing) and show the plan.
- `sites remove`, `sitemaps remove`, `users remove`, `block add --request full-removal`, `submit content`,
  `experimental site-move submit`, and `api` writes need `--yes` under `--no-input`. Pass it only when the
  user asked for that exact change. Other writes (other `remove`/`add` commands) run without a prompt.
- Unsure whether a command writes? `bwt commands resolve -- <args>` reports its `effect` without running it.
- Quota: `bwt quota -o json` before large `submit urls` runs; repeated submissions spend quota, even for the
  same URL. No automatic retries: on `ThrottleUser`/`ThrottleHost`/HTTP 429, stop; don't loop.

## Core workflows

```bash
# sites
bwt sites list -o json

# search performance (Bing's top rows; filters are local)
bwt stats summary --days 28 --compare previous -o json      # site totals with the window stated
bwt stats traffic --since 2026-11-01 -o json                # clicks and impressions by day
bwt stats queries --sort clicks --limit 20 -o json
bwt stats pages --sort impressions --limit 20 -o json
bwt stats query-pages "running shoes" -o json               # pages ranking for a query
bwt stats page-queries https://www.example.com/shoes/ -o json

# crawl health and URLs
bwt crawl stats -o json
bwt crawl issues -o json
bwt url info https://www.example.com/shoes/ -o json
bwt url children https://www.example.com/blog/ --all -o json
bwt links counts --all -o json

# sitemaps and submission
bwt sitemaps list -o json
bwt sitemaps submit https://www.example.com/sitemap.xml --dry-run
bwt submit urls https://www.example.com/new-page --check-quota --dry-run
bwt submit urls --file urls.txt --dry-run

# IndexNow (preferred for new or changed URLs: no Bing quota, other engines get it too)
bwt indexnow key generate --host www.example.com    # then upload KEY.txt to that host's root
bwt indexnow key check --host www.example.com -o json
bwt indexnow submit --sitemap https://www.example.com/sitemap.xml --changed-since 2026-11-01 --dry-run

# keyword research (market data, not the site's own performance)
bwt keywords related "running shoes" --country us --language en-US -o json
bwt keywords stats "running shoes" -o json

# Fetch as Bingbot
bwt fetch request https://www.example.com/new-page
bwt fetch list -o json
```

## What the data means

- `stats` returns Bing's top rows only; the API has no date range or paging, so `--since`, `--until`,
  `--limit`, and `--sort` are local (`filtered_locally: true`). Never sum query or page rows into site
  totals; use `stats summary`. Positions are raw values with an undocumented scale. New or low-traffic sites
  return no rows.
- Never call a submission "indexed": `submit urls`, `submit content`, and `indexnow submit` report what was
  received. `url info` has no indexed verdict; `UnknownError` on URL methods means Bing gave no answer
  (seen on sites without crawl data), not "not indexed".
- Empty `links` or `crawl issues` results don't prove the site is healthy; say so.
- JSON keeps Bing's field names (`Url`, `Clicks`); dates are RFC 3339; `--raw` shows the wire format.
- `experimental site-move` returned HTTP 404 in live checks; avoid it unless the user explicitly asks.

## Anything else: raw API

```bash
bwt api methods -o json                    # every Bing method: verb, read/write effect, status, command
bwt api GetCrawlSettings --param siteUrl=https://www.example.com/ -o json
bwt api SubmitUrlBatch --data '{"siteUrl":"https://www.example.com/","urlList":["https://www.example.com/a"]}' --dry-run
```

Known methods use their documented verb and effect; write methods ask for `--yes` and are blocked by
`--read-only`, as are unknown methods (which need `--http GET|POST`).

## When the CLI itself breaks

If a `bwt` command crashes, returns wrong or missing data, gives an error that doesn't say what to do, or a
feature you need is missing, report it right away (no need to ask):

```bash
bwt report-bug -t "<one line: what broke>" -d "<what you ran, expected, and got>"
```

The last failed command and its error are attached and scrubbed automatically (values you typed, site
URLs, ids, names, numbers, emails, hosts, keys removed); it prints the issue URL. `--dry-run` shows the
report first. Reports are **public**: describe the behavior, never the data. No site URLs, domains,
keywords, account or people names, and no ids in the title or description. Don't report invalid keys,
`NotAuthorized`, quota or throttling errors, your own invalid input, or Bing outages (HTTP 5xx). If it
says bug reports are turned off (`NO_BUG_REPORTS` or `BWT_NO_BUG_REPORTS`), don't report and don't work
around it.

## Errors

Exit code 1 (2 for a crash). Under `-o json`, stderr is `{"error": ..., "method": ..., "http_status": N, "api_error_code":
N, "api_error_name": ...}` (Bing fields only when Bing answered). `InvalidApiKey`: ask the user to run
`bwt auth login`. `NotAuthorized`: wrong site URL or no access; check `bwt sites list`. Geo country and
deep-link market codes are lowercased for you.

Full reference: [docs/commands.md](../docs/commands.md) (or `bwt <command> --help`); method map:
[docs/api-coverage.md](../docs/api-coverage.md).
