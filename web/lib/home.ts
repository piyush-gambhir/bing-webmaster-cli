import { site } from './site';

/** The words on the home page. */
export const home = {
  lede:
    'See how people find your site on Bing, fix crawl problems, and tell search engines when pages change.',
  platforms: 'For macOS and Linux.',
  installNote: 'This gets the latest release and puts it on your machine.',
  structuredDescription: site.description,
  keywords: [
    'coding agent',
    'AI agent CLI',
    'agent harness',
    'MCP-free shell integration',
    'terminal automation',
    'Bing Webmaster Tools automation',
    'IndexNow CLI',
  ],
  coversIntro: 'All 59 current Bing Webmaster API methods have a command.',
  areas: [
    {
      title: 'Search performance',
      body: 'Top queries and pages, clicks and impressions by day, and a summary against the previous period.',
      href: '/docs/commands/performance',
    },
    {
      title: 'Submitting pages',
      body: 'Send URLs, sitemaps and page content to Bing, or notify every IndexNow search engine at once.',
      href: '/docs/commands/submission',
    },
    {
      title: 'Crawling',
      body: 'Daily crawl numbers, crawl problems in plain words, and a page as Bing’s crawler sees it.',
      href: '/docs/commands/crawl-urls',
    },
    {
      title: 'Keyword research',
      body: 'See how much demand there is for a search term in a market.',
      href: '/docs/commands/keywords',
    },
    {
      title: 'Site settings',
      body: 'Manage sites, users, blocked pages, locations and crawl rate.',
      href: '/docs/commands/site-settings',
    },
  ],
  steps: [
    {
      title: 'Sign in',
      body: 'Paste your Bing Webmaster API key once. It’s checked, then kept in your system keychain.',
      command: 'bwt auth login',
    },
    {
      title: 'Try it',
      body: 'See the searches that bring people to your site.',
      command: 'bwt stats queries --sort clicks --limit 20',
    },
  ],
};
