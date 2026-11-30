import React, { useState } from 'react';
import { ArrowUpRight, FileText } from 'lucide-react';
import type { Achievement, Certification } from '../../types/portfolio';
import { EditorialImage } from '../ui/EditorialImage';
import { Modal } from '../ui/Modal';
import { PdfCanvasViewer } from '../ui/PdfCanvasViewer';
import { Reveal } from '../ui/Reveal';
import { safeHref } from '../../lib/api';

interface CertificationsAchievementsProps {
  certifications: Certification[];
  achievements: Achievement[];
}

export const CertificationsAchievementsSection: React.FC<CertificationsAchievementsProps> = ({
  certifications,
  achievements,
}) => {
  const [previewCert, setPreviewCert] = useState<Certification | null>(null);

  return (
    <>
      {/* 04. Standalone Certifications Section (always visible, managed in Admin -> Certifications) */}
      <section
        id="certifications"
        className="scroll-mt-16 border-b border-[#343434] bg-[#101010] py-16 sm:py-24 lg:py-32"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <Reveal>
            <div className="max-w-2xl">
              <p className="font-mono text-xs text-[var(--color-accent)]">04. Credentials</p>
              <h2
                className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#F4F0E8] sm:text-4xl lg:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                Certifications &amp; Verifications
              </h2>
            </div>
          </Reveal>

          {certifications.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-12 sm:gap-8 md:grid-cols-2 lg:grid-cols-3">
              {certifications.map((cert, idx) => (
                <Reveal key={cert.id} delay={idx * 0.06}>
                  <article className="flex h-full flex-col border border-[#343434] bg-[#1E1E1E]">
                    {cert.mediaUrl && (
                      <button
                        type="button"
                        data-cursor="view"
                        onClick={() => setPreviewCert(cert)}
                        className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#343434] bg-[#101010] text-left"
                      >
                        {cert.mediaType === 'pdf' ? (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#A3A3A3]">
                            <FileText className="h-8 w-8 text-[var(--color-accent)]" />
                            <span className="font-mono text-xs">View Certificate PDF</span>
                          </div>
                        ) : (
                          <EditorialImage
                            src={cert.mediaUrl}
                            alt={cert.name}
                            fallbackTitle={cert.issuer}
                            aspectClass="aspect-[16/10]"
                            className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                          />
                        )}
                      </button>
                    )}

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="flex items-center gap-2 font-mono text-xs text-[#A3A3A3]">
                          <span className="text-[var(--color-accent)]">{cert.issuer}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{cert.issueDate}</span>
                        </div>
                        <h3 className="mt-3 font-serif text-xl font-normal leading-snug text-[#F4F0E8]">
                          {cert.name}
                        </h3>
                        {cert.credentialId && (
                          <p className="mt-3 font-mono text-xs text-[#A3A3A3]">
                            ID: {cert.credentialId}
                          </p>
                        )}
                      </div>

                      <div className="mt-6 flex items-center gap-4 border-t border-[#343434] pt-4 text-xs">
                        {cert.mediaUrl && (
                          <button
                            type="button"
                            onClick={() => setPreviewCert(cert)}
                            className="font-medium text-[#F4F0E8] transition-colors hover:text-[var(--color-accent)]"
                          >
                            Preview
                          </button>
                        )}
                        {safeHref(cert.credentialUrl) && (
                          <a
                            href={safeHref(cert.credentialUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#A3A3A3] transition-colors hover:text-[#F4F0E8]"
                          >
                            <span>Verify Credential</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal delay={0.05}>
              <div className="mt-10 border border-[#262626] bg-[#141414] p-7 sm:mt-12 sm:p-10">
                <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#7A7A7A]">
                  VERIFIED CREDENTIALS
                </p>
                <p className="mt-4 max-w-xl text-sm leading-[1.75] text-[#A3A3A3]">
                  Verified certifications, badges, and downloadable credentials will appear here as
                  they are added.
                </p>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* 05. Standalone Achievements Section */}
      <section
        id="achievements"
        className="scroll-mt-16 border-b border-[#343434] bg-[#191919]/45 py-16 sm:py-24 lg:py-32"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <Reveal>
            <div className="max-w-2xl">
              <p className="font-mono text-xs text-[var(--color-accent)]">05. Recognition</p>
              <h2
                className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#F4F0E8] sm:text-4xl lg:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                Achievements
              </h2>
            </div>
          </Reveal>

          <div className="mt-10 divide-y divide-[#343434] border-y border-[#343434]">
            {achievements.map((ach, idx) => (
              <Reveal key={ach.id} delay={idx * 0.04}>
                <article className="grid grid-cols-1 gap-3 py-6 md:grid-cols-12 md:items-baseline md:gap-6 md:py-7">
                  <div className="font-mono text-xs text-[#A3A3A3] md:col-span-3">
                    <span className="text-[var(--color-accent)]">{ach.category}</span>
                    <span className="mx-2" aria-hidden="true">/</span>
                    <span className="tabular-nums">{ach.date}</span>
                  </div>
                  <div className="md:col-span-4">
                    <h3 className="font-serif text-lg font-normal text-[#F4F0E8] sm:text-xl">
                      {ach.title}
                    </h3>
                    {ach.organization && (
                      <p className="mt-1 text-xs text-[#A3A3A3]">{ach.organization}</p>
                    )}
                  </div>
                  <div className="md:col-span-5">
                    <p className="text-sm leading-relaxed text-[#A3A3A3]">{ach.description}</p>
                    {safeHref(ach.linkUrl) && (
                      <a
                        href={safeHref(ach.linkUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2.5 inline-flex items-center gap-1 text-xs text-[#F4F0E8] transition-colors hover:text-[var(--color-accent)]"
                      >
                        <span>Reference</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Certificate Media Preview Modal */}
      <Modal
        open={Boolean(previewCert)}
        onClose={() => setPreviewCert(null)}
        title={previewCert?.name || ''}
        subtitle={
          previewCert ? `${previewCert.issuer} · Issued ${previewCert.issueDate}` : undefined
        }
        maxWidthClass="max-w-3xl"
      >
        {previewCert && (
          <div className="space-y-5">
            {previewCert.mediaType === 'pdf' ? (
              <PdfCanvasViewer
                url={safeHref(previewCert.mediaUrl) || ''}
                filename={`${previewCert.name}.pdf`}
                maxHeightClass="max-h-[62vh]"
              />
            ) : (
              <div className="overflow-hidden border border-[#343434] bg-[#101010]">
                <EditorialImage
                  src={previewCert.mediaUrl}
                  alt={previewCert.name}
                  aspectClass="aspect-[16/10]"
                />
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#A3A3A3]">
              <span>Credential ID: {previewCert.credentialId || 'Verified'}</span>
              {safeHref(previewCert.credentialUrl) && (
                <a
                  href={safeHref(previewCert.credentialUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#F4F0E8] underline underline-offset-4 hover:text-[var(--color-accent)]"
                >
                  <span>Open Official Verification</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};
