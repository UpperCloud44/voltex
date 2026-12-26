// Три тонких молнии у лампы. Каждая вспыхивает редко и со своей задержкой.
const BOLT = 'M26 0 L6 52 L19 52 L9 100 L36 44 L23 44 L33 0 Z';

const BOLTS = [
  { className: 'left-[12%] top-[22%] h-24 w-9', delay: '0s', rotate: '-12deg' },
  { className: 'right-[14%] top-[48%] h-32 w-11', delay: '3.4s', rotate: '10deg' },
  { className: 'right-[30%] top-[12%] h-16 w-6', delay: '6.1s', rotate: '4deg' },
];

export default function LightningBolts() {
  return (
    <div className="pointer-events-none absolute inset-0 z-[1] hidden lg:block" aria-hidden="true">
      {BOLTS.map((b, i) => (
        <svg
          key={i}
          viewBox="0 0 40 100"
          className={`animate-bolt absolute opacity-0 drop-shadow-[0_0_10px_rgba(255,106,36,0.9)] ${b.className}`}
          style={{ animationDelay: b.delay, transform: `rotate(${b.rotate})` }}
        >
          <path d={BOLT} fill="#FF6A24" fillOpacity="0.85" stroke="#FFB08A" strokeWidth="0.8" strokeLinejoin="round" />
        </svg>
      ))}
    </div>
  );
}
