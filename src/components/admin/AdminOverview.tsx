import React, { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { AdminOverviewData } from '../../types/portfolio';
import { adminFetch } from '../../lib/api';
import { AdminSkeleton } from './AdminShared';

interface AdminOverviewProps {
  getToken: () => Promise<string>;
  onNavigateTab: (tab: string) => void;
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({
  getToken,
  onNavigateTab,
}) => {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getToken()
      .then((token) => adminFetch<AdminOverviewData>('/api/admin/overview', token))
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load overview.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [getToken]);

  if (loading) return <AdminSkeleton rows={6} />;

  if (error || !data) {
    return (
      <div className="border border-red-800/60 bg-red-950/30 p-6 text-sm text-red-200">
        {error || 'Failed to load dashboard overview.'}
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Projects',
      value: data.counts.projects,
      sub: `${data.counts.publishedProjects} published`,
      tab: 'projects',
    },
    {
      label: 'Certifications',
      value: data.counts.certifications,
      sub: 'Verified credentials',
      tab: 'certifications',
    },
    {
      label: 'Technical Skills',
      value: data.counts.skills,
      sub: 'Indexed disciplines',
      tab: 'skills',
    },
    {
      label: 'Work Experience',
      value: data.counts.experiences,
      sub: 'Career roles & entries',
      tab: 'experience',
    },
    {
      label: 'Achievements',
      value: data.counts.achievements,
      sub: 'Awards & honors',
      tab: 'achievements',
    },
    {
      label: 'Contact Messages',
      value: data.counts.messages,
      sub: `${data.counts.unreadMessages} unread inquiries`,
      tab: 'messages',
    },
  ];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-serif text-3xl font-normal text-[#F4F0E8]">
          Editorial Overview
        </h1>
        <p className="mt-1.5 text-sm text-[#A3A3A3]">
          Live content summary across your public portfolio and correspondence archive.
        </p>
      </div>

      {/* Stat Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => onNavigateTab(card.tab)}
            className="group flex flex-col justify-between border border-[#343434] bg-[#1E1E1E] p-6 text-left transition-colors hover:border-[var(--color-accent)]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-[#A3A3A3]">{card.label}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#555555] transition-colors group-hover:text-[var(--color-accent)]" />
            </div>
            <p className="mt-4 font-serif text-4xl text-[#F4F0E8] tabular-nums">
              {String(card.value).padStart(2, '0')}
            </p>
            <p className="mt-2 font-mono text-xs text-[#A3A3A3]">{card.sub}</p>
          </button>
        ))}
      </div>

      {/* Recent Messages */}
      <div className="border border-[#343434] bg-[#191919]">
        <div className="flex items-center justify-between border-b border-[#343434] px-6 py-4">
          <h2 className="font-serif text-lg text-[#F4F0E8]">Recent Correspondence</h2>
          <button
            type="button"
            onClick={() => onNavigateTab('messages')}
            className="font-mono text-xs text-[var(--color-accent)] hover:underline"
          >
            Open Inbox
          </button>
        </div>
        {data.recentMessages.length === 0 ? (
          <p className="p-6 text-sm text-[#A3A3A3]">No contact messages yet.</p>
        ) : (
          <div className="divide-y divide-[#2B2B2B]">
            {data.recentMessages.map((msg) => (
              <button
                key={msg.id}
                type="button"
                onClick={() => onNavigateTab('messages')}
                className="flex w-full items-start justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-[#1E1E1E]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#F4F0E8]">
                    {msg.subject}
                  </p>
                  <p className="mt-1 truncate text-xs text-[#A3A3A3]">
                    {msg.name} · {msg.email}
                  </p>
                </div>
                <span
                  className={`shrink-0 font-mono text-xs ${
                    msg.isRead ? 'text-[#777777]' : 'text-[var(--color-accent)]'
                  }`}
                >
                  {msg.isRead ? 'Read' : 'Unread'}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
