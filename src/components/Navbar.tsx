import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { NAV_ITEMS } from '../data/content';

interface NavbarProps {
  onNavigate: (target: string) => void;
}

export function Navbar({ onNavigate }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    onNavigate(href);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled || mobileOpen
          ? 'border-b border-[#20242C]/90 bg-[#07080A]/85 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-5 sm:h-20 sm:px-8 lg:px-12"
      >
        {/* Left: Brand wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('#experience')}
          className="font-display cursor-pointer text-sm font-semibold tracking-[0.38em] text-[#F5F5F7] transition-opacity hover:opacity-80 sm:text-base"
        >
          NOCTIS
        </button>

        {/* Centre: Section links */}
        <ul className="hidden items-center gap-9 md:flex">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <button
                type="button"
                onClick={() => handleLinkClick(item.href)}
                className="cursor-pointer text-xs font-medium uppercase tracking-[0.2em] text-[#9298A3] transition-colors duration-200 hover:text-[#F5F5F7]"
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>

        {/* Right: Explore CTA & Mobile Trigger */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleLinkClick('#design')}
            className="hidden cursor-pointer items-center gap-2 border border-[#20242C] bg-[#0C0F14]/80 px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#E8F0FF] transition-all duration-200 hover:border-[#E8F0FF]/50 hover:bg-[#0C0F14] md:inline-flex"
          >
            <span>Explore Train</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#9298A3]" />
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[#20242C] bg-[#0C0F14]/80 text-[#F5F5F7] transition-colors hover:border-[#9298A3] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Drawer */}
      <div
        className={`overflow-hidden border-t border-[#20242C] bg-[#07080A]/95 backdrop-blur-lg transition-all duration-300 md:hidden ${
          mobileOpen ? 'max-h-[400px] opacity-100' : 'max-h-0 border-t-0 opacity-0'
        }`}
      >
        <div className="flex flex-col gap-1 px-5 py-6">
          {NAV_ITEMS.map((item, idx) => (
            <button
              key={item.href}
              type="button"
              onClick={() => handleLinkClick(item.href)}
              className="flex cursor-pointer items-center justify-between border-b border-[#20242C]/60 py-3.5 text-left"
            >
              <span className="font-display text-lg font-medium tracking-tight text-[#F5F5F7]">
                {item.label}
              </span>
              <span className="text-[11px] tracking-[0.2em] text-[#9298A3]">
                0{idx + 1}
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleLinkClick('#design')}
            className="mt-4 flex cursor-pointer items-center justify-center gap-2 border border-[#E8F0FF]/30 bg-[#0C0F14] px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#E8F0FF]"
          >
            <span>Explore Train</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
