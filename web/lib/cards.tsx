import {
  ACCENT,
  BAD,
  type CardData,
  DEEP,
  DEEPER,
  FOG,
  HIGHLIGHT,
  INK,
  Line,
  R,
  SOFT,
  T,
} from '@/components/card-kit';

const SUN = '#ffd45c';

/** Searches related to "winter boots": the more people search, the bigger the words. */
const related = [
  { query: 'snow boots', count: '9,400', size: 34, y: 78 },
  { query: 'warm winter boots', count: '5,100', size: 20, y: 121 },
  { query: 'boots for ice', count: '2,600', size: 18, y: 161 },
  { query: 'fleece lined boots', count: '1,300', size: 14, y: 192 },
];

/** A shop on Bing. Each card shows only what its command prints, with the facts of demo.json. */
export const cards: CardData[] = [
  {
    command: 'bwt crawl issues',
    fill: DEEP,
    dark: true,
    face: (
      <>
        <R x={94} y={120} w={12} h={94} fill={FOG} />
        <path
          d="M70 14H130L172 56V104L130 146H70L28 104V56Z"
          style={{ fill: '#ffffff' }}
        />
        <path d="M73 21H127L165 59V101L127 139H73L35 101V59Z" style={{ fill: BAD }} />
        <T x={48} y={99} size={57} weight={700} fill="#ffffff">
          403
        </T>
        <R x={12} y={156} w={176} h={48} r={9} fill={DEEPER} />
        <T x={24} y={177} size={16} weight={650} fill="#ffffff">
          /gift-cards
        </T>
        <T x={24} y={193} size={11.5} fill={FOG}>
          41 links lead here
        </T>
      </>
    ),
  },
  {
    command: 'bwt keywords related "winter boots"',
    fill: HIGHLIGHT,
    face: (
      <>
        <T y={34} size={13} weight={600}>
          Close to “winter boots”
        </T>
        {related.map(({ query, count, size, y }) => (
          <g key={query}>
            <T x={size > 30 ? 13 : 15} y={y} size={size} weight={650}>
              {query}
            </T>
            <T y={y + 14} size={11} weight={500}>
              {count} impressions
            </T>
          </g>
        ))}
      </>
    ),
  },
  {
    command: 'bwt stats summary --compare previous',
    fill: '#ffffff',
    face: (
      <>
        <T y={38} size={22} weight={650}>
          Clicks from Bing
        </T>
        <R x={12} y={74} w={84} h={132} r={10} fill="#e6e8ec" />
        <R x={104} y={50} w={84} h={156} r={10} fill={ACCENT} />
        <T x={22} y={100} size={24} weight={650}>
          1,064
        </T>
        <T x={114} y={76} size={24} weight={650}>
          1,260
        </T>
        <T x={22} y={194} size={11.5} fill={SOFT}>
          Previous
        </T>
        <T x={114} y={194} size={11.5} weight={600}>
          Current
        </T>
        <Line d="M146 164V112M130 128l16-16 16 16" width={7} />
      </>
    ),
  },
  {
    command: 'bwt submit urls https://example.com/winter-sale',
    fill: ACCENT,
    face: (
      <>
        <T y={38} size={22} weight={650}>
          Off to Bing
        </T>
        <g transform="rotate(-4 100 128)">
          <R x={14} y={64} w={172} h={122} r={6} fill="#ffffff" />
          <R x={136} y={74} w={40} h={48} r={2} fill={HIGHLIGHT} />
          <path
            d="M156 82V114M142 90l28 16M170 90l-28 16"
            style={{ fill: 'none', stroke: INK, strokeWidth: 3, strokeLinecap: 'round' }}
          />
          <circle
            cx="103"
            cy="98"
            r="27"
            style={{ fill: 'none', stroke: BAD, strokeWidth: 2.5 }}
          />
          <T x={82.5} y={96} size={9.5} weight={700} fill={BAD}>
            accepted
          </T>
          <T x={86.5} y={107} size={9.5} weight={700} fill={BAD}>
            by Bing
          </T>
          <T x={26} y={146} size={12} fill={SOFT}>
            example.com
          </T>
          <T x={26} y={168} size={20} weight={650}>
            /winter-sale
          </T>
        </g>
      </>
    ),
  },
  {
    command: 'bwt quota',
    fill: SUN,
    face: (
      <>
        <T y={34} size={13} weight={600}>
          URLs left today
        </T>
        <T x={10} y={104} size={86} weight={650}>
          98
        </T>
        <T x={184} y={86} size={20} weight={650} end>
          1,840
        </T>
        <T x={184} y={102} size={11.5} weight={500} end>
          this month
        </T>
        {Array.from({ length: 98 }, (_, index) => (
          <circle
            key={index}
            cx={18.5 + (index % 14) * 12.5}
            cy={126 + Math.floor(index / 14) * 12.5}
            r="4.8"
            style={{ fill: INK }}
          />
        ))}
      </>
    ),
  },
];
