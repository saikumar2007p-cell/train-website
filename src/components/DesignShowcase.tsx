import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DESIGN_CHARACTERISTICS } from '../data/content';
import { MEDIA } from '../data/media';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface ShowcaseView {
  id: string;
  label: string;
  caption: string;
  src: string;
  alt: string;
}

const SHOWCASE_VIEWS: ShowcaseView[] = [
  {
    id: 'assembled',
    label: '01 — Three-Quarter Profile',
    caption: 'E1 Assembled Reference — Tapered aerodynamic nose and flush cabin glazing.',
    src: MEDIA.keyframes.e1Assembled,
    alt: 'NOCTIS electric train three-quarter studio view showing aerodynamic nose, panoramic windows, and integrated forward lighting.',
  },
  {
    id: 'side',
    label: '02 — Elevated Side Profile',
    caption: 'K4 Overlook Profile — Streamlined longitudinal body silhouette and roof modules.',
    src: MEDIA.keyframes.k4Overlook,
    alt: 'NOCTIS electric train full side profile crossing an elevated railway bridge at night.',
  },
  {
    id: 'rear',
    label: '03 — Rear Light Signature',
    caption: 'K1 Wake Profile — Full-width signal-red horizontal tail light bar.',
    src: MEDIA.keyframes.k1Wake,
    alt: 'NOCTIS electric train rear view on rails featuring its full-width signal-red lighting signature.',
  },
];

export function DesignShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [activeViewIdx, setActiveViewIdx] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.from('.design-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 74%',
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="design"
      ref={sectionRef}
      className="relative border-t border-[#20242C] bg-[#07080A] py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-14">
        {/* Editorial Heading */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="design-reveal mb-4 text-[11px] font-medium uppercase tracking-[0.32em] text-[#9298A3]">
              Exterior &amp; Cabin Architecture
            </p>
            <h2 className="design-reveal font-display text-4xl font-semibold tracking-tight text-[#F5F5F7] sm:text-5xl lg:text-6xl">
              Designed for the journey ahead.
            </h2>
          </div>
          <p className="design-reveal text-sm leading-relaxed text-[#9298A3] sm:text-base lg:col-span-4">
            Every surface of NOCTIS resolves form and aerodynamic clarity into a single quiet silhouette — from its swept forward nose to its warm-lit passenger saloon.
          </p>
        </div>

        {/* Visual Showcase Frame */}
        <div className="design-reveal mt-14 sm:mt-16">
          <div className="relative aspect-video w-full overflow-hidden border border-[#20242C] bg-[#0C0F14]">
            {SHOWCASE_VIEWS.map((view, idx) => (
              <img
                key={view.id}
                src={view.src}
                alt={view.alt}
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${
                  idx === activeViewIdx
                    ? 'scale-100 opacity-100'
                    : 'pointer-events-none scale-[1.02] opacity-0'
                }`}
              />
            ))}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#07080A]/80 to-transparent" />
            <div className="pointer-events-none absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-[#9298A3] sm:bottom-6 sm:left-7 sm:right-7">
              <span>{SHOWCASE_VIEWS[activeViewIdx].caption}</span>
            </div>
          </div>

          {/* Minimal Angle Selector */}
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {SHOWCASE_VIEWS.map((view, idx) => {
              const active = idx === activeViewIdx;
              return (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => setActiveViewIdx(idx)}
                  className={`flex cursor-pointer items-center justify-between border px-4 py-3 text-left transition-colors duration-200 ${
                    active
                      ? 'border-[#E8F0FF]/45 bg-[#0C0F14] text-[#F5F5F7]'
                      : 'border-[#20242C] bg-[#07080A] text-[#9298A3] hover:border-[#363C49] hover:text-[#F5F5F7]'
                  }`}
                >
                  <span className="text-xs font-medium uppercase tracking-[0.18em]">
                    {view.label}
                  </span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full transition-colors ${
                      active ? 'bg-[#FF263D]' : 'bg-[#20242C]'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Staggered Design Characteristics Grid */}
        <div className="mt-20 grid grid-cols-1 border-t border-[#20242C] sm:grid-cols-2 lg:grid-cols-3">
          {DESIGN_CHARACTERISTICS.map((item, idx) => (
            <article
              key={item.id}
              className="design-reveal border-b border-[#20242C] py-8 sm:px-6 sm:odd:pl-0 lg:px-8 lg:[&:nth-child(3n+1)]:pl-0 lg:[&:nth-child(3n)]:pr-0"
            >
              <div className="mb-4 flex items-center gap-3">
                <span className="text-[11px] font-medium tracking-[0.22em] text-[#9298A3]">
                  0{idx + 1}
                </span>
                <span className="h-px flex-1 bg-[#20242C]" />
              </div>
              <h3 className="font-display text-lg font-medium tracking-tight text-[#F5F5F7] sm:text-xl">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#9298A3]">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
