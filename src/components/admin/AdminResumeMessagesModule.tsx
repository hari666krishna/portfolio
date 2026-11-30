import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Download, Mail, MailOpen, Search, Trash2, Upload } from 'lucide-react';
import type { ContactMessage, Profile } from '../../types/portfolio';
import { adminFetch, adminUploadResume } from '../../lib/api';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { Modal } from '../ui/Modal';
import { PdfCanvasViewer } from '../ui/PdfCanvasViewer';
import { AdminSkeleton } from './AdminShared';
import type { AdminModuleProps } from './AdminShared';

export const AdminResumeModule: React.FC<AdminModuleProps> = ({
  getToken,
  notify,
  onDataChanged,
}) => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      setProfile(await adminFetch<Profile>('/api/admin/profile', token));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load resume details.');
    } finally {
      setLoading(false);
    }
  }, [getToken, notify]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      notify('error', 'Please select a PDF document.');
      return;
    }
    setUploading(true);
    try {
      const token = await getToken();
      await adminUploadResume(file, token);
      await load();
      setPreviewKey((k) => k + 1);
      onDataChanged();
      notify('success', `Resume updated to ${file.name}`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to upload resume.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  if (loading || !profile) return <AdminSkeleton rows={4} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#343434] pb-5">
        <div>
          <h1 className="font-serif text-3xl font-normal text-[#F4F0E8]">Resume Management</h1>
          <p className="mt-1 text-sm text-[#A3A3A3]">
            Upload or replace the downloadable PDF curriculum vitae served on your portfolio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="inline-flex h-10 items-center gap-2 bg-[var(--color-accent)] px-4 text-xs font-medium text-[#101010] hover:opacity-90 disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{uploading ? 'Uploading PDF...' : 'Upload / Replace PDF'}</span>
          </button>

          <a
            href={
              profile.resumeMediaId
                ? `/api/public/resume?download=1&v=${previewKey}`
                : '/assets/aistudio/Hari_Resume_6fcca6f7.pdf'
            }
            download={profile.resumeFilename || 'Sanneboina_Hari_Krishna_Resume.pdf'}
            className="inline-flex h-10 items-center gap-2 border border-[#343434] px-4 text-xs font-medium text-[#F4F0E8] hover:border-[var(--color-accent)]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Current</span>
          </a>
        </div>
      </div>

      <div className="space-y-4">
        <PdfCanvasViewer
          key={previewKey}
          url={
            profile.resumeMediaId
              ? `/api/public/resume?v=${previewKey}`
              : '/assets/aistudio/Hari_Resume_6fcca6f7.pdf'
          }
          fallbackUrl="/assets/aistudio/Hari_Resume_6fcca6f7.pdf"
          downloadUrl={
            profile.resumeMediaId
              ? `/api/public/resume?download=1&v=${previewKey}`
              : '/assets/aistudio/Hari_Resume_6fcca6f7.pdf'
          }
          filename={profile.resumeFilename || 'Sanneboina_Hari_Krishna_Resume.pdf'}
          maxHeightClass="max-h-[72vh]"
        />
      </div>
    </div>
  );
};

