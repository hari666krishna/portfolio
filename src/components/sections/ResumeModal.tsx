import React from 'react';
import { Download, ExternalLink } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { PdfCanvasViewer } from '../ui/PdfCanvasViewer';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
  filename: string;
  resumeMediaId: number | null;
}

const DEFAULT_RESUME_URL = '/assets/aistudio/Hari_Resume_6fcca6f7.pdf';

export const ResumeModal: React.FC<ResumeModalProps> = ({
  open,
  onClose,
  filename,
  resumeMediaId,
}) => {
  const previewUrl = resumeMediaId
    ? `/api/public/resume?v=${resumeMediaId}`
    : DEFAULT_RESUME_URL;
  const downloadUrl = resumeMediaId
    ? `/api/public/resume?download=1&v=${resumeMediaId}`
    : DEFAULT_RESUME_URL;
  const displayFilename = filename || 'Sanneboina_Hari_Krishna_Resume.pdf';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Curriculum Vitae"
      subtitle={displayFilename}
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs text-[#A3A3A3]">{displayFilename}</span>
          <div className="flex items-center gap-3">
            <a
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 border border-[#343434] px-4 text-xs font-medium text-[#F4F0E8] transition-colors hover:border-[#F4F0E8]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Open Full Tab</span>
            </a>
            <a
              href={downloadUrl}
              download={displayFilename}
              className="inline-flex h-10 items-center gap-2 bg-[var(--color-accent)] px-4 text-xs font-medium text-[#101010] transition-opacity hover:opacity-90"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PDF</span>
            </a>
          </div>
        </div>

        <PdfCanvasViewer
          url={previewUrl}
          fallbackUrl={DEFAULT_RESUME_URL}
          downloadUrl={downloadUrl}
          filename={displayFilename}
          maxHeightClass="max-h-[65vh]"
        />
      </div>
    </Modal>
  );
};
