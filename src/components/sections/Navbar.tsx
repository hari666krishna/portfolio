import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import type { Profile, SiteSettings } from '../../types/portfolio';

interface NavbarProps {
  profile: Profile;
  settings: SiteSettings;
  onNavigateHome: (sectionId?: string) => void;
  onOpenResume: () => void;
  activePath: string;
}

interface NavItem {
  id: string;
  label: string;
  sectionId?: string;
  href?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  profile,
  onNavigateHome,
  onOpenResume,
  activePath,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('top');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const navItems: NavItem[] = [
    { id: 'top', label: 'Home', sectionId: 'top' },
    { id: 'about', label: 'About', sectionId: 'about' },
    { id: 'skills', label: 'Skills', sectionId: 'skills' },
    { id: 'projects', label: 'Projects', sectionId: 'projects' },
    { id: 'certs', label: 'Certs', sectionId: 'certifications' },
    { id: 'achievements', label: 'Achievements', sectionId: 'achievements' },
    { id: 'work', label: 'Work', sectionId: 'experience' },
    { id: 'education', label: 'Education', sectionId: 'education' },
    { id: 'leetcode', label: 'LeetCode', sectionId: 'leetcode' },
    { id: 'github', label: 'GitHub', sectionId: 'github' },
    { id: 'contact', label: 'Contact', sectionId: 'contact' },
  ];

  useEffect(() => {
    const sectionTrackOrder = [
      { navId: 'top', elementId: 'top' },
      { navId: 'about', elementId: 'about' },
      { navId: 'skills', elementId: 'skills' },
      { navId: 'projects', elementId: 'projects' },
      { navId: 'certs', elementId: 'certifications' },
      { navId: 'achievements', elementId: 'achievements' },
      { navId: 'work', elementId: 'experience' },
      { navId: 'education', elementId: 'education' },
      { navId: 'leetcode', elementId: 'leetcode' },
      { navId: 'github', elementId: 'github' },
      { navId: 'contact', elementId: 'contact' },
    ];

    const onScroll = () => {
      setScrolled(window.scrollY > 24);

      if (window.scrollY < 140) {
        setActiveSection('top');
        return;
      }

      const scrollMarker = window.scrollY + 140;
      let current = 'top';
      for (const entry of sectionTrackOrder) {
        const el = document.getElementById(entry.elementId);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (scrollMarker >= top) {
          current = entry.navId;
        }
      }
      setActiveSection(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [activePath]);

  const handleLinkClick = (item: NavItem) => {
    setMobileOpen(false);
    if (item.sectionId) {
      setActiveSection(item.id);
      onNavigateHome(item.sectionId);
    }
  };

  const fullName = profile.fullName?.trim() || 'Sanneboina Hari Krishna';
  const nameParts = fullName.split(/\s+/).filter(Boolean);
  const primaryName = nameParts[0] || fullName;
  const secondaryName = nameParts.slice(1).join(' ');

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'border-b border-white/12 bg-gradient-to-b from-white/[0.07] via-[#121212]/55 to-[#101010]/65 backdrop-blur-xl backdrop-saturate-150 shadow-[0_10px_34px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.1)]'
          : 'border-b border-transparent bg-[#101010]/40 backdrop-blur-sm'
      }`}
    >
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left Brand Name styled in Midnight Editorial serif theme */}
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            setActiveSection('top');
            onNavigateHome('top');
          }}
          className="inline-flex shrink-0 items-baseline gap-1.5 whitespace-nowrap text-left transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
        >
          <span className="font-serif text-lg font-medium tracking-tight text-[#F4F0E8] sm:text-xl">
            {primaryName}
          </span>
          {secondaryName && (
            <span className="font-serif text-lg font-normal not-italic tracking-tight text-[var(--color-accent)] sm:text-xl">
              {secondaryName}
            </span>
          )}
        </button>

        {/* Editorial serif navigation links with pronounced harmonic wave curve */}
        <nav
          aria-label="Primary navigation"
          onMouseLeave={() => setHoveredIndex(null)}
          className="hidden lg:flex items-center gap-3 xl:gap-5 font-serif"
        >
          {navItems.map((item, idx) => {
            const isActive = activeSection === item.id;
            const distance = hoveredIndex === null ? null : Math.abs(idx - hoveredIndex);

            // Pronounced curved bell-wave displacement across neighboring links
            const waveY =
              distance === 0
                ? -9
                : distance === 1
                ? -5.5
                : distance === 2
                ? -2.2
                : distance === 3
                ? -0.6
                : 0;
            const waveScale =
              distance === 0 ? 1.1 : distance === 1 ? 1.05 : distance === 2 ? 1.02 : 1;

            const colorClass =
              distance === 0 || isActive
                ? 'font-medium text-[#F4F0E8]'
                : distance === 1
                ? 'font-normal text-[#D8D3C8]'
                : distance === 2
                ? 'font-normal text-[#B4AFA6]'
                : 'font-normal text-[#96928A] hover:text-[#F4F0E8]';

            const baseClasses = `group relative py-1.5 font-serif text-[14px] xl:text-[15.5px] tracking-[0.025em] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--color-accent)] ${colorClass}`;

            const underline = isActive ? (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[1px] bg-[#F4F0E8]/70"
              />
            ) : null;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: waveY, scale: waveScale }}
                transition={{
                  opacity: { duration: 0.42, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] },
                  y: { type: 'spring', stiffness: 280, damping: 18, mass: 0.55 },
                  scale: { type: 'spring', stiffness: 280, damping: 18, mass: 0.55 },
                }}
                onMouseEnter={() => setHoveredIndex(idx)}
                className="shrink-0"
              >
                {item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={baseClasses}
                  >
                    <span>{item.label}</span>
                    {underline}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleLinkClick(item)}
                    className={baseClasses}
                  >
                    <span>{item.label}</span>
                    {underline}
                  </button>
                )}
              </motion.div>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="flex h-11 w-11 items-center justify-center border border-[#343434] text-[#F4F0E8] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile / Tablet Navigation Drawer */}
      {mobileOpen && (
        <div className="max-h-[85vh] overflow-y-auto border-t border-[#343434] bg-[#101010] px-6 py-5 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;

              if (item.href) {
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileOpen(false)}
                    className="flex h-12 items-center justify-between border-b border-[#1E1E1E] font-mono text-sm text-[#A3A3A3] transition-colors hover:text-[#F4F0E8]"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                  </a>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item)}
                  className={`flex h-12 items-center justify-between border-b border-[#1E1E1E] text-left font-mono text-sm transition-colors ${
                    isActive
                      ? 'font-medium text-[#F4F0E8]'
                      : 'text-[#A3A3A3] hover:text-[#F4F0E8]'
                  }`}
                >
                  <span
                    className={
                      isActive ? 'border-b border-[#F4F0E8] pb-0.5' : ''
                    }
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenResume();
              }}
              className="mt-5 h-12 w-full border border-[var(--color-accent)] text-center text-sm font-medium text-[#F4F0E8] transition-colors hover:bg-[var(--color-accent)] hover:text-[#101010]"
            >
              Preview &amp; Download Resume
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
