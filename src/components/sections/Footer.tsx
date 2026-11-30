import React from 'react';
import { ArrowUp } from 'lucide-react';
import type { Profile, SiteSettings } from '../../types/portfolio';
import { SocialIconLinks } from '../ui/SocialIconLinks';

interface FooterProps {
  profile: Profile;
  settings: SiteSettings;
  onBackToHome: () => void;
}

export const Footer: React.FC<FooterProps> = ({ profile, onBackToHome }) => {
  const fullName = profile.fullName?.trim() || 'Sanneboina Hari Krishna';
  const initials = fullName
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
    .slice(0, 3);

  return (
    <footer className="relative overflow-hidden border-t border-[#262626] bg-[#0B0B0B] py-14 sm:py-16">
      {/* Subtle oversized architectural initials watermark matching reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex select-none items-center justify-center overflow-hidden"
      >
        <span className="font-sans text-[9rem] font-black leading-none tracking-[0.14em] text-white/[0.03] sm:text-[13rem]">
          {initials}
        </span>
      </div>

      <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-center justify-center px-4 text-center sm:px-6 lg:px-10">
        <p className="font-sans text-sm font-normal tracking-tight text-[#A3A3A3] sm:text-base">
          Designed &amp; Built by{' '}
          <span className="font-semibold text-[#F4F0E8]">{fullName}</span>
        </p>

        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-[#5C5C5C] sm:text-xs">
          &copy; 2024 - {new Date().getFullYear()} &middot; ALL RIGHTS RESERVED &middot; BUILT IN
          FULL STACK
        </p>

        <SocialIconLinks
          profile={profile}
          className="mt-6 justify-center"
          iconClassName="h-[18px] w-[18px]"
        />

        <div className="mt-6">
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A7A7A] transition-colors hover:text-[#F4F0E8]"
          >
            <ArrowUp className="h-3 w-3" />
            <span>Back to Home</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
