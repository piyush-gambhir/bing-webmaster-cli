import { ArrowUp, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const pages = [
  { code: 403, path: '/gift-cards', meaning: 'Blocked', links: 41 },
  { code: 301, path: '/old-blog', meaning: 'Redirect', links: 27 },
  { code: 404, path: '/summer-sale', meaning: 'Not found', links: 12 },
  { code: 500, path: '/cart/export', meaning: 'Server error', links: 3 },
];

const growth = [
  { label: 'Clicks', before: 1064, now: 1260, up: '18%' },
  { label: 'Impressions', before: 28000, now: 31500, up: '13%' },
];

const DAILY = 98;

/** The pages by how many links they waste, two months side by side, and one page sent. */
export function Scene({ session }: { session: number }) {
  return [<Issues key="issues" />, <Growth key="growth" />, <Sent key="sent" />][session];
}

function Issues() {
  return (
    <div className="flex h-full flex-col">
      <p className="mb-2 flex justify-between px-1 text-sm text-soft">
        <span>What Bing got</span>
        <span>Links to the page</span>
      </p>
      <ul className="grid flex-1 gap-1.5">
        {pages.map(({ code, path, meaning, links }, index) => (
          <li
            key={path}
            className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3.5 rounded-lg bg-page p-2 pr-3.5"
          >
            <span
              className={cn(
                'grid h-full min-h-14 w-16 place-items-center rounded-md text-xl font-semibold tabular-nums',
                index === 0 ? 'bg-accent text-on-accent' : 'bg-lift',
              )}
            >
              {code}
            </span>
            <span className="min-w-0 leading-snug">
              <span className="block font-semibold [overflow-wrap:anywhere]">{path}</span>
              <span className="text-sm text-soft">{meaning}</span>
              <span
                className={cn(
                  'mt-1.5 block h-1.5 rounded-full',
                  index === 0 ? 'bg-accent' : 'bg-line',
                )}
                style={{ width: `${(links / pages[0].links) * 100}%` }}
              />
            </span>
            <span className="text-xl font-semibold tabular-nums">{links}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Growth() {
  return (
    <div className="flex h-full flex-col">
      <p className="mb-3 flex flex-wrap gap-x-5 gap-y-1 px-1 text-sm text-soft">
        <span className="flex items-center gap-2">
          <span className="size-3 rounded-sm bg-line" /> 28 days before
        </span>
        <span className="flex items-center gap-2">
          <span className="size-3 rounded-sm bg-accent" /> Last 28 days
        </span>
      </p>
      <div className="grid flex-1 grid-cols-2 gap-2">
        {growth.map(({ label, before, now, up }) => (
          <div key={label} className="flex flex-col rounded-lg bg-page p-3 sm:p-4">
            <h5 className="text-sm text-soft">{label}</h5>
            <p className="text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
              {now.toLocaleString('en-US')}
            </p>
            <p className="mt-1.5 flex w-fit items-center gap-1 rounded-md bg-highlight px-1.5 text-sm font-semibold text-on-accent">
              <ArrowUp className="size-3.5" strokeWidth={3} />
              {up}
            </p>
            <div className="mt-4 grid min-h-36 flex-1 grid-cols-2 items-end gap-1.5 text-xs font-semibold sm:text-sm">
              <span
                className="rounded-md bg-lift px-1 py-2 tabular-nums sm:p-2"
                style={{ height: `${(before / now) * 100}%` }}
              >
                {before.toLocaleString('en-US')}
              </span>
              <span className="h-full rounded-md bg-accent" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Sent() {
  return (
    <div className="grid h-full gap-2">
      <div className="flex items-center gap-4 rounded-xl bg-accent p-4 text-on-accent sm:p-5">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-highlight">
          <Check className="size-7" strokeWidth={3} />
        </span>
        <div>
          <h5 className="text-2xl font-semibold leading-tight tracking-[-0.03em]">
            Accepted by Bing
          </h5>
          <p className="mt-0.5 font-medium">/winter-sale</p>
        </div>
      </div>
      <div className="flex flex-col justify-between gap-4 rounded-xl bg-page p-4 sm:p-5">
        <p className="leading-snug">
          <span className="block text-2xl font-semibold tracking-[-0.03em]">
            {DAILY} left today
          </span>
          <span className="text-soft">1,840 this month, counted before this page</span>
        </p>
        <div aria-hidden="true" className="grid grid-cols-[repeat(14,1fr)] gap-1 sm:gap-1.5">
          {Array.from({ length: DAILY }, (_, index) => (
            <span
              key={index}
              className={cn(
                'aspect-square rounded-full',
                index === DAILY - 1 ? 'bg-highlight' : 'bg-line',
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
