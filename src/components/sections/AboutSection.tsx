import React, { useEffect, useState } from 'react';
import type { Education, Profile } from '../../types/portfolio';
import { fetchPublicGitHub, fetchPublicLeetCode } from '../../lib/api';
import { Reveal } from '../ui/Reveal';

interface AboutSectionProps {
  profile: Profile;
  education: Education[];
  projectCount: number;
  certificationCount: number;
}

export const AboutSection: React.FC<AboutSectionProps> = ({
  profile,
  education,
  projectCount,
  certificationCount,
}) => {
  const primaryEdu = education[0];
  const [githubRepos, setGithubRepos] = useState<number | null>(null);
  const [dsaSolved, setDsaSolved] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchPublicGitHub().catch(() => null),
      fetchPublicLeetCode().catch(() => null),
    ]).then(([ghRes, lcRes]) => {
      if (!active) return;
      setGithubRepos(ghRes?.stats ? ghRes.stats.publicRepos : null);
      setDsaSolved(lcRes?.stats ? lcRes.stats.totalSolved : null);
    });
    return () => {
      active = false;
    };
  }, [profile.githubUrl, profile.leetcodeUrl, profile.updatedAt]);

  const statCards = [
    {
      value: projectCount > 0 ? `${projectCount}+` : '0',
      label: 'PROJECTS COMPLETED',
    },
    {
      value: certificationCount > 0 ? `${certificationCount}+` : '0',
      label: 'CERTIFICATIONS',
    },
    {
      value: githubRepos !== null ? `${githubRepos}+` : '—',
      label: 'GITHUB REPOSITORIES',
    },
    {
      value: dsaSolved !== null ? `${dsaSolved}+` : '—',
      label: 'DSA PROBLEMS SOLVED',
    },
  ];

  return (
    <section
      id="about"
      className="scroll-mt-16 border-b border-[#343434] bg-[#191919]/45 py-16 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
            {/* Left Asymmetrical Label Column */}
            <div className="lg:col-span-4">
              <p className="font-mono text-xs text-[var(--color-accent)]">01. Monograph</p>
              <h2
                className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#F4F0E8] sm:text-4xl lg:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                About Me
              </h2>
              <div className="mt-8 divide-y divide-[#262626] border-t border-[#343434] text-sm text-[#A3A3A3]">
                {profile.location && (
                  <div className="py-3.5">
                    <span className="block font-mono text-xs text-[#A3A3A3]">Based in</span>
                    <span className="mt-1 block text-[#F4F0E8]">{profile.location}</span>
                  </div>
                )}
                {primaryEdu && (
                  <div className="py-3.5">
                    <span className="block font-mono text-xs text-[#A3A3A3]">Education</span>
                    <span className="mt-1 block leading-relaxed text-[#F4F0E8]">
                      {primaryEdu.institution}, {primaryEdu.graduationYear}
                    </span>
                  </div>
                )}
                <div className="py-3.5">
                  <span className="block font-mono text-xs text-[#A3A3A3]">Direct Email</span>
                  <a
                    href={`mailto:${profile.email}`}
                    className="mt-1 inline-block max-w-full break-words text-[13.5px] text-[#F4F0E8] underline decoration-[#343434] underline-offset-4 transition-colors hover:text-[var(--color-accent)] sm:whitespace-nowrap sm:text-sm"
                  >
                    {profile.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Right Asymmetrical Editorial Prose & Highlight Metrics Grid */}
            <div className="lg:col-span-8">
              <p className="font-serif text-[15px] leading-[1.75] text-[#F4F0E8] sm:text-lg sm:leading-[1.75]">
                {profile.bio}
              </p>

              {/* 2x2 Dark Highlight Metrics Grid matching reference */}
              <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {statCards.map((stat) => (
                  <div
                    key={stat.label}
                    className="border border-[#262626] bg-[#101010] px-6 py-6 transition-colors duration-200 hover:border-[#3A3A3A] sm:px-7 sm:py-7"
                  >
                    <p className="font-sans text-3xl font-bold tracking-tight text-[#F4F0E8] tabular-nums sm:text-4xl">
                      {stat.value}
                    </p>
                    <p className="mt-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A7A7A]">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-10 grid grid-cols-1 gap-8 border-t border-[#343434] pt-8 sm:mt-12 sm:grid-cols-2 sm:pt-10">
                <div>
                  <h3 className="font-serif text-lg font-medium text-[#F4F0E8]">
                    Career Interests
                  </h3>
                  <p className="mt-3 text-sm leading-[1.8] text-[#A3A3A3]">
                    {profile.careerInterests ||
                      'Distributed web architecture, relational database systems, and editorial frontend craft.'}
                  </p>
                </div>
                <div>
                  <h3 className="font-serif text-lg font-medium text-[#F4F0E8]">
                    Professional Goals
                  </h3>
                  <p className="mt-3 text-sm leading-[1.8] text-[#A3A3A3]">
                    {profile.professionalGoals ||
                      'Leading product architecture teams that value longevity, clarity, and measurable engineering rigor.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
