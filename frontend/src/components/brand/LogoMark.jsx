import { useId } from 'react'

/*
 * PetHaven mark: a round dog face (left) and a smaller gold cat face (right)
 * overlapping, with a small tilted heart above the overlap. Original artwork,
 * flat shapes only. Shine dots are dropped below 28px to keep small sizes clean.
 */
const C = {
  dog: '#3784F4',
  dogFacet: '#2F70D2',     // ~14% darker blue
  dogEar: '#2A6AD0',
  muzzle: '#DCE9FD',
  cat: '#E3A73B',
  catFacet: '#C88F2C',     // ~13% darker gold
  catInner: '#F6F4EF',
  catNose: '#FF7A59',
  heart: '#FF5310',
  ink: '#171717',
}

export default function LogoMark({ size = 40, title }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const dogClip = `ph-dog-${uid}`
  const catClip = `ph-cat-${uid}`
  const shine = size >= 28

  const a11y = title ? { role: 'img', 'aria-labelledby': `ph-title-${uid}` } : { 'aria-hidden': 'true' }

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"
         focusable="false" className="logo-mark" {...a11y}>
      {title && <title id={`ph-title-${uid}`}>{title}</title>}
      <defs>
        <clipPath id={dogClip}><circle cx="23" cy="31" r="17" /></clipPath>
        <clipPath id={catClip}><circle cx="45.5" cy="37" r="14.5" /></clipPath>
      </defs>

      <g transform="translate(0 4)">
        {/* ---- Dog (left). Its right ear sits behind the cat, so only the left one is drawn ---- */}
        <ellipse cx="8.6" cy="31" rx="5.6" ry="11" fill={C.dogEar} transform="rotate(16 8.6 31)" />
        <circle cx="23" cy="31" r="17" fill={C.dogFacet} />
        <circle cx="25.6" cy="30" r="16.6" fill={C.dog} clipPath={`url(#${dogClip})`} />
        <ellipse cx="22" cy="39.2" rx="8.4" ry="6.2" fill={C.muzzle} />
        <ellipse cx="22" cy="35.4" rx="3.2" ry="2.3" fill={C.ink} />
        <path d="M19.8 39.6 Q22 41.6 24.2 39.6" fill="none" stroke={C.ink} strokeWidth="1.3" strokeLinecap="round" />
        <ellipse cx="16.2" cy="28" rx="2.3" ry="3" fill={C.ink} />
        <ellipse cx="27.6" cy="28" rx="2.3" ry="3" fill={C.ink} />
        {shine && <>
          <circle cx="17" cy="26.9" r="0.85" fill="#FFFFFF" />
          <circle cx="28.4" cy="26.9" r="0.85" fill="#FFFFFF" />
        </>}

        {/* ---- Cat (right): white 2px gap first, then the face ---- */}
        <g fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="4" strokeLinejoin="round">
          <path d="M33.4 31 L35.6 17.6 L45 25.2 Z" />
          <path d="M57.6 31 L55.4 17.6 L46 25.2 Z" />
          <circle cx="45.5" cy="37" r="14.5" />
        </g>
        <g fill={C.cat} stroke={C.cat} strokeWidth="2.4" strokeLinejoin="round">
          <path d="M33.4 31 L35.6 17.6 L45 25.2 Z" />
          <path d="M57.6 31 L55.4 17.6 L46 25.2 Z" />
        </g>
        <g fill={C.catInner} stroke={C.catInner} strokeWidth="1.2" strokeLinejoin="round">
          <path d="M36.6 26.6 L37.4 21.4 L41.6 24.8 Z" />
          <path d="M54.4 26.6 L53.6 21.4 L49.4 24.8 Z" />
        </g>
        <circle cx="45.5" cy="37" r="14.5" fill={C.catFacet} />
        <circle cx="43.2" cy="36.2" r="14.2" fill={C.cat} clipPath={`url(#${catClip})`} />
        <ellipse cx="40.6" cy="35.2" rx="2.1" ry="2.7" fill={C.ink} />
        <ellipse cx="50.4" cy="35.2" rx="2.1" ry="2.7" fill={C.ink} />
        {shine && <>
          <circle cx="41.3" cy="34.2" r="0.75" fill="#FFFFFF" />
          <circle cx="51.1" cy="34.2" r="0.75" fill="#FFFFFF" />
        </>}
        <path d="M43.9 39.6 H47.1 L45.5 41.5 Z" fill={C.catNose} stroke={C.catNose} strokeWidth="1" strokeLinejoin="round" />
        <path d="M45.5 41.9 Q44.6 43.6 43.2 42.9 M45.5 41.9 Q46.4 43.6 47.8 42.9" fill="none" stroke={C.ink}
              strokeWidth="1.1" strokeLinecap="round" />

        {/* ---- Heart above the overlap ---- */}
        <path transform="translate(25.6 0.4) rotate(-12 6.5 6) scale(0.54)"
              d="M12 21.4s-8.2-5-10.6-10A6 6 0 0 1 12 5.6a6 6 0 0 1 10.6 5.8C20.2 16.4 12 21.4 12 21.4z"
              fill={C.heart} />
      </g>
    </svg>
  )
}
