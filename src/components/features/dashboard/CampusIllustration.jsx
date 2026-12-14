/**
 * Decorative illustration for the welcome banner: chat bubbles, books and a laptop
 * under the sky. night — stars and moon; day — sun and clouds.
 */
export function CampusIllustration({ variant = 'night', className }) {
  const day = variant === 'day'
  const stars = [
    [40, 30], [92, 62], [150, 22], [210, 48], [300, 18], [360, 54], [250, 80], [120, 95],
  ]
  const light = day ? '#ffffff' : '#c9d2ff'
  const shade = day ? '#d5def7' : '#8a97e0'
  const accent = day ? '#3b5bff' : '#ffd77a'

  return (
    <svg viewBox="0 0 480 240" className={className} aria-hidden focusable="false">
      <defs>
        <linearGradient id={`lp-card-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={light} stopOpacity="0.95" />
          <stop offset="1" stopColor={shade} stopOpacity="0.9" />
        </linearGradient>
        <radialGradient id={`lp-glow-${variant}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={day ? '#ffffff' : '#ffd77a'} stopOpacity={day ? 0.8 : 0.45} />
          <stop offset="1" stopColor={day ? '#ffffff' : '#ffd77a'} stopOpacity="0" />
        </radialGradient>
      </defs>

      {day ? (
        <>
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * Math.PI) / 6
            return <line key={i} x1={420 + Math.cos(a) * 24} y1={40 + Math.sin(a) * 24} x2={420 + Math.cos(a) * 32} y2={40 + Math.sin(a) * 32} stroke="#ffb627" strokeWidth="3" strokeLinecap="round" />
          })}
          <circle cx="420" cy="40" r="18" fill="#ffc83d" />
          {[
            [90, 40, 1],
            [300, 28, 0.8],
          ].map(([x, y, k]) => (
            <g key={x} fill="#fff" opacity="0.95" transform={`translate(${x} ${y}) scale(${k})`}>
              <ellipse cx="0" cy="10" rx="30" ry="12" />
              <ellipse cx="-12" cy="2" rx="14" ry="12" />
              <ellipse cx="10" cy="-2" rx="18" ry="15" />
            </g>
          ))}
        </>
      ) : (
        <>
          {stars.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.8 : 1.1} fill="#fff" opacity={0.5 + (i % 4) * 0.12} />
          ))}
          <circle cx="420" cy="40" r="16" fill="#fff4d6" opacity="0.9" />
          <circle cx="427" cy="35" r="14" fill="#1b2370" opacity="0.9" />
        </>
      )}

      <ellipse cx="250" cy="200" rx="210" ry="40" fill={`url(#lp-glow-${variant})`} />

      {/* laptop */}
      <rect x="170" y="104" width="140" height="88" rx="8" fill={`url(#lp-card-${variant})`} />
      <rect x="180" y="114" width="120" height="68" rx="4" fill={day ? '#c7d6fb' : '#26307f'} />
      {[0, 1, 2].map((r) => (
        <rect key={r} x="192" y={126 + r * 16} width={r === 1 ? 70 : 96} height="7" rx="3.5" fill={accent} opacity={0.75 - r * 0.15} />
      ))}
      <path d="M150 192 h180 l-12 14 h-156 z" fill={shade} />

      {/* books */}
      {[
        [60, 176, 96, '#7c8cf0'],
        [70, 160, 84, '#f08cb4'],
        [64, 144, 90, '#7ccfa8'],
      ].map(([x, y, w, c]) => (
        <g key={y}>
          <rect x={x} y={y} width={w} height="16" rx="3" fill={c} opacity="0.9" />
          <rect x={x + 6} y={y + 5} width={w - 20} height="3" rx="1.5" fill="#fff" opacity="0.6" />
        </g>
      ))}

      {/* chat bubbles */}
      <g opacity="0.95">
        <rect x="340" y="92" width="96" height="40" rx="14" fill={`url(#lp-card-${variant})`} />
        <path d="M356 132 l-6 12 l18 -12 z" fill={shade} />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={370 + i * 18} cy="112" r="4.5" fill={accent} />
        ))}
        <rect x="360" y="146" width="80" height="32" rx="12" fill={accent} opacity={day ? 0.8 : 0.85} />
        <path d="M424 178 l8 10 l-2 -10 z" fill={accent} opacity={day ? 0.8 : 0.85} />
        <rect x="372" y="158" width="44" height="6" rx="3" fill={day ? '#ffffff' : '#1b2370'} opacity="0.8" />
      </g>

      <rect x="30" y="206" width="430" height="6" rx="3" fill={day ? '#9fb1e6' : '#aab5f0'} opacity="0.7" />
    </svg>
  )
}
