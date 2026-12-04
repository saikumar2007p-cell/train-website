import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUp } from 'lucide-react';
import { MEDIA } from '../data/media';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface VisionSectionProps {
  onExploreExperience: () => void;
}

export function VisionSection({ onExploreExperience }: VisionSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLImageElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    const bg = bgRef.current;
    if (!section || !bg) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bg,
        { scale: 1.07 },
        {
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );

      gsap.from('.vision-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 72%',
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="vision"
      ref={sectionRef}
      className="relative flex min-h-[82vh] items-end overflow-hidden border-t border-[#20242C] bg-[#07080A] py-20 sm:min-h-[90vh] sm:py-28 lg:py-32"
    >
      {/* Full-width K4 elevated railway bridge visual */}
      <img
        ref={bgRef}
        src={MEDIA.keyframes.k4Overlook}
        alt="NOCTIS electric train elevated on a railway bridge at night"
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Restrained dark atmospheric gradient for crisp editorial contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07080A] via-[#07080A]/65 to-[#07080A]/45"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-14">
        <div className="max-w-2xl">
          <p className="vision-reveal mb-4 text-[11px] font-medium uppercase tracking-[0.34em] text-[#E8F0FF]/80">
            Vision
          </p>
          <h2 className="vision-reveal font-display text-4xl font-semibold tracking-tight text-[#F5F5F7] sm:text-5xl lg:text-6xl">
            A new direction for railway mobility.
          </h2>
          <p className="vision-reveal mt-5 max-w-xl text-base leading-relaxed text-[#9298A3] sm:text-lg">
            NOCTIS brings together design, engineering and imagination in a vision for the next generation of rail travel.
          </p>

          <div className="vision-reveal mt-9">
            <button
              type="button"
              onClick={onExploreExperience}
              className="group inline-flex cursor-pointer items-center gap-3 border border-[#E8F0FF]/45 bg-[#07080A]/80 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#E8F0FF] backdrop-blur-sm transition-all duration-300 hover:border-[#E8F0FF] hover:bg-[#E8F0FF] hover:text-[#07080A]"
            >
              <span>Explore the Experience</span>
              <ArrowUp className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
