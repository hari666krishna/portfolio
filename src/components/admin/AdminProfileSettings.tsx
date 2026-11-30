import React, { useCallback, useEffect, useState } from 'react';
import { History, RefreshCw, Save } from 'lucide-react';
import type { PlatformSyncHistoryEntry, Profile, SiteSettings } from '../../types/portfolio';
import { adminFetch } from '../../lib/api';
import {
  AdminSkeleton,
  FileUploadField,
  inputClass,
  labelClass,
  textareaClass,
} from './AdminShared';
import type { AdminModuleProps } from './AdminShared';

export const AdminProfileModule: React.FC<AdminModuleProps> = ({
  getToken,
  notify,
  onDataChanged,
}) => {
  const [form, setForm] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncHistory, setSyncHistory] = useState<PlatformSyncHistoryEntry[]>([]);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'leetcode' | 'github'>('all');
  const [syncingPlatforms, setSyncingPlatforms] = useState(false);

  const loadHistory = useCallback(async () => {
    try {
      const token = await getToken();
      const rows = await adminFetch<PlatformSyncHistoryEntry[]>(
        '/api/admin/platform-history',
        token
      );
      setSyncHistory(rows);
    } catch {
      // Non-blocking
    }
  }, [getToken]);

  useEffect(() => {
    let active = true;
    getToken()
      .then((token) =>
        Promise.all([
          adminFetch<Profile>('/api/admin/profile', token),
          adminFetch<PlatformSyncHistoryEntry[]>('/api/admin/platform-history', token).catch(
            () => [] as PlatformSyncHistoryEntry[]
          ),
        ])
      )
      .then(([profileData, historyRows]) => {
        if (active) {
          setForm(profileData);
          setSyncHistory(historyRows);
        }
      })
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Failed to load profile.'))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [getToken, notify]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      const token = await getToken();
      const updated = await adminFetch<
        Profile & {
          syncStatus?: {
            leetcode?: { ok: boolean; username?: string; summary?: string; error?: string };
            github?: { ok: boolean; username?: string; summary?: string; error?: string };
          };
        }
      >('/api/admin/profile', token, {
        method: 'PUT',
        body: JSON.stringify({
          fullName: form.fullName,
          headline: form.headline,
          tagline: form.tagline,
          bio: form.bio,
          careerInterests: form.careerInterests,
          professionalGoals: form.professionalGoals,
          availabilityStatus: form.availabilityStatus,
          availabilityLabel: form.availabilityLabel,
          location: form.location,
          email: form.email,
          avatarUrl: form.avatarUrl,
          githubUrl: form.githubUrl,
          leetcodeUrl: form.leetcodeUrl,
          linkedinUrl: form.linkedinUrl,
          instagramUrl: form.instagramUrl || '',
          twitterUrl: form.twitterUrl,
          websiteUrl: form.websiteUrl,
        }),
      });
      setForm(updated);
      onDataChanged();
      await loadHistory();

      const syncedParts: string[] = [];
      const failedParts: string[] = [];
      if (updated.syncStatus?.leetcode) {
        if (updated.syncStatus.leetcode.ok) {
          syncedParts.push(`LeetCode (@${updated.syncStatus.leetcode.username})`);
        } else {
          failedParts.push(`LeetCode: ${updated.syncStatus.leetcode.error}`);
        }
      }
      if (updated.syncStatus?.github) {
        if (updated.syncStatus.github.ok) {
          syncedParts.push(`GitHub (@${updated.syncStatus.github.username})`);
        } else {
          failedParts.push(`GitHub: ${updated.syncStatus.github.error}`);
        }
      }

      if (failedParts.length > 0) {
        notify('error', `Profile saved, but sync issue: ${failedParts.join('; ')}`);
      } else if (syncedParts.length > 0) {
        notify('success', `Profile saved & auto-synced: ${syncedParts.join(' and ')}.`);
      } else {
        notify('success', 'Profile saved and published.');
      }
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleManualSync = async () => {
    setSyncingPlatforms(true);
    try {
      const token = await getToken();
      const res = await adminFetch<{
        results: {
          leetcode?: { ok: boolean; username?: string; error?: string };
          github?: { ok: boolean; username?: string; error?: string };
        };
        history: PlatformSyncHistoryEntry[];
      }>('/api/admin/platform-sync', token, { method: 'POST' });
      setSyncHistory(res.history || []);
      onDataChanged();
      const syncedParts: string[] = [];
      const failedParts: string[] = [];
      if (res.results?.leetcode) {
        if (res.results.leetcode.ok) {
          syncedParts.push(`LeetCode (@${res.results.leetcode.username})`);
        } else {
          failedParts.push(`LeetCode: ${res.results.leetcode.error}`);
        }
      }
      if (res.results?.github) {
        if (res.results.github.ok) {
          syncedParts.push(`GitHub (@${res.results.github.username})`);
        } else {
          failedParts.push(`GitHub: ${res.results.github.error}`);
        }
      }

      if (failedParts.length > 0) {
        notify('error', `Sync issue: ${failedParts.join('; ')}`);
      } else if (syncedParts.length > 0) {
        notify('success', `Updated live stats for ${syncedParts.join(' and ')}.`);
      } else {
        notify('error', 'Add a GitHub or LeetCode link above and click Save Profile first.');
      }
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to sync platforms.');
    } finally {
      setSyncingPlatforms(false);
    }
  };

  const visibleHistory =
    historyFilter === 'all'
      ? syncHistory
      : syncHistory.filter((item) => item.platform === historyFilter);

  if (loading || !form) return <AdminSkeleton rows={6} />;

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#343434] pb-5">
        <div>
          <h1 className="font-serif text-3xl font-normal text-[#F4F0E8]">Profile Management</h1>
          <p className="mt-1 text-sm text-[#A3A3A3]">
            Manage your editorial identity, biography, portrait, and social links.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-10 items-center gap-2 bg-[var(--color-accent)] px-5 text-xs font-medium text-[#101010] hover:opacity-90 disabled:opacity-50"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{saving ? 'Saving...' : 'Save Profile'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Full Name</label>
          <input
            type="text"
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Headline / Role</label>
          <input
            type="text"
            required
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Contact Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Location</label>
          <input
            type="text"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Professional Tagline</label>
        <textarea
          rows={2}
          required
          value={form.tagline}
          onChange={(e) => setForm({ ...form, tagline: e.target.value })}
          className={textareaClass}
        />
      </div>

      <div>
        <label className={labelClass}>Biography</label>
        <textarea
          rows={5}
          required
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          className={textareaClass}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Career Interests</label>
          <textarea
            rows={3}
            value={form.careerInterests}
            onChange={(e) => setForm({ ...form, careerInterests: e.target.value })}
            className={textareaClass}
          />
        </div>
        <div>
          <label className={labelClass}>Professional Goals</label>
          <textarea
            rows={3}
            value={form.professionalGoals}
            onChange={(e) => setForm({ ...form, professionalGoals: e.target.value })}
            className={textareaClass}
          />
        </div>
      </div>

      <FileUploadField
        label="Profile Portrait Image"
        value={form.avatarUrl}
        onChange={(url) => setForm({ ...form, avatarUrl: url })}
        getToken={getToken}
        notify={notify}
      />

      <div className="grid grid-cols-1 gap-6 border-t border-[#343434] pt-6 sm:grid-cols-2">
        <div>
          <label className={labelClass}>GitHub Username or URL</label>
          <input
            type="text"
            value={form.githubUrl}
            onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
            placeholder="username or https://github.com/username"
            className={inputClass}
          />
          <p className="mt-1.5 font-mono text-[11px] text-[#7A7A7A]">
            Saving automatically fetches live GitHub stats &amp; records history.
          </p>
        </div>
        <div>
          <label className={labelClass}>LeetCode Username or URL</label>
          <input
            type="text"
            value={form.leetcodeUrl || ''}
            onChange={(e) => setForm({ ...form, leetcodeUrl: e.target.value })}
            placeholder="username or https://leetcode.com/u/username/"
            className={inputClass}
          />
          <p className="mt-1.5 font-mono text-[11px] text-[#7A7A7A]">
            Saving automatically fetches live LeetCode stats &amp; records history.
          </p>
        </div>
        <div>
          <label className={labelClass}>LinkedIn URL</label>
          <input
            type="url"
            value={form.linkedinUrl}
            onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
            placeholder="https://linkedin.com/in/username"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Instagram Username or URL</label>
          <input
            type="text"
            value={form.instagramUrl || ''}
            onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
            placeholder="username or https://instagram.com/username"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>X / Twitter Username or URL</label>
          <input
            type="text"
            value={form.twitterUrl}
            onChange={(e) => setForm({ ...form, twitterUrl: e.target.value })}
            placeholder="username or https://x.com/username"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Personal Website URL</label>
          <input
            type="url"
            value={form.websiteUrl}
            onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
            placeholder="https://yourdomain.dev"
            className={inputClass}
          />
        </div>
      </div>

      {/* Saved LeetCode & GitHub Sync History */}
      <div className="border-t border-[#343434] pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs text-[var(--color-accent)]">
              <History className="h-3.5 w-3.5" />
              <span>Saved Platform History</span>
            </div>
            <p className="mt-1 text-sm text-[#A3A3A3]">
              Every LeetCode &amp; GitHub profile update and refresh is saved in MongoDB.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex border border-[#343434] bg-[#141414] p-0.5">
              {(['all', 'leetcode', 'github'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setHistoryFilter(tab)}
                  className={`px-3 py-1.5 font-mono text-[11px] uppercase transition-colors ${
                    historyFilter === tab
                      ? 'bg-[var(--color-accent)] text-[#101010]'
                      : 'text-[#A3A3A3] hover:text-[#F4F0E8]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleManualSync}
              disabled={syncingPlatforms}
              className="inline-flex h-9 items-center gap-1.5 border border-[#343434] bg-[#191919] px-3.5 font-mono text-xs text-[#F4F0E8] transition-colors hover:border-[var(--color-accent)] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncingPlatforms ? 'animate-spin' : ''}`} />
              <span>{syncingPlatforms ? 'Syncing...' : 'Sync Now'}</span>
            </button>
          </div>
        </div>

        {visibleHistory.length === 0 ? (
          <div className="mt-5 border border-[#343434] bg-[#141414] p-6 text-center font-mono text-xs text-[#7A7A7A]">
            No sync snapshots saved yet. Enter your GitHub or LeetCode username above and click Save Profile.
          </div>
        ) : (
          <div className="mt-5 divide-y divide-[#2A2A2A] border border-[#343434] bg-[#141414]">
            {visibleHistory.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col gap-1.5 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                    <span className="border border-[#343434] bg-[#101010] px-2 py-0.5 text-[10px] uppercase text-[var(--color-accent)]">
                      {entry.platform}
                    </span>
                    <span className="font-medium text-[#F4F0E8]">@{entry.username}</span>
                    <span className="text-[#555555]">·</span>
                    <span className="text-[#A3A3A3]">{entry.summary}</span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3 font-mono text-[11px] text-[#7A7A7A] tabular-nums">
                  <span className="uppercase">{entry.source.replace('_', ' ')}</span>
                  <span>
                    {new Date(entry.syncedAt).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </form>
  );
};

const ACCENT_PRESETS = [
  { name: 'Muted Gold', hex: '#B39A65' },
  { name: 'Antique Brass', hex: '#C6A969' },
  { name: 'Warm Copper', hex: '#B87B5A' },
  { name: 'Champagne Sand', hex: '#CBB89D' },
  { name: 'Editorial Sage', hex: '#8CA38A' },
];

export const AdminSettingsModule: React.FC<AdminModuleProps> = ({
  getToken,
  notify,
  onDataChanged,
}) => {
  const [form, setForm] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getToken()
      .then((token) => adminFetch<SiteSettings>('/api/admin/settings', token))
      .then((data) => {
        if (active) setForm(data);
      })
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Failed to load settings.'))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [getToken, notify]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      const token = await getToken();
      const updated = await adminFetch<SiteSettings>('/api/admin/settings', token, {
        method: 'PUT',
        body: JSON.stringify({
          siteTitle: form.siteTitle,
          accentColor: form.accentColor,
          footerText: form.footerText,
          availabilityStatus: form.availabilityStatus,
          availabilityMessage: form.availabilityMessage,
          seoTitle: form.seoTitle,
          seoDescription: form.seoDescription,
          navLabels: form.navLabels,
        }),
      });
      setForm(updated);
      onDataChanged();
      notify('success', 'Website settings updated.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) return <AdminSkeleton rows={6} />;

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#343434] pb-5">
        <div>
          <h1 className="font-serif text-3xl font-normal text-[#F4F0E8]">Website Settings</h1>
          <p className="mt-1 text-sm text-[#A3A3A3]">
            Customize brand title, accent color, navigation labels, availability, and SEO metadata.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-10 items-center gap-2 bg-[var(--color-accent)] px-5 text-xs font-medium text-[#101010] hover:opacity-90 disabled:opacity-50"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Site Brand Title</label>
          <input
            type="text"
            required
            value={form.siteTitle}
            onChange={(e) => setForm({ ...form, siteTitle: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Accent Color (Hex)</label>
          <div className="mt-1.5 flex items-center gap-3">
            <input
              type="color"
              value={form.accentColor}
              onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
              aria-label="Accent color picker"
              className="h-10 w-12 cursor-pointer border border-[#343434] bg-[#101010] p-1"
            />
            <input
              type="text"
              value={form.accentColor}
              onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
              className="h-10 flex-1 border border-[#343434] bg-[#101010] px-3 font-mono text-sm text-[#F4F0E8]"
            />
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {ACCENT_PRESETS.map((preset) => (
              <button
                key={preset.hex}
                type="button"
                onClick={() => setForm({ ...form, accentColor: preset.hex })}
                className="inline-flex items-center gap-1.5 border border-[#343434] px-2.5 py-1 font-mono text-[11px] text-[#A3A3A3] hover:border-[#F4F0E8] hover:text-[#F4F0E8]"
              >
                <span
                  className="h-2.5 w-2.5 border border-[#343434]"
                  style={{ backgroundColor: preset.hex }}
                />
                <span>{preset.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Availability Status</label>
          <select
            value={form.availabilityStatus}
            onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })}
            className={inputClass}
          >
            <option value="available">Available</option>
            <option value="selective">Selective</option>
            <option value="unavailable">Unavailable</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>Availability Banner Text</label>
          <input
            type="text"
            required
            value={form.availabilityMessage}
            onChange={(e) => setForm({ ...form, availabilityMessage: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      <div className="border-t border-[#343434] pt-6">
        <p className="font-serif text-lg text-[#F4F0E8]">Navigation Labels</p>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {(['projects', 'about', 'experience', 'contact'] as const).map((key) => (
            <div key={key}>
              <label className={`${labelClass} capitalize`}>{key}</label>
              <input
                type="text"
                required
                value={form.navLabels[key]}
                onChange={(e) =>
                  setForm({
                    ...form,
                    navLabels: { ...form.navLabels, [key]: e.target.value },
                  })
                }
                className={inputClass}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4 border-t border-[#343434] pt-6">
        <p className="font-serif text-lg text-[#F4F0E8]">Footer &amp; SEO Metadata</p>
        <div>
          <label className={labelClass}>Footer Text</label>
          <input
            type="text"
            required
            value={form.footerText}
            onChange={(e) => setForm({ ...form, footerText: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>SEO Page Title</label>
          <input
            type="text"
            required
            value={form.seoTitle}
            onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>SEO Meta Description</label>
          <textarea
            rows={3}
            required
            value={form.seoDescription}
            onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
            className={textareaClass}
          />
        </div>
      </div>
    </form>
  );
};
