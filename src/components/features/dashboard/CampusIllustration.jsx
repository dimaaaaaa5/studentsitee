/**
 * Decorative campus illustration for the welcome banner.
 * night — stars, moon and lit windows; day — sun, clouds and glass windows.
 */
export function CampusIllustration({ variant = 'night', className }) {
  const day = variant === 'day'
  const windowFill = day ? '#7fa6e8' : '#ffd77a'
  const stars = [
    [40, 30], [92, 62], [150, 22], [210, 48], [300, 18], [360, 54], [420, 26], [455, 70], [250, 80], [120, 95],
  ]
  const windows = [0, 1, 2, 3, 4]

  return (
    <svg viewBox="0 0 480 240" className={className} aria-hidden focusable="false">
      <defs>
        <linearGradient id={`lp-bldg-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={day ? '#ffffff' : '#c9d2ff'} stopOpacity="0.95" />
          <stop offset="1" stopColor={day ? '#d5def7' : '#8a97e0'} stopOpacity="0.9" />
        </linearGradient>
        <radialGradient id={`lp-glow-${variant}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={day ? '#ffffff' : '#ffd77a'} stopOpacity={day ? 0.8 : 0.55} />
          <stop offset="1" stopColor={day ? '#ffffff' : '#ffd77a'} stopOpacity="0" />
        </radialGradient>
      </defs>

      {day ? (
        <>
          {/* sun */}
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * Math.PI) / 6
            return <line key={i} x1={400 + Math.cos(a) * 24} y1={40 + Math.sin(a) * 24} x2={400 + Math.cos(a) * 32} y2={40 + Math.sin(a) * 32} stroke="#ffb627" strokeWidth="3" strokeLinecap="round" />
          })}
          <circle cx="400" cy="40" r="18" fill="#ffc83d" />
          {/* clouds */}
          {[
            [90, 46, 1],
            [300, 30, 0.8],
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
          <circle cx="400" cy="40" r="16" fill="#fff4d6" opacity="0.9" />
          <circle cx="407" cy="35" r="14" fill="#1b2370" opacity="0.9" />
        </>
      )}

      <ellipse cx="240" cy="190" rx="200" ry="40" fill={`url(#lp-glow-${variant})`} />

      {/* dome */}
      <rect x="236" y="38" width="8" height="18" rx="2" fill={`url(#lp-bldg-${variant})`} />
      <path d="M196 96 Q196 54 240 52 Q284 54 284 96 Z" fill={`url(#lp-bldg-${variant})`} />
      <rect x="190" y="94" width="100" height="12" rx="2" fill={day ? '#9fb1e6' : '#aab5f0'} />
      {/* drum windows */}
      {[204, 222, 240, 258, 276].map((x) => (
        <rect key={x} x={x - 3} y="72" width="6" height="16" rx="3" fill={windowFill} opacity="0.85" />
      ))}

      {/* central portico */}
      <path d="M170 128 L240 106 L310 128 Z" fill={day ? '#b5c4ef' : '#b8c2f5'} />
      <rect x="170" y="128" width="140" height="80" fill={`url(#lp-bldg-${variant})`} />
      {[182, 202, 222, 242, 262, 282, 298].map((x) => (
        <rect key={x} x={x} y="132" width="8" height="72" fill="#e3e8ff" opacity="0.9" />
      ))}

      {/* wings */}
      {[
        [40, 130],
        [310, 130],
      ].map(([x, y]) => (
        <g key={x}>
          <rect x={x} y={y} width="130" height="78" fill={`url(#lp-bldg-${variant})`} />
          <rect x={x - 4} y={y - 8} width="138" height="10" rx="2" fill={day ? '#9fb1e6' : '#aab5f0'} />
          {windows.map((c) =>
            [0, 1].map((r) => (
              <rect
                key={`${c}-${r}`}
                x={x + 12 + c * 24}
                y={y + 12 + r * 30}
                width="12"
                height="18"
                rx="2"
                fill={windowFill}
                opacity={(c + r) % 3 === 0 ? 0.35 : 0.85}
              />
            )),
          )}
        </g>
      ))}
      <rect x="20" y="206" width="440" height="6" rx="3" fill={day ? '#9fb1e6' : '#aab5f0'} opacity="0.7" />
    </svg>
  )
}
