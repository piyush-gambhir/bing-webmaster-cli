import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/legal-page';
import { createPageMetadata } from '@/lib/metadata';

export const metadata: Metadata = createPageMetadata({
  title: 'Privacy Policy',
  description:
    'Privacy policy for Bing Webmaster CLI, an independent, unofficial open-source CLI for Bing Webmaster Tools.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" effective="December 28, 2026">
      <p>
        Bing Webmaster CLI (the <code>bwt</code> command-line tool) is an open-source
        program that runs entirely on your own computer. It does <strong>not</strong>{' '}
        collect, transmit, or store your personal data on any server operated by the
        maintainer.
      </p>

      <h2>1. No data collection</h2>
      <p>
        The CLI runs locally on your machine. The maintainer operates{' '}
        <strong>no backend servers</strong> and receives <strong>no data</strong> from
        your use of the tool. There is no analytics, no telemetry, no tracking, and
        no advertising. The one exception is a bug report you (or an agent you run) choose to file with{' '}
        <code>bwt report-bug</code>, described under Network connections.
      </p>

      <h2>2. Credentials &amp; local storage</h2>
      <p>
        Your Bing Webmaster API key is stored <strong>only on your device</strong>, in
        your operating system&apos;s keychain (macOS Keychain, Windows Credential
        Manager, or the Secret Service on Linux). If you choose{' '}
        <code>--insecure-storage</code>, it is kept in a plaintext local file
        (<code>secrets.yaml</code>, with owner-only <code>0600</code> permissions) instead. A
        bearer token you supply is used but never saved. Profile names, default sites, and
        IndexNow keys (which are public by design) live in{' '}
        <code>~/.config/bing-webmaster-cli/config.yaml</code> (or under <code>BWT_CONFIG</code>{' '}
        or <code>XDG_CONFIG_HOME</code>). The API key is sent only to Bing, and an IndexNow key
        only to the endpoint you submit to and the site that hosts it. To support <code>bwt report-bug</code>, the
        CLI also keeps{' '}
        <code>last-failure.json</code> (the last failed command, values removed and error scrubbed) and{' '}
        <code>reports.json</code> (when reports were filed, to limit them to five a day) next to its
        configuration, readable only by you. It also keeps <code>update-check.json</code> there (when it
        last looked for a new version, and what it found).
      </p>

      <h2>3. Network connections</h2>
      <p>The CLI makes outbound network requests only while you run a command, and only to:</p>
      <ul>
        <li>
          <strong>The Bing Webmaster API</strong>, to perform the actions you request:{' '}
          <code>ssl.bing.com</code> with your API key, or <code>www.bing.com</code> when you
          supply a bearer token. <code>bwt auth login</code> also opens the Bing Webmaster Tools
          site in your browser so you can copy your key.
        </li>
        <li>
          <strong>An IndexNow endpoint</strong> when you submit URLs with IndexNow:{' '}
          <code>api.indexnow.org</code> by default, <code>www.bing.com</code>, or an HTTPS
          endpoint you name with <code>--endpoint</code>.
        </li>
        <li>
          <strong>Your own site</strong>, to read a sitemap you name, find the host that serves
          your pages, or check that your IndexNow key file is published.
        </li>
        <li>
          <strong>GitHub</strong>, when you run <code>bwt update</code>, to find and download
          the latest release, and for the update notice described below. These requests go to
          the release pages on <code>github.com</code>, which send downloads on to GitHub&apos;s
          file servers. They contain no personal data, though GitHub sees your IP address.
        </li>
        <li>
          <strong>GitHub</strong>, only when you (or an agent you run) use{' '}
          <code>bwt report-bug</code>: it files a bug report as a public issue on the{' '}
          <code>piyush-gambhir/bing-webmaster-cli</code> repository, or adds a comment to an open one with
          the same title. It does this through your own GitHub CLI (<code>gh</code>), so your
          GitHub username is shown, or prints a link for you to open. The report holds your
          title and description, the CLI version, operating system and processor type, auth
          method, and the last failed command with every value removed, its error and when it
          failed. Values you typed in that command, tokens, emails, URLs, hosts, ids and quoted
          text are scrubbed from the error, and the same kinds of details are scrubbed from
          your title and description. The scrubbing works by pattern and can miss something,
          so use <code>--dry-run</code> to see the report first. To turn bug reporting off, set{' '}
          <code>BWT_NO_BUG_REPORTS=1</code> or <code>NO_BUG_REPORTS=1</code>: no failed
          command is recorded and <code>bwt report-bug</code> refuses to file.
        </li>
      </ul>
      <p>
        The only background request is the update check: at most once a day, and only
        when the CLI runs in an interactive terminal, it reads the latest release number
        from the github.com release page so it can tell you a new version is
        out. It never runs when the CLI&apos;s error output is not a terminal (as for most
        scripts and coding agents), in CI (when <code>CI</code> is set), or with <code>--quiet</code>, and you can turn
        it off by setting <code>BWT_NO_UPDATE_NOTIFIER=1</code> or{' '}
        <code>NO_UPDATE_NOTIFIER=1</code>. The maintainer is not a party to, and cannot
        observe, any of these connections, except the bug reports you choose to file.
      </p>

      <h2>4. Data you access through the tool</h2>
      <p>
        The CLI reads and changes data in your Bing Webmaster Tools account using the
        access your API key grants, solely to execute the commands you run. That data
        is shown in your terminal (or written to files you specify) and is{' '}
        <strong>not</strong> retained, copied, or transmitted anywhere by the
        maintainer.
      </p>

      <h2>5. Third parties</h2>
      <p>
        The maintainer does not sell, rent, or share any data. The tool integrates no
        third-party analytics or tracking SDKs. Your use of Bing Webmaster Tools is
        governed by Microsoft&apos;s privacy statement, and IndexNow submissions by the
        policies of the participating search engines.
      </p>

      <h2>6. Children</h2>
      <p>This tool is a developer utility and is not directed at children under 13.</p>

      <h2>7. Changes to this policy</h2>
      <p>Any changes will be posted on this page with an updated effective date.</p>

      <h2>8. Contact</h2>
      <p>
        Questions about this policy? Contact <strong>Piyush Gambhir</strong> at{' '}
        <a href="mailto:developer.piyushgambhir@gmail.com">
          developer.piyushgambhir@gmail.com
        </a>
        , or see the <Link href="/contact">contact page</Link>.
      </p>
    </LegalPage>
  );
}
