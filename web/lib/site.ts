export const site = {
  name: 'Bing Webmaster CLI',
  binary: 'bwt',
  logo: 'bing',
  repo: 'piyush-gambhir/bing-webmaster-cli',
  tagline: 'Give your agent Bing Webmaster Tools',
  description:
    'Bing Webmaster CLI is an independent, unofficial open-source CLI for Bing Webmaster Tools. Read search performance and crawl health, submit URLs, sitemaps, and page content, notify search engines with IndexNow, and manage site settings from a scriptable tool built for coding agents first.',
  accent: 'oklch(0.72 0.15 355)',
  accentHex: '#ec79a9',
  /** The one bright colour that plays against the accent. It must carry dark text. */
  highlight: 'oklch(0.88 0.12 195)',
  installCommand:
    'curl -fsSL https://raw.githubusercontent.com/piyush-gambhir/bing-webmaster-cli/main/install.sh | sh',
  /** Page, link preview and post descriptions for the home page. */
  metadata: {
    description:
      'Independent, unofficial Bing Webmaster Tools CLI for coding agents and people: search performance, crawl health, URL and sitemap submission, IndexNow, and keyword research, with JSON output and safe automation.',
    openGraph:
      'Agent-ready Bing Webmaster Tools CLI: search performance, crawl health, URL and sitemap submission, and IndexNow, with JSON output, read-only safety, and dry runs.',
    twitter:
      'Agent-ready Bing Webmaster Tools CLI: search performance, crawl health, URL and sitemap submission, and IndexNow, with JSON output, read-only safety, and dry runs.',
  },
  /** The first paragraph of llms.txt. */
  llmsIntro:
    'Bing Webmaster CLI (binary: bwt) is an independent, unofficial command-line interface for Bing Webmaster Tools, built mainly for coding agents. It covers all 59 non-obsolete methods of the Bing Webmaster JSON API plus IndexNow: search performance, crawl health, URL information, URL, content, and sitemap submission, keyword research, and site settings. Agents should run commands with -o json --no-input, use --read-only unless asked to change something, preview writes with --dry-run, and discover capabilities with bwt api methods -o json.',
};
