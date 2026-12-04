import { useEffect, useState } from 'react';
import { MEDIA } from '../data/media';

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0.08);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let completedMilestones = 0;
    const totalMilestones = 3;

    const advance = () => {
      if (cancelled) return;
      completedMilestones = Math.min(totalMilestones, completedMilestones + 1);
      setProgress(completedMilestones / totalMilestones);
    };

    const finish = () => {
      if (cancelled) return;
      setProgress(1);
      window.setTimeout(() => {
        if (cancelled) return;
        setExiting(true);
        window.setTimeout(() => {
          if (!cancelled) onComplete();
        }, 420);
      }, 180);
    };

    // Milestone 1: Initial hero keyframe (K1)
    const k1Promise = new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => {
        advance();
        resolve();
      };
      img.onerror = () => {
        advance();
        resolve();
      };
      img.src = MEDIA.keyframes.k1Wake;
    });

    // Milestone 2: Typography fonts ready
    const fontPromise = (
      document.fonts?.ready ?? Promise.resolve()
    ).then(() => {
      advance();
    });

    // Milestone 3: First hero clip metadata/initial buffer ready (or quick fallback on mobile/slow)
    const clipPromise = new Promise<void>((resolve) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.muted = true;
      const done = () => {
        video.removeEventListener('loadeddata', done);
        video.removeEventListener('loadedmetadata', done);
        video.removeEventListener('error', done);
        advance();
        resolve();
      };
      video.addEventListener('loadeddata', done, { once: true });
      video.addEventListener('loadedmetadata', done, { once: true });
      video.addEventListener('error', done, { once: true });
      video.src = MEDIA.videos.clip1;
      video.load();
    });

    // Safety cap: never block user access for slow network
    const safetyTimer = window.setTimeout(finish, 2400);

    Promise.all([k1Promise, fontPromise, clipPromise]).then(() => {
      window.clearTimeout(safetyTimer);
      finish();
    });

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
    };
  }, [onComplete]);

  return (
    <div
      aria-hidden={exiting}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#07080A] transition-opacity duration-500 ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex w-full max-w-xs flex-col items-center px-6">
        <span className="font-display text-lg font-medium tracking-[0.42em] text-[#F5F5F7] sm:text-xl">
          NOCTIS
        </span>

        <div className="mt-7 h-px w-full overflow-hidden bg-[#20242C]">
          <div
            className="relative h-full bg-[#E8F0FF] transition-[width] duration-300 ease-out"
            style={{ width: `${Math.round(progress * 100)}%` }}
          >
            <span className="absolute right-0 top-1/2 h-[3px] w-2 -translate-y-1/2 bg-[#FF263D]" />
          </div>
        </div>

        <p className="mt-4 text-[11px] uppercase tracking-[0.26em] text-[#9298A3]">
          Initializing sequence
        </p>
      </div>
    </div>
  );
}
