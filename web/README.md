# bing-webmaster-cli docs site

The site at [projects.piyushgambhir.com/bing-webmaster-cli](https://projects.piyushgambhir.com/bing-webmaster-cli):
Next.js with [Fumadocs](https://fumadocs.dev), exported as static files and served by a Cloudflare Worker.

```bash
pnpm install
pnpm dev                 # http://localhost:3000/bing-webmaster-cli
pnpm types:check
pnpm build:cloudflare    # static export into .cloudflare/assets/bing-webmaster-cli
pnpm test:search         # checks the exported search index
```

- Guide pages: `content/docs/`. Site name, accent, and metadata: `lib/site.ts`.
- Home page: words in `lib/home.ts`, recorded sessions in `lib/demo.json`, drawings in `lib/scene.tsx`, `lib/cards.tsx`, and `lib/artwork.json`.
- `content/docs/reference/` is generated from the repository's `docs/` by `scripts/sync-reference.mjs`,
  which every `dev`, `build`, and `types:check` runs first. Edit `docs/` (or the Go command help) instead.
- `lib/suite.ts` lists the sibling project sites linked from the home page and `llms.txt`.
- Deploy with `../scripts/deploy-docs.sh` after `wrangler login`.
