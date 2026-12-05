// Original flat illustrations for the public home page.
// Purely decorative: hidden from assistive tech; the page text carries the meaning.

const C = {
  blue: '#3784f4',
  blueDeep: '#1d63d0',
  green: '#44c67f',
  gold: '#ca9230',
  goldDeep: '#a87620',
  orange: '#ff5310',
  cream: '#f6f4ef',
  creamDeep: '#ece6da',
  ink: '#121212',
}

function Star({ x, y, r, fill }) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const rad = i % 2 === 0 ? r : r * 0.48
    return `${(x + rad * Math.cos(a)).toFixed(1)},${(y + rad * Math.sin(a)).toFixed(1)}`
  }).join(' ')
  return <polygon points={pts} fill={fill} stroke={fill} strokeWidth={r * 0.22} strokeLinejoin="round" />
}

function Heart({ x, y, size, fill, rotate = 0 }) {
  const s = size / 24
  return (
    <path
      transform={`translate(${x - size / 2} ${y - size / 2}) rotate(${rotate} ${size / 2} ${size / 2}) scale(${s})`}
      d="M12 21s-7.2-4.5-9.6-9.1A5.6 5.6 0 0 1 12 5.8a5.6 5.6 0 0 1 9.6 6.1C19.2 16.5 12 21 12 21z"
      fill={fill}
    />
  )
}

function Paw({ x, y, size, fill, rotate = 0 }) {
  const s = size / 24
  return (
    <g transform={`translate(${x - size / 2} ${y - size / 2}) rotate(${rotate} ${size / 2} ${size / 2}) scale(${s})`} fill={fill}>
      <ellipse cx="12" cy="16" rx="5.6" ry="4.6" />
      <ellipse cx="5" cy="10" rx="2.4" ry="3" />
      <ellipse cx="9.5" cy="5.6" rx="2.4" ry="3" />
      <ellipse cx="14.5" cy="5.6" rx="2.4" ry="3" />
      <ellipse cx="19" cy="10" rx="2.4" ry="3" />
    </g>
  )
}

const svgProps = {
  viewBox: '0 0 380 460',
  'aria-hidden': true,
  focusable: 'false',
  xmlns: 'http://www.w3.org/2000/svg',
}

/** Left cluster: a round blue dog with a gold collar, stars, a heart and paw prints. */
export function DogCluster({ className }) {
  return (
    <svg className={className} {...svgProps}>
      {/* cream backdrop shapes */}
      <circle cx="150" cy="250" r="150" fill={C.cream} />
      <rect x="10" y="384" width="250" height="56" rx="28" fill={C.creamDeep} />

      {/* tail */}
      <path d="M248 312 q46 -26 34 -78" fill="none" stroke={C.blue} strokeWidth="20" strokeLinecap="round" />
      {/* body */}
      <rect x="92" y="262" width="166" height="122" rx="61" fill={C.blue} />
      <ellipse cx="160" cy="334" rx="40" ry="32" fill={C.cream} />
      {/* legs */}
      <rect x="106" y="346" width="34" height="56" rx="17" fill={C.blue} />
      <rect x="206" y="346" width="34" height="56" rx="17" fill={C.blue} />
      <ellipse cx="123" cy="398" rx="20" ry="10" fill={C.blueDeep} />
      <ellipse cx="223" cy="398" rx="20" ry="10" fill={C.blueDeep} />
      {/* ears (behind head edge) */}
      <rect x="78" y="150" width="38" height="88" rx="19" fill={C.blueDeep} transform="rotate(20 97 194)" />
      <rect x="204" y="150" width="38" height="88" rx="19" fill={C.blueDeep} transform="rotate(-20 223 194)" />
      {/* head */}
      <circle cx="160" cy="206" r="72" fill={C.blue} />
      {/* collar + tag */}
      <rect x="114" y="268" width="92" height="14" rx="7" fill={C.gold} />
      <circle cx="160" cy="290" r="9" fill={C.gold} />
      {/* face */}
      <ellipse cx="160" cy="236" rx="36" ry="27" fill={C.cream} />
      <ellipse cx="134" cy="194" rx="7.5" ry="11" fill={C.ink} />
      <ellipse cx="186" cy="194" rx="7.5" ry="11" fill={C.ink} />
      <circle cx="136.5" cy="190" r="2.4" fill="#fff" />
      <circle cx="188.5" cy="190" r="2.4" fill="#fff" />
      <ellipse cx="160" cy="224" rx="11" ry="8" fill={C.ink} />
      <path d="M149 240 q11 11 22 0" fill="none" stroke={C.ink} strokeWidth="3.5" strokeLinecap="round" />

      {/* sprinkles */}
      <Star x={300} y={92} r={22} fill={C.gold} />
      <Star x={338} y={292} r={11} fill={C.blue} />
      <Heart x={58} y={112} size={40} fill={C.orange} rotate={-12} />
      <Paw x={304} y={196} size={38} fill={C.green} rotate={18} />
      <Paw x={46} y={262} size={26} fill={C.gold} rotate={-20} />
      <circle cx="246" cy="58" r="6" fill={C.green} />
      <circle cx="40" cy="330" r="7" fill={C.blue} />
      <circle cx="320" cy="404" r="6" fill={C.orange} />
      <circle cx="120" cy="64" r="4.5" fill={C.gold} />
    </svg>
  )
}

