---
name: Bug report
about: Report an issue with the Bing Webmaster CLI
title: ''
labels: bug
assignees: ''
---

<!-- Quickest: run `bwt report-bug -t "what broke"`. It attaches the last failed
command and error with site URLs, keys, and other private values removed, and files this for you. -->

## What happened?

Describe expected and actual behavior.

## Reproduction

Provide the command and redacted output. Never include API keys, OAuth tokens, config or secrets files, or private site data.

## Environment

- `bwt version`:
- OS and architecture:
- Auth method (saved API key / `BWT_API_KEY` / access token):
- Command group (sites / stats / crawl / url / links / sitemaps / submit / indexnow / keywords / quota / fetch / users / params / block / preview-blocks / geo / deeplink-blocks / connected-pages / api / experimental / auth):

## Additional context

If Bing returned an error, include the HTTP status, `api_error_name`, and whether the same data appears in the Bing Webmaster Tools dashboard.
