import React, { useCallback, useEffect, useState } from 'react';
import { Activity, ExternalLink, Flame } from 'lucide-react';
import type { LeetCodeStats, Profile } from '../../types/portfolio';
import { fetchPublicLeetCode } from '../../lib/api';
import { Reveal } from '../ui/Reveal';

interface LeetCodeSectionProps {
  profile: Profile;
}

interface RingCardProps {
  label: string;
  solved: number;
  total: number;
  accentColor: string;
}

const DifficultyRingCard: React.FC<RingCardProps> = ({
  label,
  solved,
  total,
  accentColor,
}) => {
  const rawPct = total > 0 ? (solved / total) * 100 : 0;
  const displayPct = solved > 0 && rawPct < 1 ? 1 : Math.round(rawPct);
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const visualPct = solved > 0 ? Math.max(displayPct, 2) : 0;
  const strokeDashoffset = circumference - (visualPct / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center border border-[#262626] bg-[#101010] px-4 py-6 text-center transition-colors duration-200 hover:border-[#3A3A3A]">
      <div className="relative flex h-[84px] w-[84px] items-center justify-center">
        <svg
          className="h-full w-full -rotate-90"
          viewBox="0 0 80 80"
          role="img"
          aria-label={`${label}: ${displayPct}% (${solved} of ${total})`}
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

      <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7A7A]">
        {label}
      </p>
      <p className="mt-1 font-mono text-sm font-medium text-[#F4F0E8] tabular-nums">
        {solved}/{total}
      </p>
    </div>
  );
};

export const LeetCodeSection: React.FC<LeetCodeSectionProps> = ({ profile }) => {
  const [stats, setStats] = useState<LeetCodeStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetchPublicLeetCode();
      setStats(response.stats);
    } catch {
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Automatically re-fetch whenever Admin updates profile.leetcodeUrl / profile.updatedAt
  useEffect(() => {
    loadStats();
  }, [loadStats, profile.leetcodeUrl, profile.websiteUrl, profile.updatedAt]);

  return (
    <section
      id="leetcode"
      className="scroll-mt-16 border-b border-[#343434] bg-[#101010] py-16 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div>
            <p className="font-mono text-xs text-[var(--color-accent)]">
              08. Algorithmic Practice
            </p>
            <h2
              className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#F4F0E8] sm:text-4xl lg:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              LeetCode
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
              {/* Left Card: Profile, Difficulty Rings & Aggregate Solved */}
              <div className="flex flex-col justify-between border border-[#262626] bg-[#141414] p-5 sm:p-7 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <a
                      href={stats.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 font-mono text-sm font-medium text-[#F4F0E8] transition-colors hover:text-[var(--color-accent)] sm:text-base"
                    >
                      <Activity className="h-4 w-4 shrink-0 text-[#A3A3A3]" />
                      <span className="break-all">@{stats.username}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#7A7A7A]" />
                    </a>

                    <span className="font-mono text-xs uppercase tracking-[0.1em] text-[#7A7A7A] tabular-nums">
                      RANK: {stats.ranking > 0 ? `#${stats.ranking.toLocaleString()}` : 'UNRANKED'}
                    </span>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <DifficultyRingCard
                      label="EASY MODE"
                      solved={stats.easySolved}
                      total={stats.easyTotal}
                      accentColor="#22C55E"
                    />
                    <DifficultyRingCard
                      label="MEDIUM MODE"
                      solved={stats.mediumSolved}
                      total={stats.mediumTotal}
                      accentColor="#EAB308"
                    />
                    <DifficultyRingCard
                      label="HARD MODE"
                      solved={stats.hardSolved}
                      total={stats.hardTotal}
                      accentColor="#EF4444"
                    />
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border border-[#262626] bg-[#101010] px-4 py-3.5 sm:px-5">
                  <span className="font-mono text-xs text-[#8E8E8E] sm:text-sm">
                    Aggregate Questions Solved:
                  </span>
                  <span className="font-mono text-sm font-semibold text-[#F4F0E8] tabular-nums sm:text-base">
                    {stats.totalSolved} / {stats.totalQuestions}
                  </span>
                </div>
              </div>

              {/* Right Card: Activity Streak & Milestone Badges */}
              <div className="flex flex-col justify-between border border-[#262626] bg-[#141414] p-5 sm:p-7 lg:col-span-5">
                <div>
                  <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-[#7A7A7A]">
                    <Flame className="h-4 w-4 text-[#A3A3A3]" />
                    <span>ACTIVITY STREAK</span>
                  </div>

                  <p className="mt-5 font-sans text-4xl font-bold tracking-tight text-[#F4F0E8] tabular-nums sm:text-5xl">
                    {stats.streak} {stats.streak === 1 ? 'Day' : 'Days'}
                  </p>

                  <p className="mt-3 font-mono text-xs leading-relaxed text-[#7A7A7A] sm:text-[13px]">
                    Maximum tracked milestone: {stats.maxStreak}{' '}
                    {stats.maxStreak === 1 ? 'day' : 'days'}.
                  </p>
                </div>

                <div className="mt-8 border-t border-[#262626] pt-7">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7A7A]">
                    MILESTONE BADGES EARNED:
                  </p>

                  {stats.badges.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      {stats.badges.map((badge) => (
                        <span
                          key={badge}
                          className="border border-[#2A2A2A] bg-[#101010] px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#F4F0E8]"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-4 font-mono text-xs text-[#7A7A7A]">
                      {stats.totalActiveDays} total active coding days tracked on LeetCode.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        ) : (
          <Reveal delay={0.05}>
            <div className="mt-10 border border-[#262626] bg-[#141414] p-7 sm:mt-14 sm:p-10">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-[#7A7A7A]">
                <Activity className="h-4 w-4 text-[#A3A3A3]" />
                <span>LEETCODE PROFILE</span>
              </div>
              <p className="mt-4 max-w-xl text-sm leading-[1.75] text-[#A3A3A3]">
                LeetCode statistics will appear here once a profile handle is linked.
              </p>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
};
