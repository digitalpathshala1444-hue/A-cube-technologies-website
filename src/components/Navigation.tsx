import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { NAV_ROUTES } from '../data/siteData';
import { A3Text, BrandLogo } from './BrandMark';

/**
 * Clean editorial top bar following the strict 3-zone contract:
 * Brand wordmark left · single-line nav links center · single primary CTA right.
 */
export function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const toTitleCase = (raw: string) =>
    raw
      .toLowerCase()
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#FFFFFF] border-b border-[#E6E2DA]'
          : 'bg-[#FFFFFF]/95 border-b border-[#E6E2DA]/70'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-5 sm:px-8 h-20">
        {/* Zone 1: Clean single-line brand lockup */}
        <Link
          to="/"
          aria-label="A³ Cube Technologies — Home"
          className="inline-flex items-center gap-2.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5061]/40 rounded-md whitespace-nowrap"
        >
          <BrandLogo size="sm" className="h-9 w-auto" />
          <span className="font-display text-base sm:text-lg font-medium tracking-tight text-[#1B201E] whitespace-nowrap">
            <A3Text /> Cube Technologies
          </span>
        </Link>

        {/* Zone 2: Minimal text navigation links with hover underline */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {NAV_ROUTES.map((item) => {
            const isActive =
              item.path === '/' ? pathname === '/' : pathname.startsWith(item.path);
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#1B201E]'
                    : 'text-[#545B56] hover:text-[#1B201E]'
                }`}
              >
                {toTitleCase(item.label)}
                {isActive && (
                  <motion.span
                    layoutId="editorial-nav-underline"
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#1B201E]"
                  />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Zone 3: Single refined primary action */}
        <div className="hidden lg:flex items-center shrink-0">
          <Link
            to="/contact"
            className="inline-flex items-center justify-center rounded-full bg-[#1B201E] px-5 py-2.5 text-xs font-medium text-[#FFFFFF] transition-opacity hover:opacity-88 whitespace-nowrap shrink-0"
          >
            Start a Project
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-full border border-[#E6E2DA] bg-[#FFFFFF] text-[#1B201E] hover:border-[#1B201E] transition-colors cursor-pointer"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile slide-down drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Mobile navigation"
            className="lg:hidden overflow-hidden border-t border-[#E6E2DA] bg-[#FFFFFF]"
          >
            <div className="mx-auto max-w-7xl px-5 py-5 flex flex-col gap-1">
              {NAV_ROUTES.map((item) => {
                const isActive =
                  item.path === '/' ? pathname === '/' : pathname.startsWith(item.path);
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#F7F6F3] text-[#1B201E]'
                        : 'text-[#545B56] hover:bg-[#F7F6F3] hover:text-[#1B201E]'
                    }`}
                  >
                    <span>{toTitleCase(item.label)}</span>
                  </NavLink>
                );
              })}
              <Link
                to="/contact"
                onClick={() => setMenuOpen(false)}
                className="mt-3 inline-flex items-center justify-center rounded-full bg-[#1B201E] px-5 py-3 text-xs font-semibold text-white"
              >
                Start a Project
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
