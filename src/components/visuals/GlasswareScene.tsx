export function GlasswareScene({ label }: { label: string }) {
  return (
    <svg
      className="glass-scene"
      viewBox="0 0 560 640"
      role="img"
      aria-label={label}
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id="gs-halo" cx="50%" cy="44%" r="55%">
          <stop offset="0%" stopColor="#a8f0f4" stopOpacity="0.3" />
          <stop offset="52%" stopColor="#2e8f9b" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#071a20" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gs-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f4ffff" stopOpacity="0.36" />
          <stop offset="46%" stopColor="#b4e3e8" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#7cc4cd" stopOpacity="0.24" />
        </linearGradient>
        <linearGradient id="gs-glass-soft" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#b7e8ec" stopOpacity="0.05" />
        </linearGradient>
        <linearGradient id="gs-edge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="52%" stopColor="#d3f6f8" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#9bd9df" stopOpacity="0.72" />
        </linearGradient>
        <linearGradient id="gs-plinth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b8eef2" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#071a20" stopOpacity="0" />
        </linearGradient>
        <filter id="gs-blur" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="11" />
        </filter>
        <filter id="gs-blur-sm" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      <circle cx="280" cy="306" r="258" fill="url(#gs-halo)" />
      <g className="scene-rings" fill="none" stroke="#c9f3f5" strokeOpacity="0.16">
        <circle cx="280" cy="322" r="208" />
        <circle cx="280" cy="322" r="266" strokeDasharray="2 11" />
      </g>

      <ellipse cx="280" cy="566" rx="250" ry="42" fill="url(#gs-plinth)" />
      <ellipse cx="282" cy="560" rx="214" ry="24" fill="#2aa3ae" opacity="0.24" filter="url(#gs-blur)" />
      <ellipse cx="118" cy="560" rx="56" ry="10" fill="#83e1e8" opacity="0.2" filter="url(#gs-blur-sm)" />
      <ellipse cx="276" cy="596" rx="62" ry="10" fill="#83e1e8" opacity="0.18" filter="url(#gs-blur-sm)" />
      <ellipse cx="438" cy="592" rx="50" ry="9" fill="#83e1e8" opacity="0.16" filter="url(#gs-blur-sm)" />

      {/* Storage jar — back left */}
      <g className="scene-piece scene-piece-jar">
        <path
          d="M222 198C196 208 190 228 192 252l6 92c2 22 16 30 36 30h52c20 0 34-8 36-30l6-92c2-24-4-44-30-54Z"
          fill="url(#gs-glass)"
          stroke="url(#gs-edge)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <rect x="222" y="174" width="76" height="24" rx="3" fill="url(#gs-glass-soft)" stroke="url(#gs-edge)" strokeWidth="1.4" />
        <rect x="214" y="148" width="92" height="28" rx="8" fill="url(#gs-glass)" stroke="url(#gs-edge)" strokeWidth="1.6" />
        <path d="M249 148c1-10 5-14 11-14s10 4 11 14" fill="none" stroke="url(#gs-edge)" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M210 236c-4 32-2 78 3 110" fill="none" stroke="#ffffff" strokeOpacity="0.52" strokeWidth="5" strokeLinecap="round" filter="url(#gs-blur-sm)" />
        <path d="M207 238c-3 28-2 66 2 98" fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M318 240c3 28 1 68-3 100" fill="none" stroke="#bff3f6" strokeOpacity="0.3" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M202 354c44 12 92 12 136 0" fill="none" stroke="#ffffff" strokeOpacity="0.42" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Kettle / pitcher — back right */}
      <g className="scene-piece scene-piece-kettle">
        <path
          d="M432 278c33-5 63 8 65 54 2 42-15 78-56 90"
          fill="none"
          stroke="url(#gs-glass-soft)"
          strokeWidth="13"
          strokeLinecap="round"
        />
        <path
          d="M432 278c33-5 63 8 65 54 2 42-15 78-56 90"
          fill="none"
          stroke="url(#gs-edge)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M392 250C374 286 366 336 374 384c5 26 22 42 46 44h28c24-2 41-18 46-44 8-48 0-98-18-134Z"
          fill="url(#gs-glass)"
          stroke="url(#gs-edge)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M392 252c-22-12-40-28-54-52 20 6 40 20 58 32"
          fill="url(#gs-glass-soft)"
          stroke="url(#gs-edge)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <ellipse cx="432" cy="250" rx="40" ry="10" fill="url(#gs-glass-soft)" stroke="url(#gs-edge)" strokeWidth="1.5" />
        <path d="M390 300c-4 28-4 62 0 92" fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="4.5" strokeLinecap="round" filter="url(#gs-blur-sm)" />
        <path d="M388 300c-3 26-3 60 0 88" fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M474 296c6 32 6 68 0 100" fill="none" stroke="#bff3f6" strokeOpacity="0.3" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M380 410c35 14 72 14 104 0" fill="none" stroke="#ffffff" strokeOpacity="0.42" strokeWidth="2.2" strokeLinecap="round" />
      </g>

      {/* Single-wall tumbler — front left */}
      <g className="scene-piece scene-piece-tumbler">
        <path
          d="M66 356 84 540c1 12 9 18 20 18h26c11 0 19-6 20-18l18-184Z"
          fill="url(#gs-glass)"
          stroke="url(#gs-edge)"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <ellipse cx="117" cy="356" rx="51" ry="12" fill="url(#gs-glass-soft)" stroke="url(#gs-edge)" strokeWidth="1.6" />
        <ellipse cx="117" cy="356" rx="43" ry="8.5" fill="none" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="1.1" />
        <path d="M86 380 97 512" fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="5" strokeLinecap="round" filter="url(#gs-blur-sm)" />
        <path d="M84 382 95 514" fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M148 382 138 510" fill="none" stroke="#bff3f6" strokeOpacity="0.3" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M87 538c20 9 42 9 60 0" fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="2.6" strokeLinecap="round" />
      </g>

      {/* Double-wall cup — front centre */}
      <g className="scene-piece scene-piece-double">
        <path
          d="M218 404 238 574c1 12 9 18 20 18h28c11 0 19-6 20-18l20-170Z"
          fill="url(#gs-glass)"
          stroke="url(#gs-edge)"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M232 414 249 558c1 9 7 14 16 14h14c9 0 15-5 16-14l17-144"
          fill="url(#gs-glass-soft)"
          stroke="#ffffff"
          strokeOpacity="0.48"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <ellipse cx="272" cy="404" rx="54" ry="12.5" fill="url(#gs-glass-soft)" stroke="url(#gs-edge)" strokeWidth="1.6" />
        <ellipse cx="272" cy="412" rx="42" ry="8" fill="none" stroke="#ffffff" strokeOpacity="0.52" strokeWidth="1.3" />
        <path d="M230 430 244 552" fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="5" strokeLinecap="round" filter="url(#gs-blur-sm)" />
        <path d="M229 432 243 552" fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M241 578c19 9 41 9 60 0" fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="2.6" strokeLinecap="round" />
      </g>

      {/* Laboratory flask — front right */}
      <g className="scene-piece scene-piece-flask">
        <path
          d="M432 432h24v52l34 82c5 12-3 22-15 22h-62c-12 0-20-10-15-22l34-82Z"
          fill="url(#gs-glass-soft)"
          stroke="url(#gs-edge)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <ellipse cx="444" cy="432" rx="16" ry="4.6" fill="url(#gs-glass-soft)" stroke="url(#gs-edge)" strokeWidth="1.4" />
        <path d="M438 440v42l-25 62" fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="3.4" strokeLinecap="round" filter="url(#gs-blur-sm)" />
        <path d="M437 442v40l-24 60" fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M413 580c20 8 42 8 62 0" fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="2.2" strokeLinecap="round" />
      </g>

      {/* Floating light specks */}
      <g fill="#d8fbfd">
        <circle cx="377" cy="112" r="2.2" opacity="0.55" />
        <circle cx="502" cy="182" r="1.6" opacity="0.45" />
        <circle cx="138" cy="238" r="1.8" opacity="0.4" />
        <circle cx="474" cy="470" r="1.4" opacity="0.45" />
      </g>
    </svg>
  );
}
