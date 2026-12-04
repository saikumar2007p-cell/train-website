import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown, Play } from 'lucide-react';
import { HERO_STAGES } from '../data/content';
import { MEDIA } from '../data/media';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface CinematicHeroProps {
  onScrollToDesign: () => void;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function computeStageOpacity(p: number, idx: number): number {
  if (idx === 0) {
    if (p <= 0.14) return 1;
    if (p >= 0.21) return 0;
    return 1 - (p - 0.14) / 0.07;
  }
  if (idx === 1) {
    if (p < 0.24 || p > 0.47) return 0;
    if (p < 0.30) return (p - 0.24) / 0.06;
    if (p > 0.41) return 1 - (p - 0.41) / 0.06;
    return 1;
  }
  if (idx === 2) {
    if (p < 0.50 || p > 0.73) return 0;
    if (p < 0.56) return (p - 0.50) / 0.06;
    if (p > 0.67) return 1 - (p - 0.67) / 0.06;
    return 1;
  }
  // Stage 4: The Overlook — fades in and holds cleanly
  if (p < 0.76) return 0;
  if (p < 0.83) return (p - 0.76) / 0.07;
  return 1;
}

const MOBILE_KEYFRAMES = [
  MEDIA.keyframes.k1Wake,
  MEDIA.keyframes.k2Departure,
  MEDIA.keyframes.k3Corridor,
  MEDIA.keyframes.k4Overlook,
];

export function CinematicHero({ onScrollToDesign }: CinematicHeroProps) {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const reducedMotion = usePrefersReducedMotion();
  const useStaticMobileMode = isMobile || reducedMotion;

  const sectionRef = useRef<HTMLElement>(null);
  const clip1Ref = useRef<HTMLVideoElement>(null);
  const clip2Ref = useRef<HTMLVideoElement>(null);
  const clip3Ref = useRef<HTMLVideoElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const fallbackRefs = useRef<(HTMLImageElement | null)[]>([]);

  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [mobilePlayingClip, setMobilePlayingClip] = useState<number | null>(null);
  const [videoLoadState, setVideoLoadState] = useState({
    clip1: true,
    clip2: false,
    clip3: false,
  });

  // Target scrub state stored outside React state for 60fps zero-re-render scrolling
  const targetStateRef = useRef({
    progress: 0,
    clip1Time: 0,
    clip2Time: 0,
    clip3Time: 0,
    clip1Opacity: 1,
    clip2Opacity: 0,
    clip3Opacity: 0,
  });

  // Desktop & Tablet: Pinned ScrollTrigger + rAF seek loop
  useEffect(() => {
    if (useStaticMobileMode) return;
    const section = sectionRef.current;
    if (!section) return;

    let rafId = 0;
    let isMounted = true;
    let clip2Preloaded = false;
    let clip3Preloaded = false;

    const applyVisualFrame = () => {
      if (!isMounted) return;
      const state = targetStateRef.current;
      const p = state.progress;

      // Progressive preloading without saturating initial bandwidth
      if (!clip2Preloaded && p > 0.04) {
        clip2Preloaded = true;
        setVideoLoadState((prev) => ({ ...prev, clip2: true }));
        clip2Ref.current?.load();
      }
      if (!clip3Preloaded && p > 0.34) {
        clip3Preloaded = true;
        setVideoLoadState((prev) => ({ ...prev, clip3: true }));
        clip3Ref.current?.load();
      }

      // Sync video opacity & seek safely when not already seeking
      const syncVideo = (
        video: HTMLVideoElement | null,
        opacity: number,
        targetTime: number
      ) => {
        if (!video) return;
        video.style.opacity = opacity.toFixed(3);
        if (opacity <= 0.005) return;
        const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 8;
        const clampedTime = Math.max(0, Math.min(duration - 0.04, targetTime));
        if (video.readyState >= 2 && !video.seeking) {
          if (Math.abs(video.currentTime - clampedTime) > 0.025) {
            video.currentTime = clampedTime;
          }
        }
      };

      syncVideo(clip1Ref.current, state.clip1Opacity, state.clip1Time);
      syncVideo(clip2Ref.current, state.clip2Opacity, state.clip2Time);
      syncVideo(clip3Ref.current, state.clip3Opacity, state.clip3Time);

      // Update keyframe fallback opacities underneath videos
      const k1Op = state.clip1Opacity;
      const k2Op = p < 0.48 ? state.clip2Opacity : 0;
      const k3Op = p >= 0.48 && p < 0.74 ? Math.max(state.clip2Opacity, state.clip3Opacity) : 0;
      const k4Op = p >= 0.74 ? state.clip3Opacity : 0;
      const kOps = [k1Op, k2Op, k3Op, k4Op];
      fallbackRefs.current.forEach((img, idx) => {
        if (img) img.style.opacity = String(kOps[idx] ?? 0);
      });

      // Sync stage typography opacity & subtle vertical drift
      HERO_STAGES.forEach((_, idx) => {
        const el = stageRefs.current[idx];
        if (!el) return;
        const op = computeStageOpacity(p, idx);
        el.style.opacity = op.toFixed(3);
        el.style.transform = `translate3d(0, ${((1 - op) * 14).toFixed(1)}px, 0)`;
        el.style.pointerEvents = op > 0.4 ? 'auto' : 'none';
      });

      // Scroll hint fades away cleanly as train begins moving
      if (scrollHintRef.current) {
        const hintOp = p < 0.08 ? 1 - p / 0.08 : 0;
        scrollHintRef.current.style.opacity = hintOp.toFixed(3);
      }

      // Thin progress bar
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.02, p).toFixed(4)})`;
      }

      rafId = window.requestAnimationFrame(applyVisualFrame);
    };

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: '+=380%',
        pin: true,
        scrub: 0.35,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = clamp01(self.progress);

          // Stage index indicator update (only on boundary cross)
          let nextStage = 0;
          if (p >= 0.74) nextStage = 3;
          else if (p >= 0.48) nextStage = 2;
          else if (p >= 0.22) nextStage = 1;
          setActiveStageIdx((prev) => (prev === nextStage ? prev : nextStage));

          // Clip 1: 0.00 -> 0.23 (plays frames 001..025 = 0..1.00s for straight-rail departure)
          // Cross-dissolves seamlessly into Clip 2 (K2) between 0.17 and 0.23
          const clip1Fade = p <= 0.17 ? 1 : p >= 0.23 ? 0 : 1 - (p - 0.17) / 0.06;
          const clip1Time = clamp01(p / 0.23) * 1.0;

          // Clip 2: 0.17 -> 0.64 (K2 -> K3 corridor)
          const clip2In = p <= 0.17 ? 0 : p >= 0.23 ? 1 : (p - 0.17) / 0.06;
          const clip2Out = p <= 0.60 ? 1 : p >= 0.64 ? 0 : 1 - (p - 0.60) / 0.04;
          const clip2Opacity = Math.min(clip2In, clip2Out);
          const clip2Time = clamp01((p - 0.17) / (0.62 - 0.17)) * 7.96;

          // Clip 3: 0.60 -> 1.00 (pixel-matched handoff at K3 -> emerges to K4 -> holds K4 0.88..1.00)
          const clip3In = p <= 0.60 ? 0 : p >= 0.64 ? 1 : (p - 0.60) / 0.04;
          const clip3Time = clamp01((p - 0.60) / (0.88 - 0.60)) * 7.96;

          targetStateRef.current = {
            progress: p,
            clip1Time,
            clip2Time,
            clip3Time,
            clip1Opacity: clip1Fade,
            clip2Opacity,
            clip3Opacity: clip3In,
          };
        },
      });
    }, section);

    rafId = window.requestAnimationFrame(applyVisualFrame);

    return () => {
      isMounted = false;
      window.cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [useStaticMobileMode]);

  // Mobile / Reduced-motion view: accessible, zero scroll-trap, full train visibility
  if (useStaticMobileMode) {
    const activeStage = HERO_STAGES[activeStageIdx] ?? HERO_STAGES[0];
    const activePoster = MOBILE_KEYFRAMES[activeStageIdx] ?? MEDIA.keyframes.k1Wake;
    const activeVideo =
      activeStageIdx === 0
        ? MEDIA.videos.clip1
        : activeStageIdx === 1
          ? MEDIA.videos.clip2
          : MEDIA.videos.clip3;

    return (
      <section
        id="experience"
        className="relative flex min-h-screen flex-col justify-between bg-[#07080A] pt-20 pb-12"
      >
        <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-5 py-8">
          <div className="mb-6 flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#9298A3]">
              {activeStage.index} / 04 — {activeStage.label}
            </span>
            {!reducedMotion && (
              <button
                type="button"
                onClick={() =>
                  setMobilePlayingClip((prev) =>
                    prev === activeStageIdx ? null : activeStageIdx
                  )
                }
                className="inline-flex cursor-pointer items-center gap-1.5 border border-[#20242C] bg-[#0C0F14] px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] text-[#E8F0FF]"
              >
                <Play className="h-3 w-3 text-[#FF263D]" />
                <span>{mobilePlayingClip === activeStageIdx ? 'Keyframe' : 'Play Clip'}</span>
              </button>
            )}
          </div>

          <div className="relative aspect-video w-full overflow-hidden border border-[#20242C] bg-[#0C0F14]">
            {mobilePlayingClip === activeStageIdx && !reducedMotion ? (
              <video
                key={activeVideo}
                src={activeVideo}
                poster={activePoster}
                autoPlay
                loop
                muted
                playsInline
                className="h-full w-full object-contain"
              />
            ) : (
              <img
                src={activePoster}
                alt={`NOCTIS train — ${activeStage.label}`}
                className="h-full w-full object-contain"
              />
            )}
          </div>

          {/* Stage Selector Pills */}
          <div className="mt-5 grid grid-cols-4 gap-2">
            {HERO_STAGES.map((stage, idx) => {
              const isSelected = idx === activeStageIdx;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => {
                    setActiveStageIdx(idx);
                    setMobilePlayingClip(null);
                  }}
                  className={`cursor-pointer border px-2 py-2.5 text-left transition-colors ${
                    isSelected
                      ? 'border-[#E8F0FF]/50 bg-[#0C0F14] text-[#F5F5F7]'
                      : 'border-[#20242C] bg-[#07080A] text-[#9298A3]'
                  }`}
                >
                  <div className="text-[10px] tracking-[0.2em] text-[#FF263D]">
                    {stage.index}
                  </div>
                  <div className="mt-0.5 truncate text-xs font-medium">
                    {stage.label.replace('The ', '')}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Copy for selected stage */}
          <div className="mt-8">
            {activeStage.eyebrow && (
              <p className="mb-3 text-xs font-medium uppercase tracking-[0.34em] text-[#9298A3]">
                {activeStage.eyebrow}
              </p>
            )}
            <h1 className="font-display text-4xl font-semibold tracking-tight text-[#F5F5F7] sm:text-5xl">
              {activeStage.headline}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#9298A3]">
              {activeStage.supporting}
            </p>
          </div>
        </div>

        <div className="flex justify-center px-5">
          <button
            type="button"
            onClick={onScrollToDesign}
            className="inline-flex cursor-pointer flex-col items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-[#9298A3] hover:text-[#F5F5F7]"
          >
            <span>Continue</span>
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      id="experience"
      ref={sectionRef}
      aria-label="NOCTIS Cinematic Railway Experience"
      className="relative h-screen min-h-[640px] w-full overflow-hidden bg-[#07080A]"
    >
      {/* Keyframe fallback stack underneath videos to prevent any black flash */}
      <div className="pointer-events-none absolute inset-0">
        {MOBILE_KEYFRAMES.map((src, idx) => (
          <img
            key={src}
            ref={(el) => {
              fallbackRefs.current[idx] = el;
            }}
            src={src}
            alt=""
            aria-hidden="true"
            loading={idx === 0 ? 'eager' : 'lazy'}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ opacity: idx === 0 ? 1 : 0 }}
          />
        ))}
      </div>

      {/* Native HTML5 Video Sequence Stack */}
      <div className="pointer-events-none absolute inset-0">
        <video
          ref={clip1Ref}
          src={MEDIA.videos.clip1}
          poster={MEDIA.keyframes.k1Wake}
          preload={videoLoadState.clip1 ? 'auto' : 'metadata'}
          muted
          playsInline
          disablePictureInPicture
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ opacity: 1 }}
        />
        <video
          ref={clip2Ref}
          src={MEDIA.videos.clip2}
          poster={MEDIA.keyframes.k2Departure}
          preload={videoLoadState.clip2 ? 'auto' : 'metadata'}
          muted
          playsInline
          disablePictureInPicture
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ opacity: 0 }}
        />
        <video
          ref={clip3Ref}
          src={MEDIA.videos.clip3}
          poster={MEDIA.keyframes.k3Corridor}
          preload={videoLoadState.clip3 ? 'auto' : 'metadata'}
          muted
          playsInline
          disablePictureInPicture
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ opacity: 0 }}
        />
      </div>

      {/* Subtle cinematic edge contrast scrim for typography legibility */}
      <div className="cinematic-edge-fade pointer-events-none absolute inset-0" />
      <div className="cinematic-vignette pointer-events-none absolute inset-0" />

      {/* Synchronized Stage Typography Overlays */}
      <div className="relative z-10 mx-auto flex h-full max-w-[1400px] flex-col justify-between px-6 pt-24 pb-10 sm:px-10 sm:pt-28 sm:pb-12 lg:px-14">
        {/* Top stage telemetry indicator */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF263D]" />
            <span className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#E8F0FF]/80">
              {HERO_STAGES[activeStageIdx].index} / 04 — {HERO_STAGES[activeStageIdx].label}
            </span>
          </div>
          <span className="hidden text-[11px] uppercase tracking-[0.24em] text-[#9298A3] sm:inline">
            Scroll-Driven Sequence
          </span>
        </div>

        {/* Lower stage headlines (absolute stacked in bottom-left safe zone) */}
        <div className="relative min-h-[210px] sm:min-h-[240px]">
          {HERO_STAGES.map((stage, idx) => (
            <div
              key={stage.id}
              ref={(el) => {
                stageRefs.current[idx] = el;
              }}
              className="absolute bottom-4 left-0 max-w-2xl"
              style={{
                opacity: idx === 0 ? 1 : 0,
                transform: idx === 0 ? 'translate3d(0, 0, 0)' : 'translate3d(0, 14px, 0)',
                pointerEvents: idx === 0 ? 'auto' : 'none',
              }}
            >
              {stage.eyebrow && (
                <p className="mb-3 text-xs font-medium uppercase tracking-[0.38em] text-[#E8F0FF]/80">
                  {stage.eyebrow}
                </p>
              )}
              {idx === 0 ? (
                <h1 className="font-display text-4xl font-semibold tracking-tight text-[#F5F5F7] sm:text-6xl lg:text-7xl">
                  {stage.headline}
                </h1>
              ) : (
                <h2 className="font-display text-4xl font-semibold tracking-tight text-[#F5F5F7] sm:text-6xl lg:text-7xl">
                  {stage.headline}
                </h2>
              )}
              <p className="mt-4 max-w-lg text-base leading-relaxed text-[#9298A3] sm:text-lg">
                {stage.supporting}
              </p>
            </div>
          ))}

          {/* Stage 1 Scroll Indicator */}
          <div
            ref={scrollHintRef}
            className="absolute right-0 bottom-4 flex flex-col items-center gap-2.5"
          >
            <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#9298A3]">
              Scroll
            </span>
            <div className="h-10 w-px overflow-hidden bg-[#20242C]">
              <div className="animate-scroll-line h-full w-full bg-[#E8F0FF]" />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom hairline sequence progress */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[2px] bg-[#20242C]/70">
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-[#E8F0FF]"
          style={{ transform: 'scaleX(0.02)' }}
        />
      </div>
    </section>
  );
}
