import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Layers, Play, RotateCcw, X } from 'lucide-react';
import { ENGINEERING_HOTSPOTS, type EngineeringHotspot } from '../data/content';
import { MEDIA } from '../data/media';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface ExplodedEngineeringProps {
  onScrollToY?: (y: number, onComplete?: () => void) => void;
}

export function ExplodedEngineering({ onScrollToY }: ExplodedEngineeringProps) {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const reducedMotion = usePrefersReducedMotion();
  const useScrollPin = !isMobile && !reducedMotion;

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [shouldPreloadVideo, setShouldPreloadVideo] = useState(false);
  const [explodeProgress, setExplodeProgress] = useState(0);
  const [selectedHotspot, setSelectedHotspot] = useState<EngineeringHotspot | null>(null);
  const [mobileState, setMobileState] = useState<'assembled' | 'exploded' | 'playing'>('exploded');

  const targetTimeRef = useRef(0);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  // Lazy preload exploded engineering video only when approaching this section
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldPreloadVideo(true);
          videoRef.current?.load();
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Desktop pinned scroll sequence: E1 -> E2 -> Hold E2 with hotspots
  useEffect(() => {
    if (!useScrollPin) return;
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    let rafId = 0;
    let mounted = true;

    const syncVideoLoop = () => {
      if (!mounted) return;
      const video = videoRef.current;
      if (video && video.readyState >= 2 && !video.seeking) {
        const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 8;
        const desired = Math.max(0, Math.min(duration - 0.04, targetTimeRef.current));
        if (Math.abs(video.currentTime - desired) > 0.025) {
          video.currentTime = desired;
        }
      }
      rafId = window.requestAnimationFrame(syncVideoLoop);
    };

    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: '+=240%',
        pin: true,
        scrub: 0.35,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = Math.max(0, Math.min(1, self.progress));
          // 0.00..0.72 maps across the E1->E2 separation (0s..4.8s in flow_clip);
          // 0.72..1.00 holds the exploded E2 configuration steady while hotspots are interactive.
          const animRatio = Math.min(1, p / 0.72);
          targetTimeRef.current = animRatio * 4.8;

          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${Math.max(0.02, animRatio).toFixed(4)})`;
          }

          setExplodeProgress((prev) => {
            const quantized = Math.round(animRatio * 20) / 20;
            return prev === quantized ? prev : quantized;
          });

          if (animRatio < 0.85) {
            setSelectedHotspot((prev) => (prev ? null : prev));
          }
        },
      });
      scrollTriggerRef.current = st;
    }, section);

    rafId = window.requestAnimationFrame(syncVideoLoop);

    return () => {
      mounted = false;
      window.cancelAnimationFrame(rafId);
      scrollTriggerRef.current = null;
      ctx.revert();
    };
  }, [useScrollPin]);

  const showHotspots = useScrollPin
    ? explodeProgress >= 0.85
    : mobileState === 'exploded' || reducedMotion;

  const jumpToState = (mode: 'assembled' | 'exploded') => {
    if (useScrollPin && scrollTriggerRef.current) {
      const st = scrollTriggerRef.current;
      const targetScroll =
        mode === 'assembled'
          ? st.start + 4
          : st.start + (st.end - st.start) * 0.88;

      const finishSelection = () => {
        setSelectedHotspot(mode === 'exploded' ? ENGINEERING_HOTSPOTS[0] : null);
      };

      if (onScrollToY) {
        onScrollToY(targetScroll, finishSelection);
      } else {
        window.scrollTo({ top: targetScroll, behavior: 'smooth' });
        window.setTimeout(finishSelection, 500);
      }
      return;
    }

    setMobileState(mode);
    setSelectedHotspot(mode === 'exploded' ? ENGINEERING_HOTSPOTS[0] : null);
  };

  return (
    <section
      id="engineering"
      ref={sectionRef}
      className={`relative border-t border-[#20242C] bg-[#07080A] ${
        useScrollPin
          ? 'flex min-h-screen flex-col justify-center py-20 lg:py-24'
          : 'py-20 sm:py-28'
      }`}
    >
      <div className="mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-14">
        {/* Section Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.32em] text-[#9298A3]">
              Structural &amp; Traction Architecture
            </p>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#F5F5F7] sm:text-5xl">
              Precision in every component.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#9298A3] sm:text-base">
              Explore the engineering beneath the surface.
            </p>
          </div>

          {/* Direct State Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => jumpToState('assembled')}
              className={`inline-flex cursor-pointer items-center gap-2 border px-3.5 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                !showHotspots && mobileState !== 'playing'
                  ? 'border-[#E8F0FF]/45 bg-[#0C0F14] text-[#F5F5F7]'
                  : 'border-[#20242C] bg-[#07080A] text-[#9298A3] hover:text-[#F5F5F7]'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Assembled E1</span>
            </button>

            <button
              type="button"
              onClick={() => jumpToState('exploded')}
              className={`inline-flex cursor-pointer items-center gap-2 border px-3.5 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                showHotspots
                  ? 'border-[#E8F0FF]/45 bg-[#0C0F14] text-[#F5F5F7]'
                  : 'border-[#20242C] bg-[#07080A] text-[#9298A3] hover:text-[#F5F5F7]'
              }`}
            >
              <Layers className="h-3.5 w-3.5 text-[#FF263D]" />
              <span>Exploded E2</span>
            </button>

            {!useScrollPin && !reducedMotion && (
              <button
                type="button"
                onClick={() => {
                  setSelectedHotspot(null);
                  setMobileState((prev) => (prev === 'playing' ? 'exploded' : 'playing'));
                }}
                className="inline-flex cursor-pointer items-center gap-2 border border-[#20242C] bg-[#0C0F14] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#E8F0FF]"
              >
                <Play className="h-3.5 w-3.5 text-[#FF263D]" />
                <span>{mobileState === 'playing' ? 'Stop' : 'Play Sequence'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Fixed-Camera 16:9 Engineering Stage */}
        <div
          ref={stageRef}
          className="relative mt-8 aspect-video w-full overflow-hidden border border-[#20242C] bg-[#07080A] sm:mt-10"
        >
          {/* Base fallback keyframe (E1 or E2) */}
          <img
            src={
              showHotspots ? MEDIA.keyframes.e2Exploded : MEDIA.keyframes.e1Assembled
            }
            alt="NOCTIS electric train engineering view"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-contain"
          />

          {/* Native HTML5 Video for E1 -> E2 Exploded Sequence */}
          {useScrollPin ? (
            <video
              ref={videoRef}
              src={MEDIA.videos.exploded}
              poster={MEDIA.keyframes.e1Assembled}
              preload={shouldPreloadVideo ? 'auto' : 'metadata'}
              muted
              playsInline
              disablePictureInPicture
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-contain"
            />
          ) : (
            mobileState === 'playing' &&
            !reducedMotion && (
              <video
                src={MEDIA.videos.exploded}
                poster={MEDIA.keyframes.e1Assembled}
                autoPlay
                playsInline
                muted
                onEnded={() => setMobileState('exploded')}
                className="absolute inset-0 h-full w-full object-contain"
              />
            )
          )}

          {/* Interactive Hotspots — revealed strictly once E2 exploded geometry is held */}
          {showHotspots && (
            <div
              aria-label="Exploded train component hotspots"
              className="absolute inset-0 z-20"
            >
              {ENGINEERING_HOTSPOTS.map((hotspot) => {
                const isSelected = selectedHotspot?.id === hotspot.id;
                return (
                  <button
                    key={hotspot.id}
                    type="button"
                    aria-label={`Inspect ${hotspot.name}`}
                    aria-pressed={isSelected}
                    onClick={() =>
                      setSelectedHotspot((prev) =>
                        prev?.id === hotspot.id ? null : hotspot
                      )
                    }
                    style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
                    className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer p-2 focus:outline-none"
                  >
                    <span
                      className={`relative flex h-4 w-4 items-center justify-center rounded-full border transition-all duration-200 sm:h-5 sm:w-5 ${
                        isSelected
                          ? 'scale-110 border-[#FF263D] bg-[#FF263D]'
                          : 'border-[#E8F0FF]/80 bg-[#07080A]/85 group-hover:scale-110 group-hover:border-[#E8F0FF]'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isSelected ? 'bg-[#F5F5F7]' : 'bg-[#E8F0FF]'
                        }`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Subtle progress bar along stage bottom */}
          {useScrollPin && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[2px] bg-[#20242C]">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left bg-[#FF263D]"
                style={{ transform: 'scaleX(0.02)' }}
              />
            </div>
          )}
        </div>

        {/* Component Info Panel / Interactive Prompt */}
        <div className="mt-5 grid gap-4 border border-[#20242C] bg-[#0C0F14] p-5 sm:grid-cols-12 sm:items-center sm:p-6">
          {selectedHotspot ? (
            <>
              <div className="sm:col-span-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#FF263D]">
                  {selectedHotspot.category}
                </p>
                <h3 className="font-display mt-1 text-xl font-medium text-[#F5F5F7]">
                  {selectedHotspot.name}
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-[#9298A3] sm:col-span-7">
                {selectedHotspot.purpose}
              </p>
              <div className="flex justify-end sm:col-span-1">
                <button
                  type="button"
                  aria-label="Close component details"
                  onClick={() => setSelectedHotspot(null)}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[#20242C] text-[#9298A3] transition-colors hover:border-[#9298A3] hover:text-[#F5F5F7]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col justify-between gap-3 sm:col-span-12 sm:flex-row sm:items-center">
              <p className="text-sm text-[#9298A3]">
                {showHotspots
                  ? 'Select any illuminated marker on the exploded train assembly to inspect its engineering role.'
                  : 'Scroll to separate the assembled carbody, glazing, seating, suspension, bogies, traction motors, and braking systems.'}
              </p>
              <span className="shrink-0 text-[11px] uppercase tracking-[0.2em] text-[#9298A3]/80">
                Conceptual Visualization — Non-Production Reference
              </span>
            </div>
          )}
        </div>

        {/* Compact Component Index Pills (accessible keyboard/touch selector when hotspots are visible) */}
        {showHotspots && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {ENGINEERING_HOTSPOTS.map((hotspot) => {
              const active = selectedHotspot?.id === hotspot.id;
              return (
                <button
                  key={hotspot.id}
                  type="button"
                  onClick={() =>
                    setSelectedHotspot((prev) =>
                      prev?.id === hotspot.id ? null : hotspot
                    )
                  }
                  className={`cursor-pointer border px-2.5 py-1.5 text-[11px] tracking-[0.06em] transition-colors ${
                    active
                      ? 'border-[#FF263D] bg-[#FF263D]/15 text-[#F5F5F7]'
                      : 'border-[#20242C] bg-[#07080A] text-[#9298A3] hover:border-[#363C49] hover:text-[#F5F5F7]'
                  }`}
                >
                  {hotspot.name}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
