import React, { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { Achievement, Education, Experience } from '../../types/portfolio';
import { adminFetch } from '../../lib/api';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { Modal } from '../ui/Modal';
import { AdminSkeleton, inputClass, labelClass, textareaClass } from './AdminShared';
import type { AdminModuleProps } from './AdminShared';

export const AdminExperienceModule: React.FC<AdminModuleProps> = ({
  getToken,
  notify,
  onDataChanged,
}) => {
  const [items, setItems] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Experience | null>(null);
  const [form, setForm] = useState({
    organization: '',
    role: '',
    location: '',
    duration: '',
    description: '',
    responsibilitiesText: '',
    technologiesText: '',
    sortOrder: 0,
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Experience | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      setItems(await adminFetch<Experience[]>('/api/admin/experiences', token));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load experiences.');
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
      organization: '',
      role: '',
      location: '',
      duration: '',
      description: '',
      responsibilitiesText: '',
      technologiesText: '',
      sortOrder: 0,
    });
    setModalOpen(true);
  };

  const openEdit = (item: Experience) => {
    setEditing(item);
    setForm({
      organization: item.organization,
      role: item.role,
      location: item.location,
      duration: item.duration,
      description: item.description,
      responsibilitiesText: item.responsibilities.join('\n'),
      technologiesText: item.technologies.join(', '),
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
        organization: form.organization,
        role: form.role,
        location: form.location,
        duration: form.duration,
        description: form.description,
        responsibilities: form.responsibilitiesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        technologies: form.technologiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        sortOrder: Number(form.sortOrder) || 0,
      };
      if (editing) {
        await adminFetch(`/api/admin/experiences/${editing.id}`, token, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        notify('success', 'Experience updated.');
      } else {
        await adminFetch('/api/admin/experiences', token, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('success', 'Experience added.');
      }
      setModalOpen(false);
      await load();
      onDataChanged();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save experience.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const token = await getToken();
      await adminFetch(`/api/admin/experiences/${deleteTarget.id}`, token, { method: 'DELETE' });
      setDeleteTarget(null);
      notify('success', 'Experience removed.');
      await load();
      onDataChanged();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete experience.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-normal text-[#F4F0E8]">Experience</h1>
          <p className="mt-1 text-sm text-[#A3A3A3]">
            Manage work history, internships, responsibilities, and timelines.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 bg-[var(--color-accent)] px-4 text-xs font-medium text-[#101010] hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          <span>Add Experience</span>
        </button>
      </div>

      {loading ? (
        <AdminSkeleton />
      ) : (
        <div className="space-y-4">
          {items.map((exp) => (
            <div
              key={exp.id}
              className="flex items-start justify-between gap-4 border border-[#343434] bg-[#191919] p-6"
            >
              <div>
                <p className="font-mono text-xs text-[var(--color-accent)]">{exp.duration}</p>
                <h3 className="mt-1 font-serif text-xl text-[#F4F0E8]">
                  {exp.role} — {exp.organization}
                </h3>
                {exp.description && (
                  <p className="mt-2 text-sm text-[#A3A3A3]">{exp.description}</p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(exp)}
                  className="flex h-8 w-8 items-center justify-center border border-[#343434] text-[#A3A3A3] hover:border-[#F4F0E8] hover:text-[#F4F0E8]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(exp)}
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
        title={editing ? 'Edit Experience' : 'Add Experience'}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Organization</label>
              <input
                type="text"
                required
                value={form.organization}
                onChange={(e) => setForm({ ...form, organization: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Job Title / Role</label>
              <input
                type="text"
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Duration</label>
              <input
                type="text"
                required
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="2024 — Present"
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
            <label className={labelClass}>Summary Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={textareaClass}
            />
          </div>
          <div>
            <label className={labelClass}>Responsibilities (one per line)</label>
            <textarea
              rows={4}
              value={form.responsibilitiesText}
              onChange={(e) => setForm({ ...form, responsibilitiesText: e.target.value })}
              className={textareaClass}
            />
          </div>
          <div>
            <label className={labelClass}>Technologies (comma-separated)</label>
            <input
              type="text"
              value={form.technologiesText}
              onChange={(e) => setForm({ ...form, technologiesText: e.target.value })}
              className={inputClass}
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
              {saving ? 'Saving...' : 'Save Experience'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Experience"
        description={`Remove "${deleteTarget?.role}" at ${deleteTarget?.organization}?`}
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export const AdminEducationModule: React.FC<AdminModuleProps> = ({
  getToken,
  notify,
  onDataChanged,
}) => {
  const [items, setItems] = useState<Education[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Education | null>(null);
  const [form, setForm] = useState({
    institution: '',
    degree: '',
    specialization: '',
    graduationYear: '',
    gpa: '',
    achievementsText: '',
    sortOrder: 0,
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Education | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      setItems(await adminFetch<Education[]>('/api/admin/education', token));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load education.');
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
      institution: '',
      degree: '',
      specialization: '',
      graduationYear: '',
      gpa: '',
      achievementsText: '',
      sortOrder: 0,
    });
    setModalOpen(true);
  };

  const openEdit = (item: Education) => {
    setEditing(item);
    setForm({
      institution: item.institution,
      degree: item.degree,
      specialization: item.specialization,
      graduationYear: item.graduationYear,
      gpa: item.gpa,
      achievementsText: item.achievements.join('\n'),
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
        institution: form.institution,
        degree: form.degree,
        specialization: form.specialization,
        graduationYear: form.graduationYear,
        gpa: form.gpa,
        achievements: form.achievementsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        sortOrder: Number(form.sortOrder) || 0,
      };
      if (editing) {
        await adminFetch(`/api/admin/education/${editing.id}`, token, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        notify('success', 'Education entry updated.');
      } else {
        await adminFetch('/api/admin/education', token, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('success', 'Education entry added.');
      }
      setModalOpen(false);
      await load();
      onDataChanged();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save education.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const token = await getToken();
      await adminFetch(`/api/admin/education/${deleteTarget.id}`, token, { method: 'DELETE' });
      setDeleteTarget(null);
      notify('success', 'Education entry removed.');
      await load();
      onDataChanged();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete education.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-normal text-[#F4F0E8]">Education</h1>
          <p className="mt-1 text-sm text-[#A3A3A3]">
            Manage degrees, specializations, graduation years, and academic honors.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 bg-[var(--color-accent)] px-4 text-xs font-medium text-[#101010] hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          <span>Add Education</span>
        </button>
      </div>

      {loading ? (
        <AdminSkeleton />
      ) : (
        <div className="space-y-4">
          {items.map((edu) => (
            <div
              key={edu.id}
              className="flex items-start justify-between gap-4 border border-[#343434] bg-[#191919] p-6"
            >
              <div>
                <p className="font-mono text-xs text-[var(--color-accent)]">
                  Class of {edu.graduationYear} {edu.gpa ? `· GPA ${edu.gpa}` : ''}
                </p>
                <h3 className="mt-1 font-serif text-xl text-[#F4F0E8]">{edu.institution}</h3>
                <p className="mt-1 text-sm text-[#A3A3A3]">
                  {edu.degree}
                  {edu.specialization ? ` — ${edu.specialization}` : ''}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(edu)}
                  className="flex h-8 w-8 items-center justify-center border border-[#343434] text-[#A3A3A3] hover:border-[#F4F0E8] hover:text-[#F4F0E8]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(edu)}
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
        title={editing ? 'Edit Education' : 'Add Education'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className={labelClass}>Institution / College</label>
            <input
              type="text"
              required
              value={form.institution}
              onChange={(e) => setForm({ ...form, institution: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Degree</label>
              <input
                type="text"
                required
                value={form.degree}
                onChange={(e) => setForm({ ...form, degree: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Specialization</label>
              <input
                type="text"
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Graduation Year</label>
              <input
                type="text"
                required
                value={form.graduationYear}
                onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>GPA / Grade (optional)</label>
              <input
                type="text"
                value={form.gpa}
                onChange={(e) => setForm({ ...form, gpa: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Academic Achievements (one per line)</label>
            <textarea
              rows={4}
              value={form.achievementsText}
              onChange={(e) => setForm({ ...form, achievementsText: e.target.value })}
              className={textareaClass}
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
              {saving ? 'Saving...' : 'Save Education'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Education Entry"
        description={`Remove "${deleteTarget?.institution}"?`}
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export const AdminAchievementsModule: React.FC<AdminModuleProps> = ({
  getToken,
  notify,
  onDataChanged,
}) => {
  const [items, setItems] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Achievement | null>(null);
  const [form, setForm] = useState({
    title: '',
    category: 'Award' as 'Hackathon' | 'Award' | 'Competition' | 'Technical',
    organization: '',
    date: '',
    description: '',
    linkUrl: '',
    sortOrder: 0,
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Achievement | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      setItems(await adminFetch<Achievement[]>('/api/admin/achievements', token));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load achievements.');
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
      title: '',
      category: 'Award',
      organization: '',
      date: '2026',
      description: '',
      linkUrl: '',
      sortOrder: 0,
    });
    setModalOpen(true);
  };

  const openEdit = (item: Achievement) => {
    setEditing(item);
    setForm({
      title: item.title,
      category: (['Hackathon', 'Award', 'Competition', 'Technical'].includes(item.category)
        ? item.category
        : 'Award') as 'Hackathon' | 'Award' | 'Competition' | 'Technical',
      organization: item.organization,
      date: item.date,
      description: item.description,
      linkUrl: item.linkUrl,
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
        await adminFetch(`/api/admin/achievements/${editing.id}`, token, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
        notify('success', 'Achievement updated.');
      } else {
        await adminFetch('/api/admin/achievements', token, {
          method: 'POST',
          body: JSON.stringify(form),
        });
        notify('success', 'Achievement added.');
      }
      setModalOpen(false);
      await load();
      onDataChanged();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save achievement.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const token = await getToken();
      await adminFetch(`/api/admin/achievements/${deleteTarget.id}`, token, { method: 'DELETE' });
      setDeleteTarget(null);
      notify('success', 'Achievement deleted.');
      await load();
      onDataChanged();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete achievement.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-normal text-[#F4F0E8]">Achievements</h1>
          <p className="mt-1 text-sm text-[#A3A3A3]">
            Highlight hackathons, awards, competitions, and technical milestones.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 bg-[var(--color-accent)] px-4 text-xs font-medium text-[#101010] hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          <span>Add Achievement</span>
        </button>
      </div>

      {loading ? (
        <AdminSkeleton />
      ) : (
        <div className="space-y-4">
          {items.map((ach) => (
            <div
              key={ach.id}
              className="flex items-start justify-between gap-4 border border-[#343434] bg-[#191919] p-6"
            >
              <div>
                <p className="font-mono text-xs text-[var(--color-accent)]">
                  {ach.category} · {ach.date} {ach.organization ? `· ${ach.organization}` : ''}
                </p>
                <h3 className="mt-1 font-serif text-xl text-[#F4F0E8]">{ach.title}</h3>
                <p className="mt-2 text-sm text-[#A3A3A3]">{ach.description}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(ach)}
                  className="flex h-8 w-8 items-center justify-center border border-[#343434] text-[#A3A3A3] hover:border-[#F4F0E8] hover:text-[#F4F0E8]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(ach)}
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
        title={editing ? 'Edit Achievement' : 'Add Achievement'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className={labelClass}>Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className={labelClass}>Category</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value as 'Hackathon' | 'Award' | 'Competition' | 'Technical',
                  })
                }
                className={inputClass}
              >
                <option value="Hackathon">Hackathon</option>
                <option value="Award">Award</option>
                <option value="Competition">Competition</option>
                <option value="Technical">Technical</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Organization</label>
              <input
                type="text"
                value={form.organization}
                onChange={(e) => setForm({ ...form, organization: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Date / Year</label>
              <input
                type="text"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Description</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={textareaClass}
            />
          </div>
          <div>
            <label className={labelClass}>Reference URL (optional)</label>
            <input
              type="url"
              value={form.linkUrl}
              onChange={(e) => setForm({ ...form, linkUrl: e.target.value })}
              className={inputClass}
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
              {saving ? 'Saving...' : 'Save Achievement'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Achievement"
        description={`Remove "${deleteTarget?.title}"?`}
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
