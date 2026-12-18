export function ProductionLineDiagram({ label }: { label: string }) {
  const stations = [84, 214, 344, 474];
  return (
    <svg
      className="line-diagram"
      viewBox="0 0 560 300"
      role="img"
      aria-label={label}
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="pl-line" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#d9b983" stopOpacity="0.35" />
          <stop offset="50%" stopColor="#d9b983" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#d9b983" stopOpacity="0.35" />
        </linearGradient>
        <filter id="pl-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      <g stroke="#d9b983" strokeOpacity="0.12" fill="none">
        <path d="M28 42h504" />
        <path d="M28 258h504" />
      </g>

      {/* Conveyor */}
      <rect x="28" y="206" width="504" height="18" rx="9" fill="#333a32" stroke="url(#pl-line)" strokeWidth="1.4" />
      <path d="M40 215h480" stroke="#d9b983" strokeOpacity="0.25" strokeWidth="1" />
      <g fill="#282d27" stroke="#d9b983" strokeOpacity="0.45" strokeWidth="1.2">
        {[64, 118, 172, 226, 280, 334, 388, 442, 496].map((x) => (
          <circle key={x} cx={x} cy="224" r="5.2" />
        ))}
      </g>

      {/* Flow arrows */}
      <g fill="none" stroke="#c5a579" strokeOpacity="0.45" strokeWidth="1.3" strokeLinecap="round">
        <path d="M126 190h30m-7-5 7 5-7 5" />
        <path d="M256 190h30m-7-5 7 5-7 5" />
        <path d="M386 190h30m-7-5 7 5-7 5" />
      </g>

      {/* Station markers */}
      {stations.map((x, index) => (
        <g key={x}>
          <circle cx={x} cy="84" r="24" fill="#282d27" stroke="#c5a579" strokeOpacity="0.55" strokeWidth="1.2" />
          <text
            x={x}
            y="89"
            textAnchor="middle"
            fontSize="12"
            fontFamily="var(--font-mono), monospace"
            fill="#f5f3ed"
            letterSpacing="1"
          >
            {String(index + 1).padStart(2, "0")}
          </text>
          <path
            d={`M${x} 108v42`}
            stroke="#c5a579"
            strokeOpacity="0.32"
            strokeWidth="1"
            strokeDasharray="2 5"
          />
        </g>
      ))}

      {/* 01 Forming — glass gob / shape */}
      <g transform="translate(84 150)">
        <ellipse cx="0" cy="48" rx="24" ry="5" fill="#c5a579" opacity="0.25" filter="url(#pl-glow)" />
        <path
          d="M-17 2c8-8 26-8 34 0l-5 42c-1 4-4 6-9 6h-6c-5 0-8-2-9-6Z"
          fill="url(#pl-line)"
          fillOpacity="0.12"
          stroke="#f0e4cf"
          strokeOpacity="0.75"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M-9 10-6 38" stroke="#fbf7ee" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" />
      </g>

      {/* 02 Line transfer — upright tumbler */}
      <g transform="translate(214 150)">
        <ellipse cx="0" cy="48" rx="24" ry="5" fill="#c5a579" opacity="0.25" filter="url(#pl-glow)" />
        <path
          d="M-15-2h30l-4 44c-.4 4-3 6-7 6h-8c-4 0-6.6-2-7-6Z"
          fill="url(#pl-line)"
          fillOpacity="0.12"
          stroke="#f0e4cf"
          strokeOpacity="0.75"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <ellipse cx="0" cy="-2" rx="15" ry="4" fill="none" stroke="#f0e4cf" strokeOpacity="0.65" strokeWidth="1.2" />
        <path d="M-8 6-6 38" stroke="#fbf7ee" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" />
      </g>

      {/* 03 Inspection — glass + lens */}
      <g transform="translate(344 150)">
        <ellipse cx="0" cy="48" rx="24" ry="5" fill="#c5a579" opacity="0.25" filter="url(#pl-glow)" />
        <path
          d="M-14 4h28l-4 38c-.4 4-3 6-7 6h-6c-4 0-6.6-2-7-6Z"
          fill="url(#pl-line)"
          fillOpacity="0.12"
          stroke="#f0e4cf"
          strokeOpacity="0.75"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <circle cx="10" cy="16" r="10" fill="#282d27" fillOpacity="0.7" stroke="#f5f3ed" strokeOpacity="0.85" strokeWidth="1.5" />
        <path d="M17.5 23.5 25 31" stroke="#f5f3ed" strokeOpacity="0.85" strokeWidth="2" strokeLinecap="round" />
        <path d="M6 12.5c2.5-2 6-2 8.2.4" stroke="#fbf7ee" strokeOpacity="0.6" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      </g>

      {/* 04 Packing — box */}
      <g transform="translate(474 150)">
        <ellipse cx="0" cy="48" rx="26" ry="5" fill="#c5a579" opacity="0.25" filter="url(#pl-glow)" />
        <path
          d="M-22 6 0-6l22 12v40L0 58l-22-12Z"
          fill="url(#pl-line)"
          fillOpacity="0.1"
          stroke="#f0e4cf"
          strokeOpacity="0.75"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M-22 6 0 18l22-12M0 18v40" fill="none" stroke="#f0e4cf" strokeOpacity="0.5" strokeWidth="1.1" />
        <path d="M-8 12v8l8-4 8 4v-8" fill="none" stroke="#f0e4cf" strokeOpacity="0.55" strokeWidth="1.1" />
      </g>
    </svg>
  );
}
