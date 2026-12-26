import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { animate } from 'animejs';
import SectionHeader from '../ui/SectionHeader.jsx';
import Reveal from '../ui/Reveal.jsx';
import { MODELS, getModel } from '../three/buildModels.js';
import { cn } from '../../utils/cn.js';

// Three.js грузится отдельным фрагментом, только когда блок появляется на странице.
const ModelViewer = lazy(() => import('../three/ModelViewer.jsx'));

// Витрина оборудования в 3D: переключаем модели и вращаем их мышью.
export default function DeviceShowcase() {
  const [active, setActive] = useState(MODELS[0].key);
  const stageRef = useRef(null);
  const model = getModel(active);

  // Мягкое появление сцены при смене модели (Anime.js).
  useEffect(() => {
    if (!stageRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const a = animate(stageRef.current, { opacity: [0.2, 1], scale: [0.97, 1], duration: 650, ease: 'outExpo' });
    return () => a.revert?.();
  }, [active]);

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 md:py-20 lg:py-24 lg:px-8" aria-labelledby="showcase-title">
      <SectionHeader
        id="showcase-title"
        eyebrow="Оборудование в 3D"
        title="Что мы монтируем и обслуживаем"
        aside={<p className="max-w-xs text-sm leading-relaxed text-text-muted md:text-right">Вращайте модель мышью. Так видно устройство изнутри и снаружи до выезда мастера.</p>}
      />

      <div className="mt-16 grid gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-3 lg:col-span-4">
          {MODELS.map((m) => (
            <button
              key={m.key}
              type="button"
              aria-pressed={active === m.key}
              onClick={() => setActive(m.key)}
              className={cn(
                'rounded-2xl border px-5 py-4 text-left transition',
                active === m.key ? 'border-accent/60 bg-accent/10 text-text shadow-glow' : 'border-white/[0.08] bg-bg-alt/60 text-text-muted hover:border-accent/40 hover:text-text'
              )}
            >
              <span className="block text-[15px] font-medium">{m.label}</span>
              {active === m.key && <span className="mt-2 block text-sm leading-relaxed text-text-muted">{m.text}</span>}
            </button>
          ))}
        </div>

        <Reveal className="lg:col-span-8">
          <div className="surface relative aspect-[4/3] overflow-hidden p-2 sm:aspect-[16/10]">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,72,24,0.18),transparent_60%)]" />
            <div ref={stageRef} className="relative h-full w-full">
              <Suspense fallback={<div className="flex h-full items-center justify-center text-sm text-text-muted">Загружаем 3D…</div>}>
                <ModelViewer key={model.key} modelKey={model.key} />
              </Suspense>
            </div>
            <p className="pointer-events-none absolute bottom-4 left-5 text-[11px] uppercase tracking-[0.18em] text-text-muted">{model.label} · перетащите, чтобы вращать</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
