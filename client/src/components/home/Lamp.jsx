// Realistic glowing filament bulb with an orange cable, drawn in SVG so it scales without raster assets.
// cable: рисовать ли провод внутри SVG. На главной провод рисуется отдельно от верха страницы (см. Hero).
export default function Lamp({ className, cable = true }) {
  return (
    <div className={`relative flex items-start justify-center ${className || ''}`} aria-hidden="true">
      {/* Soft halo behind the bulb */}
      <div className="animate-glow-pulse pointer-events-none absolute left-1/2 top-[38%] h-[150px] w-[150px] opacity-70 md:h-[220px] md:w-[220px] md:opacity-90 lg:h-[460px] lg:w-[460px] lg:opacity-100 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,72,24,0.42)_0%,rgba(255,106,36,0.14)_38%,transparent_68%)] blur-2xl" />

      <svg
        viewBox="0 0 300 560"
        className="relative h-[min(72vh,560px)] max-h-full w-auto overflow-visible"
      >
        <defs>
          <filter id="lampGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="softGlow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <radialGradient id="bulbFill" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#FF8A4C" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#FF4818" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#FF4818" stopOpacity="0.04" />
          </radialGradient>
          <linearGradient id="capGradient" x1="0" x2="1">
            <stop offset="0%" stopColor="#1A2222" />
            <stop offset="50%" stopColor="#0E1414" />
            <stop offset="100%" stopColor="#1A2222" />
          </linearGradient>
        </defs>

        {/* Cable */}
        {cable && <line x1="150" y1="0" x2="150" y2="118" stroke="#FF6A24" strokeWidth="4" strokeLinecap="round" filter="url(#lampGlow)" />}

        {/* Socket cap */}
        <rect x="116" y="116" width="68" height="78" rx="8" fill="url(#capGradient)" stroke="#23302F" strokeWidth="1" />
        <line x1="116" y1="136" x2="184" y2="136" stroke="#2B3837" strokeWidth="1.5" />
        <line x1="116" y1="152" x2="184" y2="152" stroke="#2B3837" strokeWidth="1.5" />
        <line x1="116" y1="168" x2="184" y2="168" stroke="#2B3837" strokeWidth="1.5" />
        <line x1="116" y1="184" x2="184" y2="184" stroke="#2B3837" strokeWidth="1.5" />

        {/* Neck */}
        <path d="M126 192 Q150 204 174 192 L168 210 Q150 218 132 210 Z" fill="#101616" />

        {/* Bulb halo (soft) */}
        <path
          d="M150 214 C92 214 58 262 58 326 C58 384 98 418 120 440 L180 440 C202 418 242 384 242 326 C242 262 208 214 150 214 Z"
          fill="#FF4818"
          opacity="0.35"
          filter="url(#softGlow)"
          className="animate-glow-pulse"
        />

        {/* Bulb glass */}
        <path
          d="M150 214 C92 214 58 262 58 326 C58 384 98 418 120 440 L180 440 C202 418 242 384 242 326 C242 262 208 214 150 214 Z"
          fill="url(#bulbFill)"
          stroke="#FF6A24"
          strokeWidth="5"
          filter="url(#lampGlow)"
        />
        {/* Inner highlight */}
        <path
          d="M92 300 C92 262 112 240 130 232"
          fill="none"
          stroke="#FFD2B0"
          strokeOpacity="0.22"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Filament */}
        <g className="animate-filament" filter="url(#lampGlow)">
          <path
            d="M128 262 L134 326 Q138 352 142 326 L146 286 Q150 270 154 286 L158 326 Q162 352 166 326 L172 262"
            fill="none"
            stroke="#FFB27A"
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <line x1="150" y1="242" x2="150" y2="262" stroke="#FFB27A" strokeWidth="2.5" />
        </g>

        {/* Base */}
        <rect x="122" y="440" width="56" height="16" rx="3" fill="#0E1414" stroke="#23302F" />
        <line x1="122" y1="448" x2="178" y2="448" stroke="#2B3837" />
        <rect x="128" y="456" width="44" height="10" rx="3" fill="#0A1010" />
        <path d="M132 466 H168 L162 474 H138 Z" fill="#070C0C" />
      </svg>
    </div>
  );
}
