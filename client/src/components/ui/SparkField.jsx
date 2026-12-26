import { useEffect, useRef } from 'react';

// Фоновое поле медленно поднимающихся искр на всех страницах сайта.
// Canvas без зависимостей; при «уменьшении движения» показывается один статичный кадр.
export default function SparkField() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let particles = [];
    let raf = 0;

    const rand = (a, b) => a + Math.random() * (b - a);
    const spawn = (fromBottom) => ({
      x: rand(0, width),
      y: fromBottom ? height + rand(0, 40) : rand(0, height),
      r: rand(0.6, 1.8),
      vy: -rand(0.08, 0.28),
      vx: rand(-0.06, 0.06),
      a: rand(0.25, 0.7),
      tw: rand(0, Math.PI * 2),
    });

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(90, Math.max(20, Math.round((width * height) / 22000)));
      particles = Array.from({ length: count }, () => spawn(false));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        if (!reduce) {
          p.y += p.vy;
          p.x += p.vx;
          p.tw += 0.02;
          if (p.y < -10) Object.assign(p, spawn(true));
        }
        const alpha = p.a * (0.65 + 0.35 * Math.sin(p.tw));
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        glow.addColorStop(0, `rgba(255,106,36,${alpha})`);
        glow.addColorStop(1, 'rgba(255,72,24,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 h-full w-full" />;
}
