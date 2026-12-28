import { Send, TrendingUp, Unlink } from 'lucide-react';
import { site } from './site';

/** The words on the home page. */
export const home = {
  heading: 'See your site through Bing’s eyes',
  intro:
    'Find pages Bing can’t reach and submit new ones, yourself or with your coding agent.',
  /** Tabs of the demo, in the order of the sessions in demo.json. */
  examples: [
    { title: 'Crawl issues', icon: Unlink },
    { title: 'Growth', icon: TrendingUp },
    { title: 'New page', icon: Send },
  ],
  /** The social card's description. */
  lede:
    'Your agent can see how people find your site on Bing, spot the pages Bing can’t reach, and send it new ones.',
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
  agent: {
    service: 'Bing Webmaster Tools',
    skillPath: 'bwt/SKILL.md',
    skillCommand: 'npx skills add piyush-gambhir/bing-webmaster-cli@bwt',
    loginCommand: 'bwt auth login',
    checkCommand: 'bwt auth status --verify -o json',
    resolveCommand: 'bwt commands resolve -- sitemaps remove https://example.com/sitemap.xml',
    envPrefix: 'BWT',
    reads: ['crawl issues', 'stats summary'],
    writes: ['submit urls', 'sites remove'],
  },
  cards: {
    title: 'Every card is one command',
    body: 'Pick one to copy the command behind it.',
  },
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
  signIn: {
    title: 'Sign in',
    body: 'Paste your Bing Webmaster API key once. It’s checked, then kept in your system keychain.',
    command: 'bwt auth login',
  },
};
