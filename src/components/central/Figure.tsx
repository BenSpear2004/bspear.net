import type { Pose } from './run'

/* The app's characters: each account has one at a desk, and its pose is what that chat is really doing. */

function Desk() {
  return (
    <g className="scene">
      <g className="scene-laptop">
        <rect className="scene-lid" x="21" y="38" width="22" height="13" rx="2" />
        <circle className="scene-mark" cx="32" cy="44.5" r="1.8" />
      </g>
      <path className="scene-line scene-steam" d="M1 39 q-1.5 -2 0 -4 t0 -4" />
      <path className="scene-line scene-steam late" d="M5 39 q-1.5 -2 0 -4 t0 -4" />
      <path className="scene-line" d="M-1 44 h-1.5 a2 2 0 0 0 0 4 h1.5" />
      <rect className="scene-light" x="-1" y="42" width="8" height="8" rx="1.5" />
      <g className="scene-writing">
        <rect className="scene-paper" x="62" y="48" width="13" height="2" rx="0.6" />
        <rect className="scene-paper" x="61" y="45.4" width="13" height="2" rx="0.6" />
        <rect className="scene-paper" x="63" y="42.8" width="13" height="2" rx="0.6" />
        <rect className="scene-paper is-flying" x="29" y="33" width="7" height="8" rx="0.8" />
        <rect className="scene-paper is-flying late" x="29" y="33" width="7" height="8" rx="0.8" />
      </g>
      <g className="scene-idea">
        <circle className="scene-warm" cx="58" cy="8" r="5" />
        <rect className="scene-light" x="56" y="13.4" width="4" height="2.6" rx="0.8" />
        <path className="scene-line warm" d="M58 -1 v-3 M66 4 l2.6 -1.6 M50 4 l-2.6 -1.6" />
      </g>
      <path className="scene-line warm scene-sparks" d="M44 35 l3 -4 M41 33 l0 -5 M47 38 l5 -2" />
      <g className="scene-asleep">
        <path className="scene-line" d="M46 14 h5 l-5 6 h5" />
        <path className="scene-line" d="M54 5 h6 l-6 7 h6" />
        <path className="scene-line" d="M63 -5 h7 l-7 8 h7" />
      </g>
      <g className="scene-ask">
        <path className="scene-warm" d="M54 -5 h16 a4 4 0 0 1 4 4 v9 a4 4 0 0 1 -4 4 h-10 l-5 5 v-5 h-1 a4 4 0 0 1 -4 -4 v-9 a4 4 0 0 1 4 -4 z" />
        <path className="scene-line dark" d="M59 1.4 a3.2 3.2 0 1 1 3.4 3.2 v1.6 M62.4 9 v0.1" />
      </g>
      <g className="scene-confetti">
        <rect x="8" y="2" width="3" height="5" rx="0.6" />
        <rect x="18" y="-4" width="3" height="4" rx="0.6" />
        <rect x="46" y="-3" width="3" height="5" rx="0.6" />
        <rect x="56" y="4" width="3" height="4" rx="0.6" />
        <circle cx="2" cy="14" r="1.6" />
        <circle cx="64" cy="16" r="1.6" />
      </g>
    </g>
  )
}

export function Figure({ who, pose, size, desk = false }: { who: 'lead' | 'builder'; pose: Pose; size: number; desk?: boolean }) {
  const box = desk ? [-14, -10, 96, 68] : [0, 0, 64, 64]
  return (
    <svg className={`fig hue-${who} fig-${pose} ${desk ? 'has-desk' : ''}`} viewBox={box.join(' ')} width={Math.round((size * box[2]) / box[3])} height={size} aria-hidden="true">
      <g className="fig-dots">
        <circle cx="24" cy="7" r="2.2" />
        <circle cx="32" cy="5" r="2.2" />
        <circle cx="40" cy="7" r="2.2" />
      </g>
      <g className="fig-body">
        <rect className="fig-solid" x="20" y="32" width="24" height="20" rx="8" />
        <g className="fig-head">
          <circle className="fig-solid" cx="32" cy="22" r="11" />
          <circle className="fig-eye" cx="28" cy="22" r="1.6" />
          <circle className="fig-eye" cx="36" cy="22" r="1.6" />
          <path className="fig-mouth" d="M28 27 Q32 30 36 27" />
        </g>
        <rect className="fig-arm left" x="13" y="34" width="6" height="16" rx="3" />
        <rect className="fig-arm right" x="45" y="34" width="6" height="16" rx="3" />
        <g className="fig-hammer">
          <rect x="52" y="36" width="3" height="13" rx="1.5" />
          <rect x="48.5" y="32.5" width="10" height="5" rx="1.4" />
        </g>
      </g>
      {desk && <Desk />}
      <rect className="fig-desk" x={desk ? -12 : 6} y="50" width={desk ? 92 : 52} height="4" rx="2" />
    </svg>
  )
}
