import React, { useCallback, useEffect, useState } from 'react';
import { ExternalLink, GitBranch, Github, Star } from 'lucide-react';
import type { GitHubStats, Profile } from '../../types/portfolio';
import { fetchPublicGitHub } from '../../lib/api';
import { Reveal } from '../ui/Reveal';

interface GitHubSectionProps {
  profile: Profile;
}

interface LanguageRingCardProps {
  label: string;
  count: number;
  total: number;
  percentage: number;
  accentColor: string;
  unit?: string;
}

const LanguageRingCard: React.FC<LanguageRingCardProps> = ({
  label,
  count,
  total,
  percentage,
  accentColor,
  unit = 'repos',
}) => {
  const displayPct = count > 0 && percentage < 1 ? 1 : Math.round(percentage);
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const visualPct = count > 0 ? Math.max(displayPct, 2) : 0;
  const strokeDashoffset = circumference - (visualPct / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center border border-[#262626] bg-[#101010] px-4 py-6 text-center transition-colors duration-200 hover:border-[#3A3A3A]">
      <div className="relative flex h-[84px] w-[84px] items-center justify-center">
        <svg
          className="h-full w-full -rotate-90"
          viewBox="0 0 80 80"
          role="img"
          aria-label={`${label}: ${displayPct}% (${count} of ${total} ${unit})`}
        >
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke="#242424"
            strokeWidth="4"
          />
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke={accentColor}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-[stroke-dashoffset] duration-700 ease-out"
          />
        </svg>
        <span className="absolute font-mono text-sm font-medium text-[#F4F0E8] tabular-nums">
          {displayPct}%
        </span>
      </div>

      <p className="mt-5 max-w-full truncate font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7A7A]">
        {label}
      </p>
      <p className="mt-1 font-mono text-sm font-medium text-[#F4F0E8] tabular-nums">
        {count}/{total}
      </p>
    </div>
  );
};

const RING_COLORS = ['#22C55E', '#EAB308', '#38BDF8'];

export const GitHubSection: React.FC<GitHubSectionProps> = ({ profile }) => {
  const [stats, setStats] = useState<GitHubStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetchPublicGitHub();
      setStats(response.stats);
    } catch {
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Automatically re-fetch whenever Admin updates profile.githubUrl / profile.updatedAt
  useEffect(() => {
    loadStats();
  }, [loadStats, profile.githubUrl, profile.updatedAt]);

  return (
    <section
      id="github"
      className="scroll-mt-16 border-b border-[#343434] bg-[#191919]/45 py-16 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div>
            <p className="font-mono text-xs text-[var(--color-accent)]">
              09. Open Source Footprint
            </p>
            <h2
              className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#F4F0E8] sm:text-4xl lg:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              GitHub
            </h2>
          </div>
        </Reveal>

        {loading ? (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-14 lg:grid-cols-12">
            <div className="h-[340px] animate-pulse border border-[#262626] bg-[#141414] p-7 lg:col-span-7" />
            <div className="h-[340px] animate-pulse border border-[#262626] bg-[#141414] p-7 lg:col-span-5" />
          </div>
        ) : stats ? (
          <Reveal delay={0.05}>
            <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-14 lg:grid-cols-12">
              {/* Left Card: Handle, Top Languages Rings & Aggregate Metrics */}
              <div className="flex flex-col justify-between border border-[#262626] bg-[#141414] p-5 sm:p-7 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <a
                      href={stats.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 font-mono text-sm font-medium text-[#F4F0E8] transition-colors hover:text-[var(--color-accent)] sm:text-base"
                    >
                      <Github className="h-4 w-4 shrink-0 text-[#A3A3A3]" />
                      <span className="break-all">@{stats.username}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#7A7A7A]" />
                    </a>

                    <span className="font-mono text-xs uppercase tracking-[0.1em] text-[#7A7A7A] tabular-nums">
                      {stats.joinedYear ? `JOINED: ${stats.joinedYear}` : `${stats.publicRepos} REPOS`}
                    </span>
                  </div>

                  {stats.topLanguages.length > 0 ? (
                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                      {stats.topLanguages.map((lang, idx) => (
                        <LanguageRingCard
                          key={lang.name}
                          label={lang.name}
                          count={lang.count}
                          total={stats.taggedRepoCount}
                          percentage={lang.percentage}
                          accentColor={RING_COLORS[idx % RING_COLORS.length]}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="border border-[#262626] bg-[#101010] px-4 py-6 text-center">
                        <p className="font-mono text-2xl font-semibold text-[#F4F0E8] tabular-nums">
                          {stats.publicRepos}
                        </p>
                        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7A7A]">
                          PUBLIC REPOS
                        </p>
                      </div>
                      <div className="border border-[#262626] bg-[#101010] px-4 py-6 text-center">
                        <p className="font-mono text-2xl font-semibold text-[#F4F0E8] tabular-nums">
                          {stats.totalStars}
                        </p>
                        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7A7A]">
                          TOTAL STARS
                        </p>
                      </div>
                      <div className="border border-[#262626] bg-[#101010] px-4 py-6 text-center">
                        <p className="font-mono text-2xl font-semibold text-[#F4F0E8] tabular-nums">
                          {stats.followers}
                        </p>
                        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7A7A]">
                          FOLLOWERS
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border border-[#262626] bg-[#101010] px-4 py-3.5 sm:px-5">
                  <span className="font-mono text-xs text-[#8E8E8E] sm:text-sm">
                    Aggregate Repositories &amp; Stars:
                  </span>
                  <span className="font-mono text-sm font-semibold text-[#F4F0E8] tabular-nums sm:text-base">
                    {stats.publicRepos} Repos · {stats.totalStars} Stars
                  </span>
                </div>
              </div>

              {/* Right Card: Open Source Activity & Top Repositories / Highlights */}
              <div className="flex flex-col justify-between border border-[#262626] bg-[#141414] p-5 sm:p-7 lg:col-span-5">
                <div>
                  <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-[#7A7A7A]">
                    <GitBranch className="h-4 w-4 text-[#A3A3A3]" />
                    <span>REPOSITORY ACTIVITY</span>
                  </div>

                  <p className="mt-5 font-sans text-4xl font-bold tracking-tight text-[#F4F0E8] tabular-nums sm:text-5xl">
                    {stats.publicRepos} {stats.publicRepos === 1 ? 'Repo' : 'Repos'}
                  </p>

                  <p className="mt-3 font-mono text-xs leading-relaxed text-[#7A7A7A] sm:text-[13px]">
                    {stats.followers} {stats.followers === 1 ? 'follower' : 'followers'} ·{' '}
                    {stats.totalForks} {stats.totalForks === 1 ? 'fork' : 'forks'} ·{' '}
                    {stats.following} following.
                  </p>
                </div>

                <div className="mt-8 border-t border-[#262626] pt-7">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7A7A]">
                    {stats.recentRepos.length > 0
                      ? 'TOP PUBLIC REPOSITORIES:'
                      : 'PROFILE MILESTONES:'}
                  </p>

                  {stats.recentRepos.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      {stats.recentRepos.map((repo) => (
                        <a
                          key={repo.name}
                          href={repo.htmlUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex max-w-full items-center gap-2 border border-[#2A2A2A] bg-[#101010] px-3 py-2 font-mono text-[11px] font-medium text-[#F4F0E8] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
                        >
                          <span className="truncate">{repo.name}</span>
                          {repo.stars > 0 && (
                            <span className="inline-flex shrink-0 items-center gap-0.5 text-[#8E8E8E] tabular-nums">
                              <Star className="h-3 w-3" />
                              {repo.stars}
                            </span>
                          )}
                        </a>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      {stats.highlights.map((badge) => (
                        <span
                          key={badge}
                          className="border border-[#2A2A2A] bg-[#101010] px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#F4F0E8]"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        ) : (
          <Reveal delay={0.05}>
            <div className="mt-10 border border-[#262626] bg-[#141414] p-7 sm:mt-14 sm:p-10">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-[#7A7A7A]">
                <Github className="h-4 w-4 text-[#A3A3A3]" />
                <span>GITHUB PROFILE</span>
              </div>
              <p className="mt-4 max-w-xl text-sm leading-[1.75] text-[#A3A3A3]">
                GitHub repository and language statistics will appear here once a profile handle is
                linked.
              </p>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
};
