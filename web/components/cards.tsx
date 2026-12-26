import {
  ACCENT,
  Command,
  DEEP,
  FOG,
  INK,
  Line,
  NIGHT,
  PANEL,
  R,
  SOFT,
  SUN,
  Sheet,
  T,
} from '@/components/card-kit';

const now = [36, 41, 39, 47, 44, 53, 50];
const before = [31, 33, 35, 36, 38, 40, 42];

/** A shop’s week on Bing. */
export const cards = [
  <Sheet key="clicks">
    <T y={30} size={14} weight={600}>
      Clicks from Bing
    </T>
    <T y={74} size={42} weight={600}>
      1,260
    </T>
    <T y={92} size={9.5} weight={600} fill="#197a4c">
      18% more than last month
    </T>
    {now.map((height, index) => (
      <g key={index}>
        <R x={16 + index * 24.4} y={204 - before[index]! * 1.8} w={9} h={before[index]! * 1.8} r={2.5} fill="#dcdde1" />
        <R x={26 + index * 24.4} y={204 - height * 1.8} w={9} h={height * 1.8} r={2.5} fill={DEEP} />
      </g>
    ))}
    <T y={220} size={8} fill={SOFT}>
      This month next to the last one
    </T>
    <Command>bwt stats summary</Command>
  </Sheet>,
  <Sheet key="issues" fill={NIGHT}>
    <T y={30} size={14} weight={600} fill="#ffffff">
      Pages Bing can’t read
    </T>
    {[
      ['403', '/gift-cards', '41 links', '#ff7a62'],
      ['301', '/old-blog', '27 links', '#8cc4ff'],
      ['404', '/summer-sale', '12 links', SUN],
      ['500', '/cart/export', '3 links', '#ff7a62'],
    ].map(([code, path, links, color], index) => (
      <g key={code}>
        <R x={10} y={44 + index * 42} w={180} h={37} r={8} fill={PANEL} />
        <T x={20} y={68.5 + index * 42} size={16} weight={600} fill={color}>
          {code}
        </T>
        <T x={60} y={61 + index * 42} size={9.5} weight={600} fill="#ffffff">
          {path}
        </T>
        <T x={60} y={73 + index * 42} size={8} fill={FOG}>
          {links}
        </T>
      </g>
    ))}
    <Command fill={FOG}>bwt crawl issues</Command>
  </Sheet>,
  <Sheet key="missing" fill={ACCENT}>
    <T y={32} size={13} weight={600}>
      /summer-sale
    </T>
    <T x={10} y={118} size={96} weight={700}>
      404
    </T>
    <T y={142} size={12} weight={600}>
      <tspan x={16}>The page is gone, but</tspan>
      <tspan x={16} dy={15}>
        12 links still point here.
      </tspan>
    </T>
    {[...'xxxxxxxxxxxx'].map((_, index) => (
      <R key={index} x={16 + index * 14} y={176} w={10} h={30} r={3} fill={INK} />
    ))}
    <Command fill={INK}>bwt crawl issues</Command>
  </Sheet>,
  <Sheet key="submit" fill="#fff0f6">
    <T y={30} size={14} weight={600}>
      Sent to Bing
    </T>
    <circle cx="100" cy="116" r="66" style={{ fill: '#ffd9e8' }} />
    <circle cx="100" cy="116" r="46" style={{ fill: '#ffb2cf' }} />
    <circle cx="100" cy="116" r="27" style={{ fill: DEEP }} />
    <path d="M89 117 113 105 107 129 101 120Z" style={{ fill: '#ffffff' }} />
    <T y={202} size={12} weight={600}>
      /winter-sale
    </T>
    <T y={216} size={8.5} fill={SOFT}>
      Accepted a moment ago
    </T>
    <Command>bwt indexnow submit</Command>
  </Sheet>,
  <Sheet key="keywords">
    <R x={12} y={16} w={176} h={30} r={8} fill="#eef0f3" />
    <circle cx="28" cy="30" r="5" style={{ fill: 'none', stroke: INK, strokeWidth: 2 }} />
    <Line d="m32 34 4 4" color={INK} width={2} />
    <T x={43} y={34.5} size={11} weight={600}>
      winter boots
    </T>
    <T y={66} size={8} fill={SOFT}>
      People also search for
    </T>
    {[
      ['warm winter boots', 1],
      ['snow boots for kids', 0.78],
      ['waterproof boots', 0.61],
      ['boots for ice', 0.4],
      ['fleece lined boots', 0.28],
    ].map(([word, share], index) => (
      <g key={word}>
        <T y={87 + index * 28} size={9.5} weight={600}>
          {word}
        </T>
        <R x={16} y={91.5 + index * 28} w={168} h={6} r={3} fill="#f0f0f2" />
        <R x={16} y={91.5 + index * 28} w={168 * Number(share)} h={6} r={3} fill={DEEP} />
      </g>
    ))}
    <Command>bwt keywords related</Command>
  </Sheet>,
  <Sheet key="quota" fill={SUN}>
    <T y={32} size={13} weight={600}>
      Left to submit today
    </T>
    <T x={11} y={112} size={88} weight={600}>
      98
    </T>
    {Array.from({ length: 50 }, (_, index) => (
      <circle
        key={index}
        cx={21 + (index % 10) * 17.4}
        cy={138 + Math.floor(index / 10) * 17}
        r="6"
        style={{ fill: index < 49 ? INK : '#e0aa1a' }}
      />
    ))}
    <T y={229} size={9} weight={500}>
      1,840 left this month
    </T>
    <Command fill={INK}>bwt quota</Command>
  </Sheet>,
];