export const AdminMessagesModule: React.FC<AdminModuleProps> = ({
  getToken,
  notify,
  onDataChanged,
}) => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      setMessages(await adminFetch<ContactMessage[]>('/api/admin/messages', token));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load messages.');
    } finally {
      setLoading(false);
    }
  }, [getToken, notify]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    return messages.filter((msg) => {
      const matchesFilter =
        filter === 'all' || (filter === 'unread' ? !msg.isRead : msg.isRead);
      const q = search.trim().toLowerCase();
      const matchesQ =
        !q ||
        msg.name.toLowerCase().includes(q) ||
        msg.email.toLowerCase().includes(q) ||
        msg.subject.toLowerCase().includes(q) ||
        msg.message.toLowerCase().includes(q);
      return matchesFilter && matchesQ;
    });
  }, [messages, search, filter]);

  const toggleRead = async (msg: ContactMessage, nextRead: boolean) => {
    try {
      const token = await getToken();
      const updated = await adminFetch<ContactMessage>(`/api/admin/messages/${msg.id}`, token, {
        method: 'PATCH',
        body: JSON.stringify({ isRead: nextRead }),
      });
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? updated : m)));
      if (selected?.id === msg.id) setSelected(updated);
      onDataChanged();
      notify('success', nextRead ? 'Marked as read.' : 'Marked as unread.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update message.');
    }
  };

  const openMessage = async (msg: ContactMessage) => {
    setSelected(msg);
    if (!msg.isRead) {
      await toggleRead(msg, true);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const token = await getToken();
      await adminFetch(`/api/admin/messages/${deleteTarget.id}`, token, { method: 'DELETE' });
      setMessages((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      if (selected?.id === deleteTarget.id) setSelected(null);
      setDeleteTarget(null);
      onDataChanged();
      notify('success', 'Message deleted.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete message.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-normal text-[#F4F0E8]">Contact Messages</h1>
        <p className="mt-1 text-sm text-[#A3A3A3]">
          Private correspondence submitted via your portfolio contact form.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A3A3A3]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by sender, subject, or message..."
            className="h-10 w-full border border-[#343434] bg-[#191919] pl-9 pr-3 text-sm text-[#F4F0E8] placeholder-[#666666] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-1 border border-[#343434] bg-[#191919] p-1">
          {(['all', 'unread', 'read'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 text-xs capitalize ${
                filter === tab
                  ? 'bg-[var(--color-accent)] text-[#101010] font-medium'
                  : 'text-[#A3A3A3] hover:text-[#F4F0E8]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <AdminSkeleton />
      ) : filtered.length === 0 ? (
        <div className="border border-[#343434] bg-[#191919] p-12 text-center">
          <p className="font-serif text-lg text-[#F4F0E8]">No messages match your filter.</p>
        </div>
      ) : (
        <div className="divide-y divide-[#2B2B2B] border border-[#343434] bg-[#191919]">
          {filtered.map((msg) => (
            <div
              key={msg.id}
              className="flex flex-col gap-3 p-5 transition-colors hover:bg-[#1E1E1E] sm:flex-row sm:items-center sm:justify-between"
            >
              <button
                type="button"
                onClick={() => openMessage(msg)}
                className="min-w-0 flex-1 text-left"
              >
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#A3A3A3]">
                  <span className={msg.isRead ? 'text-[#777777]' : 'text-[var(--color-accent)]'}>
                    {msg.isRead ? 'Read' : 'Unread'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{msg.name}</span>
                  <span aria-hidden="true">·</span>
                  <span>{msg.email}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {new Date(msg.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-1.5 font-medium text-[#F4F0E8]">{msg.subject}</p>
                <p className="mt-1 truncate text-xs text-[#A3A3A3]">{msg.message}</p>
              </button>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleRead(msg, !msg.isRead)}
                  title={msg.isRead ? 'Mark unread' : 'Mark read'}
                  className="flex h-8 w-8 items-center justify-center border border-[#343434] text-[#A3A3A3] hover:border-[#F4F0E8] hover:text-[#F4F0E8]"
                >
                  {msg.isRead ? <Mail className="h-3.5 w-3.5" /> : <MailOpen className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(msg)}
                  title="Delete message"
                  className="flex h-8 w-8 items-center justify-center border border-[#343434] text-[#A3A3A3] hover:border-red-700 hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.subject || ''}
        subtitle={selected ? `From ${selected.name} (${selected.email})` : undefined}
      >
        {selected && (
          <div className="space-y-6">
            <p className="font-mono text-xs text-[#A3A3A3] tabular-nums">
              Received {new Date(selected.createdAt).toLocaleString()}
            </p>
            <div className="whitespace-pre-line border border-[#343434] bg-[#101010] p-5 text-sm leading-relaxed text-[#F4F0E8]">
              {selected.message}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#343434] pt-4">
              <a
                href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                className="inline-flex h-10 items-center gap-2 bg-[var(--color-accent)] px-4 text-xs font-medium text-[#101010]"
              >
                <span>Reply via Email</span>
              </a>
              <button
                type="button"
                onClick={() => toggleRead(selected, !selected.isRead)}
                className="inline-flex h-10 items-center gap-2 border border-[#343434] px-4 text-xs text-[#F4F0E8] hover:border-[#F4F0E8]"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{selected.isRead ? 'Mark Unread' : 'Mark Read'}</span>
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Message"
        description={`Delete correspondence from ${deleteTarget?.name}?`}
        loading={busy}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
