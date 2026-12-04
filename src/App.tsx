import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { CinematicHero } from './components/CinematicHero';
import { DesignShowcase } from './components/DesignShowcase';
import { EngineeringFeatures } from './components/EngineeringFeatures';
import { ExplodedEngineering } from './components/ExplodedEngineering';
import { Footer } from './components/Footer';
import { LoadingScreen } from './components/LoadingScreen';
import { Navbar } from './components/Navbar';
import { VisionSection } from './components/VisionSection';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [loaded, setLoaded] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Refresh ScrollTrigger once layout & fonts stabilize
    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 300);

    return () => {
      window.clearTimeout(refreshId);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const handleNavigate = useCallback(
    (target: string) => {
      if (target === '#experience') {
        if (lenisRef.current && !reducedMotion) {
          lenisRef.current.scrollTo(0, { duration: 1.4 });
        } else {
          window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        }
        return;
      }

      const element = document.querySelector(target);
      if (!element) return;

      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(element as HTMLElement, { duration: 1.3 });
      } else {
        element.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
    [reducedMotion]
  );

  const scrollToY = useCallback(
    (y: number, onComplete?: () => void) => {
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(y, {
          duration: 1.0,
          onComplete: () => onComplete?.(),
        });
      } else {
        window.scrollTo({ top: y, behavior: reducedMotion ? 'auto' : 'smooth' });
        if (onComplete) {
          window.setTimeout(onComplete, reducedMotion ? 0 : 450);
        }
      }
    },
    [reducedMotion]
  );

  return (
    <div className="min-h-screen bg-[#07080A] text-[#F5F5F7]">
      {!loaded && <LoadingScreen onComplete={() => setLoaded(true)} />}

      <Navbar onNavigate={handleNavigate} />

      <main>
        <CinematicHero onScrollToDesign={() => handleNavigate('#design')} />
        <DesignShowcase />
        <ExplodedEngineering onScrollToY={scrollToY} />
        <EngineeringFeatures />
        <VisionSection onExploreExperience={() => handleNavigate('#experience')} />
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}

export default App;
