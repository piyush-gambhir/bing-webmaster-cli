import { Badge, Box, Canvas, Draw, Grow, Move, type SceneProps, Text, Traveller, View } from '@/components/scene-kit';

const pages = [
  { path: '/gift-cards', code: 403, x: 354, y: 78, r: 40 },
  { path: '/old-blog', code: 301, x: 122, y: 66, r: 33 },
  { path: '/summer-sale', code: 404, x: 104, y: 262, r: 26 },
  { path: '/cart/export', code: 500, x: 372, y: 268, r: 22 },
];
const flight = 'M148 170C210 80 270 80 332 170';

/** A crawler meets closed doors, clicks grow, a new page is handed over. */
export function Scene({ session, step, done }: SceneProps) {
  const crawled = session === 0 && step >= 1;
  return (
    <Canvas>
      <View on={session === 0}>
        {pages.map(({ x, y }, index) => (
          <g key={index}>
            <Draw d={`M240 170L${x} ${y}`} on={session === 0} color="line" width={3} />
            <Traveller path={`M240 170L${x} ${y}`} on={session === 0} delay={index * 450} time={1800} />
          </g>
        ))}
        <circle cx="240" cy="170" r="42" fill="var(--ink)" />
        <text x="240" y="175" fontSize="14" fontWeight="600" textAnchor="middle" fill="var(--page)">
          Bingbot
        </text>
        {pages.map(({ path, code, x, y, r }, index) => {
          const first = index === 0 && done;
          return (
            <Move key={path} x={x} y={y} scale={crawled ? (first ? 1.15 : 1) : 0.3} show={crawled} delay={done ? 0 : index * 180}>
              <circle r={r} className="scene-fill" style={{ fill: code === 301 ? 'var(--line)' : first ? 'var(--bad)' : 'var(--site-accent)' }} />
              <text y="5" fontSize="15" fontWeight="600" textAnchor="middle" fill={code === 301 ? 'var(--ink)' : '#17191c'}>
                {code}
              </text>
              <Text y={r + 20} anchor="middle" bold={first}>
                {path}
              </Text>
            </Move>
          );
        })}
      </View>

      <View on={session === 1}>
        <path d="M60 306H420" stroke="var(--line)" strokeWidth="2" />
        {[
          { label: '28 days before', value: '1,064', height: 181 },
          { label: 'Last 28 days', value: '1,260', height: 214 },
        ].map(({ label, value, height }, index) => {
          const on = session === 1 && step >= 1;
          return (
            <g key={label} transform={`translate(${84 + index * 172} 0)`}>
              <Grow x={0} y={304 - height} w={140} h={height} r={10} up on={on} color={index ? 'accent' : 'line'} delay={index * 350} />
              <Move show={on} y={on ? 0 : 14} delay={400 + index * 350}>
                <Text x={70} y={290 - height} size={22} anchor="middle" bold>
                  {value}
                </Text>
              </Move>
              <Text x={70} y={332} anchor="middle" color="soft">
                {label}
              </Text>
            </g>
          );
        })}
        <Move x={326} y={session === 1 && done ? 190 : 210} show={session === 1 && done}>
          <text fontSize="30" fontWeight="600" textAnchor="middle" fill="#17191c">
            +18%
          </text>
        </Move>
      </View>

      <View on={session === 2}>
        <Draw d={flight} on={session === 2} color="line" width={3} />
        <Traveller path={flight} on={session === 2 && step >= 2} r={9} time={1700} />
        <g transform="translate(34 170)">
          <Box w={196} h={96} r={14} />
          <Text x={20} y={42} size={16} bold>
            /winter-sale
          </Text>
          <Text x={20} y={68} color="soft">
            A new page
          </Text>
        </g>
        <g transform="translate(250 170)">
          <Box w={196} h={96} r={14} stroke={session === 2 && step >= 2 ? 'accent' : undefined} />
          <Text x={20} y={42} size={16} bold>
            Bing
          </Text>
          <Text x={20} y={68} color="soft">
            {session === 2 && step >= 2 ? 'Accepted' : 'Waiting'}
          </Text>
          <Move x={168} y={36} scale={session === 2 && step >= 2 ? 1 : 0} show={session === 2 && step >= 2} delay={600}>
            <Badge kind="good" />
          </Move>
        </g>
        <Move show={session === 2 && step >= 1}>
          <Text x={240} y={310} anchor="middle" color="soft">
            98 more pages can be sent today
          </Text>
        </Move>
      </View>
    </Canvas>
  );
}
