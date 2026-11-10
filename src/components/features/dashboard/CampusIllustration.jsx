/** Decorative night-campus illustration for the welcome banner (stands in for the template photo). */
export function CampusIllustration({ className }) {
  const stars = [
    [40, 30], [92, 62], [150, 22], [210, 48], [300, 18], [360, 54], [420, 26], [455, 70], [250, 80], [120, 95],
  ]
  const windows = [0, 1, 2, 3, 4]

  return (
    <svg viewBox="0 0 480 240" className={className} aria-hidden focusable="false">
      <defs>
        <linearGradient id="lp-bldg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9d2ff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#8a97e0" stopOpacity="0.85" />
        </linearGradient>
        <radialGradient id="lp-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd77a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd77a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {stars.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.8 : 1.1} fill="#fff" opacity={0.5 + (i % 4) * 0.12} />
      ))}
      <circle cx="400" cy="40" r="16" fill="#fff4d6" opacity="0.9" />
      <circle cx="407" cy="35" r="14" fill="#1b2370" opacity="0.9" />

      <ellipse cx="240" cy="190" rx="200" ry="40" fill="url(#lp-glow)" />

      {/* dome */}
      <rect x="236" y="38" width="8" height="18" rx="2" fill="url(#lp-bldg)" />
      <path d="M196 96 Q196 54 240 52 Q284 54 284 96 Z" fill="url(#lp-bldg)" />
      <rect x="190" y="94" width="100" height="12" rx="2" fill="#aab5f0" />
      {/* drum windows */}
      {[204, 222, 240, 258, 276].map((x) => (
        <rect key={x} x={x - 3} y="72" width="6" height="16" rx="3" fill="#ffd77a" opacity="0.85" />
      ))}

      {/* central portico */}
      <path d="M170 128 L240 106 L310 128 Z" fill="#b8c2f5" />
      <rect x="170" y="128" width="140" height="80" fill="url(#lp-bldg)" />
      {[182, 202, 222, 242, 262, 282, 298].map((x) => (
        <rect key={x} x={x} y="132" width="8" height="72" fill="#e3e8ff" opacity="0.9" />
      ))}

      {/* wings */}
      {[
        [40, 130],
        [310, 130],
      ].map(([x, y]) => (
        <g key={x}>
          <rect x={x} y={y} width="130" height="78" fill="url(#lp-bldg)" />
          <rect x={x - 4} y={y - 8} width="138" height="10" rx="2" fill="#aab5f0" />
          {windows.map((c) =>
            [0, 1].map((r) => (
              <rect
                key={`${c}-${r}`}
                x={x + 12 + c * 24}
                y={y + 12 + r * 30}
                width="12"
                height="18"
                rx="2"
                fill="#ffd77a"
                opacity={(c + r) % 3 === 0 ? 0.35 : 0.85}
              />
            )),
          )}
        </g>
      ))}
      <rect x="20" y="206" width="440" height="6" rx="3" fill="#aab5f0" opacity="0.7" />
    </svg>
  )
}
