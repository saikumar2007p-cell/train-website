import { ArrowUp } from 'lucide-react';
import { NAV_ITEMS } from '../data/content';

interface FooterProps {
  onNavigate: (target: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#20242C] bg-[#07080A] py-14 sm:py-16">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-14">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          <div className="max-w-md">
            <span className="font-display text-base font-semibold tracking-[0.38em] text-[#F5F5F7]">
              NOCTIS
            </span>
            <p className="mt-4 text-sm leading-relaxed text-[#9298A3]">
              An independent conceptual exploration of next-generation railway design.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => onNavigate(item.href)}
                className="cursor-pointer text-xs font-medium uppercase tracking-[0.2em] text-[#9298A3] transition-colors hover:text-[#F5F5F7]"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => onNavigate('#experience')}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium uppercase tracking-[0.2em] text-[#E8F0FF] transition-opacity hover:opacity-80"
            >
              <span>Back to Top</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-[#20242C] pt-8 text-xs text-[#9298A3]/80 sm:flex-row sm:items-center">
          <p>
            Concept visualization. Not an official railway manufacturer or commercial train specification.
          </p>
          <p className="uppercase tracking-[0.22em]">NOCTIS — Rail Concept</p>
        </div>
      </div>
    </footer>
  );
}
