import { cn } from '../../utils/cn.js';

// Minimal line icons (24×24, stroke-based). Each icon is a list of primitives.
const ICONS = {
  home: [{ t: 'path', d: 'M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z' }],
  building: [
    { t: 'rect', x: 4, y: 3, width: 12, height: 18, rx: 1 },
    { t: 'path', d: 'M16 9h4a1 1 0 0 1 1 1v11h-5' },
    { t: 'line', x1: 8, y1: 7, x2: 12, y2: 7 },
    { t: 'line', x1: 8, y1: 11, x2: 12, y2: 11 },
    { t: 'line', x1: 8, y1: 15, x2: 12, y2: 15 },
    { t: 'line', x1: 8, y1: 19, x2: 12, y2: 19 },
  ],
  helmet: [
    { t: 'path', d: 'M3 16a9 9 0 0 1 18 0v2H3z' },
    { t: 'path', d: 'M12 7V4' },
    { t: 'line', x1: 2, y1: 20, x2: 22, y2: 20 },
  ],
  bolt: [{ t: 'path', d: 'M13 2L4 14h7l-1 8 9-12h-7z' }],
  solar: [
    { t: 'rect', x: 2, y: 6, width: 20, height: 12, rx: 1 },
    { t: 'line', x1: 2, y1: 12, x2: 22, y2: 12 },
    { t: 'line', x1: 8, y1: 6, x2: 8, y2: 18 },
    { t: 'line', x1: 14, y1: 6, x2: 14, y2: 18 },
    { t: 'line', x1: 12, y1: 18, x2: 12, y2: 22 },
    { t: 'line', x1: 8, y1: 22, x2: 16, y2: 22 },
  ],
  wrench: [
    {
      t: 'path',
      d: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z',
    },
  ],
  siren: [
    { t: 'path', d: 'M7 18v-5a5 5 0 0 1 10 0v5' },
    { t: 'line', x1: 4, y1: 21, x2: 20, y2: 21 },
    { t: 'line', x1: 12, y1: 3, x2: 12, y2: 5 },
    { t: 'line', x1: 4.5, y1: 7.5, x2: 6, y2: 9 },
    { t: 'line', x1: 19.5, y1: 7.5, x2: 18, y2: 9 },
    { t: 'line', x1: 2, y1: 13, x2: 3.5, y2: 13 },
    { t: 'line', x1: 20.5, y1: 13, x2: 22, y2: 13 },
  ],
  chat: [{ t: 'path', d: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z' }],
  doc: [
    { t: 'path', d: 'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z' },
    { t: 'path', d: 'M14 3v5h5' },
    { t: 'line', x1: 9, y1: 13, x2: 15, y2: 13 },
    { t: 'line', x1: 9, y1: 17, x2: 15, y2: 17 },
  ],
  gear: [
    { t: 'circle', cx: 12, cy: 12, r: 3 },
    {
      t: 'path',
      d: 'M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
    },
  ],
  shield: [
    { t: 'path', d: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z' },
    { t: 'path', d: 'M9 12l2 2 4-4' },
  ],
  plug: [
    { t: 'path', d: 'M9 2v6M15 2v6' },
    { t: 'path', d: 'M6 8h12v4a6 6 0 0 1-12 0z' },
    { t: 'line', x1: 12, y1: 18, x2: 12, y2: 22 },
  ],
  arrow: [{ t: 'path', d: 'M5 12h14M13 6l6 6-6 6' }],
  phone: [
    {
      t: 'path',
      d: 'M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
    },
  ],
  mail: [
    { t: 'rect', x: 2, y: 4, width: 20, height: 16, rx: 2 },
    { t: 'path', d: 'M22 6l-10 7L2 6' },
  ],
  pin: [
    { t: 'path', d: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z' },
    { t: 'circle', cx: 12, cy: 10, r: 2.5 },
  ],
  map: [
    { t: 'path', d: 'M1 6l7-3 8 3 7-3v15l-7 3-8-3-7 3z' },
    { t: 'line', x1: 8, y1: 3, x2: 8, y2: 18 },
    { t: 'line', x1: 16, y1: 6, x2: 16, y2: 21 },
  ],
  star: [
    { t: 'path', d: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2-4.5-4.4 6.2-.9z' },
  ],
  check: [{ t: 'path', d: 'M20 6L9 17l-5-5' }],
  menu: [
    { t: 'line', x1: 3, y1: 6, x2: 21, y2: 6 },
    { t: 'line', x1: 3, y1: 12, x2: 21, y2: 12 },
    { t: 'line', x1: 3, y1: 18, x2: 21, y2: 18 },
  ],
  close: [{ t: 'path', d: 'M18 6L6 18M6 6l12 12' }],
  clock: [
    { t: 'circle', cx: 12, cy: 12, r: 9 },
    { t: 'path', d: 'M12 7v5l3 2' },
  ],
  award: [
    { t: 'circle', cx: 12, cy: 9, r: 6 },
    { t: 'path', d: 'M8.2 14L7 22l5-3 5 3-1.2-8' },
  ],
  users: [
    { t: 'circle', cx: 9, cy: 8, r: 4 },
    { t: 'path', d: 'M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1' },
    { t: 'path', d: 'M16 4a4 4 0 0 1 0 8' },
  ],
  calendar: [
    { t: 'rect', x: 3, y: 4, width: 18, height: 18, rx: 2 },
    { t: 'line', x1: 16, y1: 2, x2: 16, y2: 6 },
    { t: 'line', x1: 8, y1: 2, x2: 8, y2: 6 },
    { t: 'line', x1: 3, y1: 10, x2: 21, y2: 10 },
  ],
  alert: [
    { t: 'path', d: 'M12 9v4' },
    { t: 'circle', cx: 12, cy: 17, r: 0.6 },
    { t: 'path', d: 'M10.3 3.9L2.5 17.5A2 2 0 0 0 4.2 20.5h15.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z' },
  ],
};

function renderPrimitive(p, i) {
  const { t, ...attrs } = p;
  if (t === 'path') return <path key={i} {...attrs} />;
  if (t === 'rect') return <rect key={i} {...attrs} />;
  if (t === 'line') return <line key={i} {...attrs} />;
  if (t === 'circle') return <circle key={i} {...attrs} />;
  return null;
}

export function Icon({ name, className, strokeWidth = 1.5 }) {
  const parts = ICONS[name];
  if (!parts) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('h-6 w-6', className)}
    >
      {parts.map(renderPrimitive)}
    </svg>
  );
}

export default Icon;
