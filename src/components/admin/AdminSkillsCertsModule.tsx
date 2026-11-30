import React, { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { Certification, Skill } from '../../types/portfolio';
import { adminFetch } from '../../lib/api';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { Modal } from '../ui/Modal';
import { SKILL_ICON_NAMES, SkillIcon } from '../ui/SkillIcon';
import {
  AdminSkeleton,
  FileUploadField,
  inputClass,
  labelClass,
} from './AdminShared';
import type { AdminModuleProps } from './AdminShared';

const SKILL_CATEGORIES = [
  'Programming Languages',
  'Frontend',
  'Backend',
  'Databases',
  'Frameworks',
  'Developer Tools',
];

export const AdminSkillsModule: React.FC<AdminModuleProps> = ({
  getToken,
  notify,
  onDataChanged,
}) => {
  const [items, setItems] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Skill | null>(null);
  const [form, setForm] = useState({
    name: '',
    category: SKILL_CATEGORIES[0],
    icon: 'Code2',
    proficiency: 85,
    sortOrder: 0,
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Skill | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      setItems(await adminFetch<Skill[]>('/api/admin/skills', token));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load skills.');
    } finally {
      setLoading(false);
    }
  }, [getToken, notify]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', category: SKILL_CATEGORIES[0], icon: 'Code2', proficiency: 85, sortOrder: 0 });
    setModalOpen(true);
  };

  const openEdit = (skill: Skill) => {
    setEditing(skill);
    setForm({
      name: skill.name,
      category: skill.category,
      icon: skill.icon,
      proficiency: skill.proficiency,
      sortOrder: skill.sortOrder,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = await getToken();
      const payload = { ...form, proficiency: Number(form.proficiency), sortOrder: Number(form.sortOrder) || 0 };
      if (editing) {
        await adminFetch(`/api/admin/skills/${editing.id}`, token, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        notify('success', 'Skill updated.');
      } else {
        await adminFetch('/api/admin/skills', token, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('success', 'Skill added.');
      }
      setModalOpen(false);
      await load();
      onDataChanged();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save skill.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const token = await getToken();
      await adminFetch(`/api/admin/skills/${deleteTarget.id}`, token, { method: 'DELETE' });
      setDeleteTarget(null);
      notify('success', 'Skill deleted.');
      await load();
      onDataChanged();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete skill.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-normal text-[#F4F0E8]">Skills</h1>
          <p className="mt-1 text-sm text-[#A3A3A3]">
            Organize technical capabilities, icons, and proficiency indicators.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 bg-[var(--color-accent)] px-4 text-xs font-medium text-[#101010] hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          <span>Add Skill</span>
        </button>
      </div>

      {loading ? (
        <AdminSkeleton />
      ) : (
        <div className="overflow-x-auto border border-[#343434] bg-[#191919]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#343434] font-mono text-xs text-[#A3A3A3]">
                <th className="px-5 py-3.5 font-normal">Skill</th>
                <th className="px-5 py-3.5 font-normal">Category</th>
                <th className="px-5 py-3.5 font-normal">Proficiency</th>
                <th className="px-5 py-3.5 text-right font-normal">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2B2B2B]">
              {items.map((skill) => (
                <tr key={skill.id} className="hover:bg-[#1E1E1E]">
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-2.5 text-[#F4F0E8]">
                      <SkillIcon name={skill.icon} className="h-4 w-4 text-[var(--color-accent)]" />
                      <span>{skill.name}</span>
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#A3A3A3]">{skill.category}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#F4F0E8] tabular-nums">
                    {skill.proficiency}%
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(skill)}
                        aria-label={`Edit ${skill.name}`}
                        className="flex h-8 w-8 items-center justify-center border border-[#343434] text-[#A3A3A3] hover:border-[#F4F0E8] hover:text-[#F4F0E8]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(skill)}
                        aria-label={`Delete ${skill.name}`}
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Skill' : 'Add Skill'}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className={labelClass}>Skill Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={inputClass}
            >
              {SKILL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Icon</label>
            <select
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
              className={inputClass}
            >
              {SKILL_ICON_NAMES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Proficiency ({form.proficiency}%)</label>
            <input
              type="range"
              min={10}
              max={100}
              value={form.proficiency}
              onChange={(e) => setForm({ ...form, proficiency: Number(e.target.value) })}
              className="mt-2 w-full accent-[var(--color-accent)]"
            />
          </div>
          <div className="flex justify-end gap-3 border-t border-[#343434] pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="border border-[#343434] px-4 py-2 text-xs text-[#F4F0E8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-[var(--color-accent)] px-5 py-2 text-xs font-medium text-[#101010] disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Skill'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Skill"
        description={`Remove "${deleteTarget?.name}" from your technical index?`}
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export const AdminCertificationsModule: React.FC<AdminModuleProps> = ({
  getToken,
  notify,
  onDataChanged,
}) => {
  const [items, setItems] = useState<Certification[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Certification | null>(null);
  const [form, setForm] = useState({
    name: '',
    issuer: '',
    issueDate: '',
    credentialId: '',
    credentialUrl: '',
    mediaUrl: '',
    mediaType: 'image' as 'image' | 'pdf',
    sortOrder: 0,
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Certification | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      setItems(await adminFetch<Certification[]>('/api/admin/certifications', token));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load certifications.');
    } finally {
      setLoading(false);
    }
  }, [getToken, notify]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      issuer: '',
      issueDate: '',
      credentialId: '',
      credentialUrl: '',
      mediaUrl: '',
      mediaType: 'image',
      sortOrder: 0,
    });
    setModalOpen(true);
  };

  const openEdit = (item: Certification) => {
    setEditing(item);
    setForm({
      name: item.name,
      issuer: item.issuer,
      issueDate: item.issueDate,
      credentialId: item.credentialId,
      credentialUrl: item.credentialUrl,
      mediaUrl: item.mediaUrl,
      mediaType: item.mediaType === 'pdf' ? 'pdf' : 'image',
      sortOrder: item.sortOrder,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = await getToken();
      if (editing) {
        await adminFetch(`/api/admin/certifications/${editing.id}`, token, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
        notify('success', 'Certification updated.');
      } else {
        await adminFetch('/api/admin/certifications', token, {
          method: 'POST',
          body: JSON.stringify(form),
        });
        notify('success', 'Certification added.');
      }
      setModalOpen(false);
      await load();
      onDataChanged();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save certification.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const token = await getToken();
      await adminFetch(`/api/admin/certifications/${deleteTarget.id}`, token, { method: 'DELETE' });
      setDeleteTarget(null);
      notify('success', 'Certification deleted.');
      await load();
      onDataChanged();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete certification.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-normal text-[#F4F0E8]">Certifications</h1>
          <p className="mt-1 text-sm text-[#A3A3A3]">
            Manage verified certificates, credential IDs, and uploaded images or PDFs.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 bg-[var(--color-accent)] px-4 text-xs font-medium text-[#101010] hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          <span>Add Certification</span>
        </button>
      </div>

      {loading ? (
        <AdminSkeleton />
      ) : items.length === 0 ? (
        <div className="border border-[#343434] bg-[#191919] p-10 text-center">
          <p className="font-serif text-xl text-[#F4F0E8]">No certifications added yet</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#A3A3A3]">
            Add your verified certificates with issuer details, credential ID, verification link,
            and uploaded image or PDF file to publish them in the Certs section.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-6 inline-flex h-10 items-center gap-2 bg-[var(--color-accent)] px-5 text-xs font-medium text-[#101010] hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            <span>Add Your First Certification</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((cert) => (
            <div
              key={cert.id}
              className="flex items-start justify-between gap-4 border border-[#343434] bg-[#191919] p-5"
            >
              <div className="min-w-0">
                <p className="font-mono text-xs text-[var(--color-accent)]">
                  {cert.issuer} · {cert.issueDate}
                </p>
                <h3 className="mt-1.5 font-serif text-lg text-[#F4F0E8]">{cert.name}</h3>
                {cert.credentialId && (
                  <p className="mt-1 font-mono text-xs text-[#A3A3A3]">ID: {cert.credentialId}</p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(cert)}
                  aria-label={`Edit ${cert.name}`}
                  className="flex h-8 w-8 items-center justify-center border border-[#343434] text-[#A3A3A3] hover:border-[#F4F0E8] hover:text-[#F4F0E8]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(cert)}
                  aria-label={`Delete ${cert.name}`}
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Certification' : 'Add Certification'}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className={labelClass}>Certificate Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Issuing Organization</label>
              <input
                type="text"
                required
                value={form.issuer}
                onChange={(e) => setForm({ ...form, issuer: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Issue Date</label>
              <input
                type="text"
                required
                value={form.issueDate}
                onChange={(e) => setForm({ ...form, issueDate: e.target.value })}
                placeholder="March 2026"
                className={inputClass}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Credential ID</label>
              <input
                type="text"
                value={form.credentialId}
                onChange={(e) => setForm({ ...form, credentialId: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Verification URL</label>
              <input
                type="url"
                value={form.credentialUrl}
                onChange={(e) => setForm({ ...form, credentialUrl: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <FileUploadField
            label="Certificate Image or PDF"
            value={form.mediaUrl}
            accept="image/jpeg,image/png,image/webp,application/pdf"
            previewType={form.mediaType}
            onChange={(url, mime) =>
              setForm({
                ...form,
                mediaUrl: url,
                mediaType:
                  mime === 'application/pdf'
                    ? 'pdf'
                    : mime?.startsWith('image/')
                      ? 'image'
                      : form.mediaType,
              })
            }
            getToken={getToken}
            notify={notify}
          />
          <div>
            <label className={labelClass}>Media Format</label>
            <select
              value={form.mediaType}
              onChange={(e) =>
                setForm({ ...form, mediaType: e.target.value as 'image' | 'pdf' })
              }
              className={inputClass}
            >
              <option value="image">Image</option>
              <option value="pdf">PDF Document</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 border-t border-[#343434] pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="border border-[#343434] px-4 py-2 text-xs text-[#F4F0E8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-[var(--color-accent)] px-5 py-2 text-xs font-medium text-[#101010] disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Certification'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Certification"
        description={`Delete "${deleteTarget?.name}" permanently?`}
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
