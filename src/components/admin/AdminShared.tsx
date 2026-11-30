import React, { useRef, useState } from 'react';
import { FileText, Upload } from 'lucide-react';
import { adminUploadFile } from '../../lib/api';

export const inputClass =
  'mt-1.5 h-10 w-full border border-[#343434] bg-[#101010] px-3 text-sm text-[#F4F0E8] placeholder-[#555555] focus:border-[var(--color-accent)] focus:outline-none';

export const textareaClass =
  'mt-1.5 w-full border border-[#343434] bg-[#101010] px-3 py-2.5 text-sm leading-relaxed text-[#F4F0E8] placeholder-[#555555] focus:border-[var(--color-accent)] focus:outline-none';

export const labelClass = 'block font-mono text-xs text-[#A3A3A3]';

export interface AdminModuleProps {
  getToken: () => Promise<string>;
  notify: (type: 'success' | 'error', message: string) => void;
  onDataChanged: () => void;
}

export const AdminSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="space-y-3 animate-pulse">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-14 w-full border border-[#262626] bg-[#191919]" />
    ))}
  </div>
);

interface FileUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string, mimeType?: string) => void;
  getToken: () => Promise<string>;
  notify: (type: 'success' | 'error', message: string) => void;
  accept?: string;
  previewType?: 'image' | 'pdf' | 'auto';
}

export const FileUploadField: React.FC<FileUploadFieldProps> = ({
  label,
  value,
  onChange,
  getToken,
  notify,
  accept = 'image/jpeg,image/png,image/webp',
  previewType = 'image',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const token = await getToken();
      const uploaded = await adminUploadFile(file, token);
      onChange(uploaded.url, uploaded.mimeType);
      notify('success', `Uploaded ${uploaded.filename}`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const isPdf = previewType === 'pdf' || (previewType === 'auto' && value.toLowerCase().endsWith('.pdf'));

  return (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="mt-1.5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/src/assets/images/... or upload a file"
          className="h-10 flex-1 border border-[#343434] bg-[#101010] px-3 text-sm text-[#F4F0E8] placeholder-[#555555] focus:border-[var(--color-accent)] focus:outline-none"
        />
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 border border-[#343434] bg-[#1E1E1E] px-4 text-xs font-medium text-[#F4F0E8] transition-colors hover:border-[var(--color-accent)] disabled:opacity-50 whitespace-nowrap"
        >
          <Upload className="h-3.5 w-3.5 text-[var(--color-accent)]" />
          <span>{uploading ? 'Uploading...' : 'Upload File'}</span>
        </button>
      </div>
      {value && (
        <div className="mt-3 flex items-center gap-3 border border-[#343434] bg-[#101010] p-2.5">
          {isPdf ? (
            <div className="flex h-14 w-14 items-center justify-center border border-[#343434] bg-[#191919]">
              <FileText className="h-6 w-6 text-[var(--color-accent)]" />
            </div>
          ) : (
            <img
              src={value}
              alt="Preview"
              referrerPolicy="no-referrer"
              className="h-14 w-20 object-cover border border-[#343434]"
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate font-mono text-xs text-[#F4F0E8]">{value}</p>
            <p className="mt-0.5 text-xs text-[#A3A3A3]">Asset preview attached</p>
          </div>
        </div>
      )}
    </div>
  );
};
