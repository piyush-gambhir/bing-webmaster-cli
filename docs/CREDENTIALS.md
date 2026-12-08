# Credentials and configuration

`bwt` signs Bing Webmaster API calls with an API key. One key belongs to your Microsoft account and covers
every site you can access in Bing Webmaster Tools. [auth.md](auth.md) walks through login, troubleshooting,
and why there is no browser OAuth login.

## Which credential is used

For each command, the first of these that is set wins:

1. `--access-token <token>` (a bearer token obtained elsewhere)
2. `BWT_ACCESS_TOKEN`
3. `--api-key <key>`
4. `BWT_API_KEY`
5. The profile named by `--profile` or `BWT_PROFILE`
6. The current profile (`bwt auth use <name>`)

`bwt auth status` shows which source is active without a network call; `--verify` adds one `GetUserSites`
check. `bwt doctor` runs the same checks plus config permissions and PATH.

## API key (the normal method)

```bash
bwt auth login                                          # opens Bing Webmaster Tools, hidden prompt
bwt auth login --profile client-b                       # a second account
printf '%s' "$KEY" | bwt auth login --no-input --profile ci   # from stdin, for scripts
BWT_API_KEY=... bwt sites list -o json                  # use a key without saving it
```

Get the key in Bing Webmaster Tools under **Settings (gear icon) > API Access > API Key**. Login checks the
key with one `GetUserSites` call before saving anything (`--no-verify` skips the check for a key that is not
active yet; new keys can take about 30 minutes). Then it picks a default site: your only site, a numbered
pick, or none under `--no-input`.

Prefer `BWT_API_KEY` or stdin over `--api-key`, which can end up in shell history. The key travels in the
`apikey` query parameter, as Bing requires; `bwt` removes it from verbose logs, errors, and transport errors.

Logging out (`bwt auth logout`) deletes the saved key from this machine only. To invalidate a key everywhere,
regenerate it in **Settings > API Access**, then run `bwt auth login` again on each machine.

## Bearer token

`--access-token` or `BWT_ACCESS_TOKEN` sends a token obtained elsewhere (for example from your own OAuth web
application). Bearer calls go to `www.bing.com`; `BWT_OAUTH_API_HOST=ssl.bing.com` switches hosts. The token is
never saved or refreshed.

## Profiles

Each profile is a separate login with its own default site and IndexNow keys.

```bash
bwt auth list                    # saved profiles, no secrets (also: bwt config list-profiles)
bwt auth use client-b            # change the default profile
bwt --profile client-b sites list   # one command against another profile (or BWT_PROFILE)
bwt sites use https://www.example.com/   # the profile's default site
bwt auth logout --profile client-b
```

Profile selection is `--profile` > `BWT_PROFILE` > the saved current profile. Site selection is `--site`/`-s`
> `BWT_SITE` > the profile's default site. Login and logout take a per-profile lock, so parallel commands are
safe.

## Where things are stored

| What | Where | Permissions |
| --- | --- | --- |
| Profiles, default sites, IndexNow keys | `~/.config/bing-webmaster-cli/config.yaml` (`$XDG_CONFIG_HOME/bing-webmaster-cli/`, or `BWT_CONFIG`) | file `0600`, written atomically under a lock |
| API keys | OS keychain (macOS Keychain, Windows Credential Manager, Linux Secret Service), service `bing-webmaster-cli` | keychain ACLs |
| API keys with `--insecure-storage` | `secrets.yaml` next to the config file (plaintext) | file `0600`, directory `0700` |
| Update check cache, `report-bug` state | `update-check.json`, `last-failure.json`, `reports.json` in the config directory | `0600` for report files |

The config file never holds secrets. Keychain entries are namespaced by config file: any config path other than
the default gets the service `bing-webmaster-cli (<hash>)`, so same-named profiles in different configs never
overwrite each other. Without a keychain service, login stops unless you pass `--insecure-storage` or use
`BWT_API_KEY`.

## Environment variables

| Variable | Meaning |
| --- | --- |
| `BWT_API_KEY` | API key; overrides saved profiles |
| `BWT_ACCESS_TOKEN` | Bearer token; overrides everything else |
| `BWT_OAUTH_API_HOST` | `ssl.bing.com` sends bearer calls there instead of `www.bing.com` |
| `BWT_PROFILE` | Profile to use |
| `BWT_SITE` | Default site |
| `BWT_CONFIG` | Config file path |
| `BWT_INDEXNOW_KEY` | IndexNow key for submissions |
| `BWT_READ_ONLY` | `1`/`true` blocks every state change (cannot be turned off by a flag) |
| `BWT_NO_INPUT` | `1`/`true` never prompts or opens a browser |
| `BWT_QUIET` | `1`/`true` hides informational stderr output |
| `BWT_VERBOSE` | `1`/`true` logs method, redacted URL, and status |
| `BWT_NO_UPDATE_NOTIFIER` / `NO_UPDATE_NOTIFIER` | Turn off the daily update notice (also off under `CI`) |
| `BWT_NO_BUG_REPORTS` / `NO_BUG_REPORTS` | Turn off `report-bug` and the recording of failed commands |
