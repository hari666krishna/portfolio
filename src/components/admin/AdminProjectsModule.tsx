import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import type { Project } from '../../types/portfolio';
import { adminFetch } from '../../lib/api';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { Modal } from '../ui/Modal';
import {
  AdminSkeleton,
  FileUploadField,
  inputClass,
  labelClass,
  textareaClass,
} from './AdminShared';
import type { AdminModuleProps } from './AdminShared';

const EMPTY_FORM = {
  title: '',
  slug: '',
  summary: '',
  description: '',
  coverImageUrl: '',
  technologiesText: '',
  githubUrl: '',
  liveUrl: '',
  category: 'Full-Stack',
  year: '2026',
  featured: false,
  status: 'published' as 'published' | 'draft',
  sortOrder: 0,
};

export const AdminProjectsModule: React.FC<AdminModuleProps> = ({
  getToken,
  notify,
  onDataChanged,
}) => {
  const [items, setItems] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      const rows = await adminFetch<Project[]>('/api/admin/projects', token);
      setItems(rows);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load projects.');
    } finally {
      setLoading(false);
    }
  }, [getToken, notify]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.technologies.some((t) => t.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [items, search, statusFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (item: Project) => {
    setEditing(item);
    setForm({
      title: item.title,
      slug: item.slug,
      summary: item.summary,
      description: item.description,
      coverImageUrl: item.coverImageUrl,
      technologiesText: item.technologies.join(', '),
      githubUrl: item.githubUrl,
      liveUrl: item.liveUrl,
      category: item.category,
      year: item.year,
      featured: item.featured,
      status: item.status === 'draft' ? 'draft' : 'published',
      sortOrder: item.sortOrder,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = await getToken();
      const payload = {
        title: form.title,
        slug: form.slug || undefined,
        summary: form.summary,
        description: form.description,
        coverImageUrl: form.coverImageUrl,
        technologies: form.technologiesText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        githubUrl: form.githubUrl,
        liveUrl: form.liveUrl,
        category: form.category,
        year: form.year,
        featured: form.featured,
        status: form.status,
        sortOrder: Number(form.sortOrder) || 0,
      };

      if (editing) {
        await adminFetch(`/api/admin/projects/${editing.id}`, token, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        notify('success', 'Project updated.');
      } else {
        await adminFetch('/api/admin/projects', token, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('success', 'Project created.');
      }
      setModalOpen(false);
      await load();
      onDataChanged();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const token = await getToken();
      await adminFetch(`/api/admin/projects/${deleteTarget.id}`, token, {
        method: 'DELETE',
      });
      setDeleteTarget(null);
      notify('success', 'Project deleted.');
      await load();
      onDataChanged();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to delete project.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-normal text-[#F4F0E8]">Projects</h1>
          <p className="mt-1 text-sm text-[#A3A3A3]">
            Publish, feature, and organize portfolio case studies.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 bg-[var(--color-accent)] px-4 text-xs font-medium text-[#101010] hover:opacity-90 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A3A3A3]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by title, category, or stack..."
            className="h-10 w-full border border-[#343434] bg-[#191919] pl-9 pr-3 text-sm text-[#F4F0E8] placeholder-[#666666] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 border border-[#343434] bg-[#191919] p-1">
          {(['all', 'published', 'draft'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-xs capitalize transition-colors ${
                statusFilter === status
                  ? 'bg-[var(--color-accent)] text-[#101010] font-medium'
                  : 'text-[#A3A3A3] hover:text-[#F4F0E8]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <AdminSkeleton />
      ) : filtered.length === 0 ? (
        <div className="border border-[#343434] bg-[#191919] p-12 text-center">
          <p className="font-serif text-lg text-[#F4F0E8]">No projects match your filter.</p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-[#343434] bg-[#191919]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#343434] font-mono text-xs text-[#A3A3A3]">
                <th className="px-5 py-3.5 font-normal">Project</th>
                <th className="px-5 py-3.5 font-normal">Category</th>
                <th className="px-5 py-3.5 font-normal">Year</th>
                <th className="px-5 py-3.5 font-normal">Status</th>
                <th className="px-5 py-3.5 text-right font-normal">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2B2B2B]">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-[#1E1E1E]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3.5">
                      {item.coverImageUrl && (
                        <img
                          src={item.coverImageUrl}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="h-10 w-14 shrink-0 border border-[#343434] object-cover"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[#F4F0E8]">{item.title}</span>
                          {item.featured && (
                            <Star className="h-3.5 w-3.5 fill-[var(--color-accent)] text-[var(--color-accent)]" />
                          )}
                        </div>
                        <p className="mt-0.5 truncate max-w-md text-xs text-[#A3A3A3]">
                          {item.summary}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-[#A3A3A3]">{item.category}</td>
                  <td className="px-5 py-4 font-mono text-xs text-[#A3A3A3] tabular-nums">
                    {item.year}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs capitalize">
                    <span
                      className={
                        item.status === 'published'
                          ? 'text-[var(--color-accent)]'
                          : 'text-[#A3A3A3]'
                      }
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        aria-label={`Edit ${item.title}`}
                        className="flex h-8 w-8 items-center justify-center border border-[#343434] text-[#A3A3A3] hover:border-[#F4F0E8] hover:text-[#F4F0E8]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Delete ${item.title}`}
                        className="flex h-8 w-8 items-center justify-center border border-[#343434] text-[#A3A3A3] hover:border-red-700 hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Project' : 'New Project'}
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Project Title</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>URL Slug (optional)</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="auto-generated-from-title"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Category</label>
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Systems, Full-Stack, Backend"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Year</label>
              <input
                type="text"
                required
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Editorial Summary</label>
            <textarea
              rows={2}
              required
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className={textareaClass}
            />
          </div>

          <div>
            <label className={labelClass}>Detailed Description</label>
            <textarea
              rows={4}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={textareaClass}
            />
          </div>

          <FileUploadField
            label="Cover Image"
            value={form.coverImageUrl}
            onChange={(url) => setForm({ ...form, coverImageUrl: url })}
            getToken={getToken}
            notify={notify}
          />

          <div>
            <label className={labelClass}>Technologies (comma-separated)</label>
            <input
              type="text"
              value={form.technologiesText}
              onChange={(e) => setForm({ ...form, technologiesText: e.target.value })}
              placeholder="TypeScript, React, PostgreSQL, Tailwind CSS"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>GitHub Repository URL</label>
              <input
                type="url"
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Live Demo URL</label>
              <input
                type="url"
                value={form.liveUrl}
                onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className={labelClass}>Status</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as 'published' | 'draft' })
                }
                className={inputClass}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Sort Order</label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                className={inputClass}
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#F4F0E8]">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="h-4 w-4 accent-[var(--color-accent)]"
                />
                <span>Featured project</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-[#343434] pt-5">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="border border-[#343434] px-4 py-2 text-xs text-[#F4F0E8] hover:border-[#A3A3A3]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-[var(--color-accent)] px-5 py-2 text-xs font-medium text-[#101010] hover:opacity-90 disabled:opacity-50"
            >
              {saving ? 'Saving...' : editing ? 'Update Project' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        description={`Are you sure you want to permanently remove "${deleteTarget?.title}"?`}
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