/** Right cluster: a sitting orange cat, a small gold bird, plus stars, hearts and dots. */
export function CatCluster({ className }) {
  return (
    <svg className={className} {...svgProps}>
      {/* cream backdrop shapes */}
      <rect x="140" y="92" width="270" height="340" rx="135" fill={C.cream} />
      <circle cx="96" cy="388" r="44" fill={C.creamDeep} />

      {/* tail */}
      <path d="M290 384 q74 -8 62 -96" fill="none" stroke={C.orange} strokeWidth="20" strokeLinecap="round" />
      {/* body */}
      <rect x="166" y="272" width="138" height="136" rx="58" fill={C.orange} />
      <ellipse cx="235" cy="300" rx="34" ry="26" fill={C.cream} />
      <ellipse cx="204" cy="404" rx="22" ry="12" fill={C.cream} />
      <ellipse cx="266" cy="404" rx="22" ry="12" fill={C.cream} />
      {/* ears */}
      <path d="M174 192 L182 130 L226 170 Z" fill={C.orange} stroke={C.orange} strokeWidth="12" strokeLinejoin="round" />
      <path d="M296 192 L288 130 L244 170 Z" fill={C.orange} stroke={C.orange} strokeWidth="12" strokeLinejoin="round" />
      <path d="M187 174 L191 150 L210 167 Z" fill={C.cream} stroke={C.cream} strokeWidth="5" strokeLinejoin="round" />
      <path d="M283 174 L279 150 L260 167 Z" fill={C.cream} stroke={C.cream} strokeWidth="5" strokeLinejoin="round" />
      {/* head */}
      <rect x="158" y="158" width="154" height="128" rx="60" fill={C.orange} />
      {/* face */}
      <ellipse cx="205" cy="220" rx="7.5" ry="11.5" fill={C.ink} />
      <ellipse cx="265" cy="220" rx="7.5" ry="11.5" fill={C.ink} />
      <circle cx="207.5" cy="216" r="2.4" fill="#fff" />
      <circle cx="267.5" cy="216" r="2.4" fill="#fff" />
      <path d="M227 240 h16 l-8 8 z" fill={C.ink} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
      <path d="M235 250 q-7 8 -14 2 M235 250 q7 8 14 2" fill="none" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
      <g stroke={C.ink} strokeWidth="2.6" strokeLinecap="round">
        <line x1="190" y1="246" x2="160" y2="240" />
        <line x1="190" y1="255" x2="160" y2="259" />
        <line x1="280" y1="246" x2="310" y2="240" />
        <line x1="280" y1="255" x2="310" y2="259" />
      </g>

      {/* small gold bird perched on the cream shape */}
      <g>
        <line x1="296" y1="84" x2="294" y2="96" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
        <line x1="308" y1="84" x2="310" y2="96" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
        <circle cx="302" cy="62" r="25" fill={C.gold} />
        <ellipse cx="312" cy="68" rx="13" ry="9" fill={C.goldDeep} />
        <ellipse cx="292" cy="56" rx="3.8" ry="5.4" fill={C.ink} />
        <path d="M276 60 l-12 4 l12 4 z" fill={C.orange} stroke={C.orange} strokeWidth="2" strokeLinejoin="round" />
      </g>

      {/* sprinkles */}
      <Star x={98} y={150} r={18} fill={C.green} />
      <Star x={350} y={190} r={10} fill={C.gold} />
      <Heart x={110} y={276} size={34} fill={C.blue} rotate={10} />
      <Heart x={356} y={364} size={24} fill={C.orange} rotate={-14} />
      <Paw x={96} y={388} size={34} fill={C.orange} rotate={-16} />
      <circle cx="58" cy="216" r="6" fill={C.gold} />
      <circle cx="180" cy="72" r="5" fill={C.blue} />
      <circle cx="150" cy="440" r="6" fill={C.green} />
    </svg>
  )
}
