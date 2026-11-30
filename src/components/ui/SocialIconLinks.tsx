import React from 'react';
import type { Profile } from '../../types/portfolio';
import { safeHref } from '../../lib/api';

interface SocialIconLinksProps {
  profile: Profile;
  className?: string;
  iconClassName?: string;
}

const GitHubBrandIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.05 11.05 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.39-5.26 5.67.42.36.79 1.07.79 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
  </svg>
);

const LinkedInBrandIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M20.45 2H3.55A1.55 1.55 0 0 0 2 3.55v16.9A1.55 1.55 0 0 0 3.55 22h16.9A1.55 1.55 0 0 0 22 20.45V3.55A1.55 1.55 0 0 0 20.45 2ZM8.09 18.96H5.13V9.5h2.96v9.46ZM6.61 8.2a1.72 1.72 0 1 1 0-3.44 1.72 1.72 0 0 1 0 3.44Zm12.35 10.76h-2.96v-4.6c0-1.1-.02-2.51-1.53-2.51-1.53 0-1.76 1.2-1.76 2.43v4.68H9.75V9.5h2.84v1.29h.04c.4-.75 1.36-1.54 2.8-1.54 3 0 3.55 1.97 3.55 4.54v5.17Z" />
  </svg>
);

const InstagramBrandIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.81.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.81-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.81-.25-2.23-.41a3.73 3.73 0 0 1-1.38-.9 3.73 3.73 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.81.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41 1.27-.06 1.65-.07 4.85-.07ZM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63a5.88 5.88 0 0 0-2.12 1.39A5.88 5.88 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.31.79.72 1.47 1.39 2.12a5.88 5.88 0 0 0 2.12 1.39c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.88 5.88 0 0 0 2.12-1.39 5.88 5.88 0 0 0 1.39-2.12c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.88 5.88 0 0 0-1.39-2.12A5.88 5.88 0 0 0 19.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0Zm0 5.84A6.16 6.16 0 1 0 18.16 12 6.16 6.16 0 0 0 12 5.84ZM12 16a4 4 0 1 1 4-4 4 4 0 0 1-4 4Zm7.85-10.41a1.44 1.44 0 1 1-1.44-1.44 1.44 1.44 0 0 1 1.44 1.44Z" />
  </svg>
);

const MailBrandIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M2.5 5.75A2.25 2.25 0 0 1 4.75 3.5h14.5a2.25 2.25 0 0 1 2.25 2.25v12.5a2.25 2.25 0 0 1-2.25 2.25H4.75a2.25 2.25 0 0 1-2.25-2.25V5.75Zm2.03-.75L12 10.6 19.47 5H4.53ZM20 6.84l-7.25 5.44a1.25 1.25 0 0 1-1.5 0L4 6.84v11.41c0 .41.34.75.75.75h14.5c.41 0 .75-.34.75-.75V6.84Z" />
  </svg>
);

export const SocialIconLinks: React.FC<SocialIconLinksProps> = ({
  profile,
  className = '',
  iconClassName = 'h-[18px] w-[18px]',
}) => {
  const githubHref = safeHref(profile.githubUrl) || 'https://github.com';
  const linkedinHref = safeHref(profile.linkedinUrl) || 'https://www.linkedin.com';
  const instagramHref = safeHref(profile.instagramUrl) || 'https://www.instagram.com';
  const mailHref = profile.email ? `mailto:${profile.email}` : 'mailto:';

  const items = [
    {
      key: 'github',
      label: 'GitHub',
      href: githubHref,
      external: true,
      icon: <GitHubBrandIcon className={iconClassName} />,
    },
    {
      key: 'linkedin',
      label: 'LinkedIn',
      href: linkedinHref,
      external: true,
      icon: <LinkedInBrandIcon className={iconClassName} />,
    },
    {
      key: 'instagram',
      label: 'Instagram',
      href: instagramHref,
      external: true,
      icon: <InstagramBrandIcon className={iconClassName} />,
    },
    {
      key: 'email',
      label: 'Email',
      href: mailHref,
      external: false,
      icon: <MailBrandIcon className={iconClassName} />,
    },
  ];

  return (
    <div
      aria-label="Social and contact links"
      className={`flex flex-wrap items-center gap-3.5 ${className}`}
    >
      {items.map((item) => (
        <a
          key={item.key}
          href={item.href}
          target={item.external ? '_blank' : undefined}
          rel={item.external ? 'noopener noreferrer' : undefined}
          aria-label={item.label}
          title={item.label}
          className="inline-flex h-10 w-10 items-center justify-center border border-[#2C2C2C] bg-[#161616] text-[#B8B3AA] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--color-accent)] hover:bg-[#1E1E1E] hover:text-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
        >
          {item.icon}
        </a>
      ))}
    </div>
  );
};
