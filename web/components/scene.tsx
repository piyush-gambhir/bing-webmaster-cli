import { ArrowRight, CheckCircle2 } from 'lucide-react';
import demo from '@/lib/demo.json';
import s from './agent-stage.module.css';

const pages = demo.sessions[0].steps[0].output
  .split('\n')
  .map((line) => {
    const [status, links, url]: [number, number, string] = JSON.parse(line);
    return { status, links, path: new URL(url).pathname };
  })
  .sort((a, b) => b.links - a.links);
const meanings: Record<number, string> = {
  403: 'Forbidden',
  301: 'Redirect',
  404: 'Not found',
  500: 'Server error',
};
const stats = demo.sessions[1].steps[0].output
  .split('\n')
  .slice(1)
  .map((line) => line.trim().split(/\s+/).slice(4).map(Number));
const quota = JSON.parse(demo.sessions[2].steps[0].output);
export function Scene({ session }: { session: number }) {
  if (session === 0)
    return (
      <ul className={s.pages}>
        {pages.map(({ status, path, links }) => (
          <li key={path}>
            <div>
              <code>{path}</code>
              <span title={meanings[status]} data-status={status}>
                {status}
              </span>
              <b>{links}</b>
            </div>
            <div className={s.track}>
              <i style={{ width: (links / pages[0].links) * 100 + '%' }} />
            </div>
          </li>
        ))}
      </ul>
    );
  if (session === 1)
    return (
      <div className={s.stats}>
        <p>Previous 28 days to latest 28 days</p>
        {['Clicks', 'Impressions', 'Click-through rate'].map((label, i) => {
          const value = stats[0][i],
            before = stats[1][i];
          const format = (n: number) =>
            i === 2 ? Number((n * 100).toFixed(1)) + '%' : n.toLocaleString('en-US');
          return (
            <div key={label}>
              <span>{label}</span>
              <small>{format(before)}</small>
              <ArrowRight size={14} className="text-soft" aria-hidden />
              <strong>{format(value)}</strong>
              <b>+{Math.round((value / before - 1) * 100)}%</b>
            </div>
          );
        })}
      </div>
    );
  return (
    <div className={s.submitted}>
      <CheckCircle2 size={32} />
      <strong>Accepted by Bing</strong>
      <code>example.com/winter-sale</code>
      <p>Quota before submission</p>
      <div>
        {quota.DailyQuota} today · {quota.MonthlyQuota.toLocaleString('en-US')} this month
      </div>
    </div>
  );
}
