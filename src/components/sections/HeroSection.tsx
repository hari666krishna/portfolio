import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUpRight, FileText } from 'lucide-react';
import type { Profile, SiteSettings } from '../../types/portfolio';
import { EditorialImage } from '../ui/EditorialImage';
import { MagneticButton } from '../ui/MagneticButton';
import { SocialIconLinks } from '../ui/SocialIconLinks';

interface HeroSectionProps {
  profile: Profile;
  settings: SiteSettings;
  onExploreProjects: () => void;
  onContact: () => void;
  projectCount: number;
  experienceYears: string;
  skillCount: number;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  profile,
  settings,
  onExploreProjects,
  onContact,
  projectCount,
  experienceYears,
  skillCount,
}) => {
  const rotatingRoles = [
    'AI & ML Engineer',
    'Full Stack Developer',
    'Data Structures and Algorithms',
  ];
  const [roleIndex, setRoleIndex] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentRole = rotatingRoles[roleIndex];
    let delay = isDeleting ? 42 : 78;

    if (!isDeleting && typedText === currentRole) {
      delay = 1400;
    } else if (isDeleting && typedText === '') {
      delay = 280;
    }

    const timer = window.setTimeout(() => {
      if (!isDeleting && typedText === currentRole) {
        setIsDeleting(true);
      } else if (isDeleting && typedText === '') {
        setIsDeleting(false);
        setRoleIndex((prev) => (prev + 1) % rotatingRoles.length);
      } else if (isDeleting) {
        setTypedText(currentRole.slice(0, typedText.length - 1));
      } else {
        setTypedText(currentRole.slice(0, typedText.length + 1));
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [typedText, isDeleting, roleIndex]);

  const hasAvatar = Boolean(profile.avatarUrl?.trim());
  const resumeDownloadUrl = profile.resumeMediaId
    ? `/api/public/resume?download=1&v=${profile.resumeMediaId}`
    : '/assets/resume.pdf';
  const resumeFilename =
    profile.resumeFilename || 'Sanneboina_Hari_Krishna_Resume.pdf';

  return (
    <section
      id="top"
      className="relative border-b border-[#343434] pt-24 pb-12 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div
          className={
            hasAvatar
              ? 'grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16'
              : 'max-w-5xl'
          }
        >
          {/* Main Editorial Typography Column */}
          <div className={`flex flex-col justify-between ${hasAvatar ? 'lg:col-span-7' : ''}`}>
            <div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className={`font-serif font-normal leading-[1.08] tracking-tight text-[#F4F0E8] ${
                  hasAvatar
                    ? 'text-3xl sm:text-5xl lg:text-[3.85rem]'
                    : 'text-3xl sm:text-5xl lg:text-[4.35rem]'
                }`}
                style={{ textWrap: 'balance' }}
              >
                {profile.fullName}
                <span
                  className="mt-3.5 block min-h-[1.35em] font-serif text-xl font-normal not-italic leading-snug tracking-tight text-[var(--color-accent)] sm:text-2xl lg:text-[2rem]"
                  aria-live="polite"
                >
                  <span className="font-serif not-italic">{typedText}</span>
                  <span
                    aria-hidden="true"
                    className="ml-1 inline-block h-[0.9em] w-[1.5px] animate-pulse bg-[var(--color-accent)] align-[-0.1em]"
                  />
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="mt-8 max-w-2xl text-base leading-[1.75] text-[#A3A3A3] sm:text-lg"
              >
                {profile.tagline}
              </motion.p>

              {/* Action Row */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="mt-8 sm:mt-10 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
              >
                <MagneticButton className="w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={onExploreProjects}
                    className="inline-flex h-12 w-full items-center justify-center gap-2.5 bg-[var(--color-accent)] px-6 text-sm font-medium text-[#101010] transition-opacity duration-200 hover:opacity-90 whitespace-nowrap sm:w-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                  >
                    <span>Explore Projects</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </MagneticButton>

                <MagneticButton className="w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={onContact}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 border border-[#343434] bg-[#191919] px-6 text-sm font-medium text-[#F4F0E8] transition-colors duration-200 hover:border-[#F4F0E8] whitespace-nowrap sm:w-auto focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
                  >
                    <span>Start a Conversation</span>
                  </button>
                </MagneticButton>

                <a
                  href={resumeDownloadUrl}
                  download={resumeFilename}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 px-3 text-sm text-[#A3A3A3] transition-colors hover:text-[var(--color-accent)] whitespace-nowrap sm:w-auto"
                >
                  <FileText className="h-4 w-4" />
                  <span>Download Resume</span>
                </a>
              </motion.div>

              {/* Direct Social Logos Row */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="mt-7"
              >
                <SocialIconLinks profile={profile} iconClassName="h-[18px] w-[18px]" />
              </motion.div>
            </div>

            {/* Quiet Scroll Cue */}
            <div className="mt-12 hidden items-center gap-3 pt-4 text-xs text-[#A3A3A3] lg:flex">
              <button
                type="button"
                onClick={onExploreProjects}
                className="inline-flex items-center gap-2 font-mono text-xs text-[#A3A3A3] transition-colors hover:text-[#F4F0E8]"
              >
                <ArrowDown className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                <span>Scroll to selected archive</span>
              </button>
            </div>
          </div>

          {/* Optional Portrait Frame (only rendered when an avatar URL is configured) */}
          {hasAvatar && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <div className="relative h-full min-h-[380px] overflow-hidden border border-[#343434] bg-[#191919]">
                <EditorialImage
                  src={profile.avatarUrl}
                  alt={`Portrait of ${profile.fullName}`}
                  fallbackTitle={profile.fullName}
                  aspectClass="aspect-[3/4] lg:h-full"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </motion.div>
          )}
        </div>

        {/* Full-Width Editorial Proof Strip below hero */}
        <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-[#343434] pt-8 sm:mt-16 sm:grid-cols-4">
          <div>
            <p className="font-mono text-xs text-[#A3A3A3]">Published Works</p>
            <p className="mt-2 font-serif text-2xl text-[#F4F0E8] tabular-nums sm:text-3xl">
              {String(projectCount).padStart(2, '0')}
            </p>
          </div>
          <div>
            <p className="font-mono text-xs text-[#A3A3A3]">Academic Standing</p>
            <p className="mt-2 font-serif text-2xl text-[#F4F0E8] tabular-nums sm:text-3xl">
              {experienceYears}
            </p>
          </div>
          <div>
            <p className="font-mono text-xs text-[#A3A3A3]">Technical Skills</p>
            <p className="mt-2 font-serif text-2xl text-[#F4F0E8] tabular-nums sm:text-3xl">
              {String(skillCount).padStart(2, '0')}
            </p>
          </div>
          <div>
            <p className="font-mono text-xs text-[#A3A3A3]">Availability</p>
            <p className="mt-2 font-serif text-lg text-[var(--color-accent)] capitalize sm:text-xl">
              {settings.availabilityStatus || profile.availabilityStatus || 'Available'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
