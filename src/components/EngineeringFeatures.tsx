import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ENGINEERING_FEATURES } from '../data/content';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function EngineeringFeatures() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.from('.feature-row', {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 76%',
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      aria-label="Core Railway Engineering Disciplines"
      ref={sectionRef}
      className="border-t border-[#20242C] bg-[#0C0F14] py-24 sm:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-14">
        <div className="mb-14 flex flex-col justify-between gap-4 sm:mb-16 sm:flex-row sm:items-end">
          <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-[#9298A3]">
            Core Engineering Pillars
          </p>
          <p className="max-w-md text-xs uppercase tracking-[0.2em] text-[#9298A3]/80">
            Integrated systems architecture
          </p>
        </div>

        <div className="border-t border-[#20242C]">
          {ENGINEERING_FEATURES.map((feature) => (
            <article
              key={feature.number}
              className="feature-row grid gap-4 border-b border-[#20242C] py-10 sm:grid-cols-12 sm:items-baseline sm:gap-8 sm:py-12"
            >
              <div className="flex items-center gap-4 sm:col-span-2">
                <span className="font-display text-xs font-medium tracking-[0.28em] text-[#FF263D]">
                  {feature.number}
                </span>
                <span className="h-px w-8 bg-[#20242C]" />
              </div>

              <h3 className="font-display text-2xl font-medium tracking-tight text-[#F5F5F7] sm:col-span-5 sm:text-3xl lg:text-4xl">
                {feature.title}
              </h3>

              <p className="text-sm leading-relaxed text-[#9298A3] sm:col-span-5 sm:text-base">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
