import React, { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Github } from 'lucide-react';
import type { Project } from '../../types/portfolio';
import { EditorialImage } from '../ui/EditorialImage';
import { Modal } from '../ui/Modal';
import { Reveal } from '../ui/Reveal';
import { safeHref } from '../../lib/api';

interface ProjectsSectionProps {
  projects: Project[];
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({ projects }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));
    return ['All', ...unique];
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  const selectedIndex = useMemo(() => {
    if (filtered.length === 0) return -1;
    const idx = filtered.findIndex((p) => p.id === selectedProjectId);
    return idx >= 0 ? idx : 0;
  }, [filtered, selectedProjectId]);

  const selectedProject = selectedIndex >= 0 ? filtered[selectedIndex] : null;

  const handleStep = (delta: number) => {
    if (filtered.length <= 1) return;
    const nextIdx = (selectedIndex + delta + filtered.length) % filtered.length;
    setSelectedProjectId(filtered[nextIdx].id);
  };

  return (
    <section
      id="projects"
      className="scroll-mt-16 border-b border-[#343434] bg-[#191919]/45 py-16 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-xs text-[var(--color-accent)]">03. Selected Work</p>
              <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h2
                  className="font-serif text-3xl font-normal tracking-tight text-[#F4F0E8] sm:text-4xl lg:text-5xl"
                  style={{ textWrap: 'balance' }}
                >
                  Projects
                </h2>
                <span className="font-mono text-xs text-[#7A7A7A] tabular-nums">
                  {String(filtered.length).padStart(2, '0')}{' '}
                  {filtered.length === 1 ? 'Work' : 'Works'}
                </span>
              </div>
            </div>

            {/* Interactive Category Filter Tabs */}
            {categories.length > 1 && (
              <div
                role="tablist"
                aria-label="Filter projects by category"
                className="flex flex-wrap items-center gap-1 border border-[#2A2A2A] bg-[#101010] p-1"
              >
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setSelectedCategory(cat);
                        setSelectedProjectId(null);
                      }}
                      className={`px-3.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-accent)] ${
                        active
                          ? 'bg-[var(--color-accent)] text-[#101010]'
                          : 'text-[#A3A3A3] hover:text-[#F4F0E8]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </Reveal>

        {filtered.length === 0 ? (
          <div className="mt-12 border border-[#2A2A2A] bg-[#101010] p-12 text-center">
            <p className="font-serif text-xl text-[#F4F0E8]">
              No published projects in this category yet.
            </p>
          </div>
        ) : (
          <Reveal delay={0.05}>
            <div className="mt-12 grid grid-cols-1 border border-[#2A2A2A] bg-[#101010] lg:grid-cols-12">
              {/* Left Column: Curated Numbered Project Index */}
              <div className="flex flex-col border-b border-[#2A2A2A] lg:col-span-5 lg:border-b-0 lg:border-r">
                <div className="flex items-center justify-between border-b border-[#242424] px-5 py-4 sm:px-6">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A7A7A]">
                    Archive Index
                  </span>
                  <span className="font-mono text-[11px] text-[#7A7A7A] tabular-nums">
                    {String(selectedIndex + 1).padStart(2, '0')} /{' '}
                    {String(filtered.length).padStart(2, '0')}
                  </span>
                </div>

                <div
                  aria-label="Select a project to inspect"
                  className="divide-y divide-[#222222]"
                >
                  {filtered.map((project, index) => {
                    const isSelected = selectedProject?.id === project.id;
                    return (
                      <button
                        key={project.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedProjectId(project.id)}
                        className={`group flex w-full items-start justify-between gap-4 px-5 py-5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[var(--color-accent)] sm:px-6 sm:py-6 ${
                          isSelected ? 'bg-[#1A1A1A]' : 'bg-transparent hover:bg-[#151515]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-xs">
                            <span
                              className={`tabular-nums transition-colors ${
                                isSelected
                                  ? 'text-[var(--color-accent)]'
                                  : 'text-[#6E6E6E] group-hover:text-[#A3A3A3]'
                              }`}
                            >
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            <span aria-hidden="true" className="text-[#444444]">
                              /
                            </span>
                            <span
                              className={
                                isSelected ? 'text-[#D4CFC5]' : 'text-[#8C8C8C]'
                              }
                            >
                              {project.category}
                            </span>
                            <span aria-hidden="true" className="text-[#444444]">
                              ·
                            </span>
                            <span className="text-[#7A7A7A] tabular-nums">{project.year}</span>
                            {project.featured && (
                              <>
                                <span aria-hidden="true" className="text-[#444444]">
                                  ·
                                </span>
                                <span className="text-[var(--color-accent)]">Featured</span>
                              </>
                            )}
                          </div>

                          <h3
                            className={`mt-2.5 font-serif text-lg font-normal leading-snug transition-colors sm:text-xl ${
                              isSelected
                                ? 'text-[#F4F0E8]'
                                : 'text-[#C8C3BA] group-hover:text-[#F4F0E8]'
                            }`}
                          >
                            {project.title}
                          </h3>

                          {project.technologies.length > 0 && (
                            <p className="mt-2 truncate font-mono text-[11px] text-[#7A7A7A]">
                              {project.technologies.slice(0, 4).join(' · ')}
                              {project.technologies.length > 4
                                ? ` · +${project.technologies.length - 4}`
                                : ''}
                            </p>
                          )}
                        </div>

                        <ArrowRight
                          className={`mt-1 h-4 w-4 shrink-0 transition-transform duration-150 ${
                            isSelected
                              ? 'translate-x-0 text-[var(--color-accent)] opacity-100'
                              : '-translate-x-1 text-[#7A7A7A] opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Active Project Monograph Dossier */}
              {selectedProject && (
                <article
                  key={selectedProject.id}
                  className="flex flex-col justify-between bg-[#151515] lg:col-span-7"
                >
                  <div>
                    {/* Dossier Header Strip */}
                    <div className="flex items-center justify-between gap-4 border-b border-[#242424] px-5 py-3.5 sm:px-8">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#A3A3A3]">
                        <span className="text-[var(--color-accent)]">
                          {selectedProject.category}
                        </span>
                        <span aria-hidden="true" className="text-[#444444]">
                          ·
                        </span>
                        <span className="tabular-nums">{selectedProject.year}</span>
                        {selectedProject.featured && (
                          <>
                            <span aria-hidden="true" className="text-[#444444]">
                              ·
                            </span>
                            <span className="text-[#F4F0E8]">Featured</span>
                          </>
                        )}
                      </div>

                      {filtered.length > 1 && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleStep(-1)}
                            aria-label="Previous project"
                            className="inline-flex h-9 w-9 items-center justify-center border border-[#2A2A2A] bg-[#101010] text-[#A3A3A3] transition-colors duration-150 hover:border-[#4A4A4A] hover:text-[#F4F0E8] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-accent)]"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStep(1)}
                            aria-label="Next project"
                            className="inline-flex h-9 w-9 items-center justify-center border border-[#2A2A2A] bg-[#101010] text-[#A3A3A3] transition-colors duration-150 hover:border-[#4A4A4A] hover:text-[#F4F0E8] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-accent)]"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Dossier Content */}
                    <div className="p-6 sm:p-8 lg:p-10">
                      {selectedProject.coverImageUrl && (
                        <button
                          type="button"
                          data-cursor="view"
                          onClick={() => setActiveProject(selectedProject)}
                          className="group relative mb-8 block w-full overflow-hidden border border-[#2A2A2A] bg-[#101010] text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-accent)]"
                        >
                          <EditorialImage
                            src={selectedProject.coverImageUrl}
                            alt={selectedProject.title}
                            fallbackTitle={selectedProject.title}
                            aspectClass="aspect-[16/9]"
                            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                          />
                        </button>
                      )}

                      <h3
                        className="font-serif text-2xl font-normal leading-[1.22] text-[#F4F0E8] sm:text-3xl lg:text-[2.1rem]"
                        style={{ textWrap: 'balance' }}
                      >
                        {selectedProject.title}
                      </h3>

                      <p className="mt-4 font-serif text-base italic leading-relaxed text-[#D4CFC5] sm:text-lg">
                        {selectedProject.summary}
                      </p>

                      {selectedProject.description && (
                        <p className="mt-6 whitespace-pre-line text-sm leading-[1.8] text-[#A3A3A3] sm:text-[15px]">
                          {selectedProject.description}
                        </p>
                      )}

                      {selectedProject.technologies.length > 0 && (
                        <div className="mt-8 border-t border-[#262626] pt-6">
                          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A7A7A]">
                            Stack &amp; Methods
                          </p>
                          <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 font-mono text-xs text-[#E5E0D5]">
                            {selectedProject.technologies.map((tech, idx) => (
                              <React.Fragment key={`${tech}-${idx}`}>
                                {idx > 0 && (
                                  <span aria-hidden="true" className="text-[#4A4A4A]">
                                    ·
                                  </span>
                                )}
                                <span>{tech}</span>
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Dossier Action Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#242424] bg-[#101010]/70 px-6 py-5 sm:px-8">
                    <button
                      type="button"
                      onClick={() => setActiveProject(selectedProject)}
                      className="inline-flex h-10 items-center gap-2 bg-[var(--color-accent)] px-4 text-xs font-medium text-[#101010] transition-opacity duration-150 hover:opacity-90 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F4F0E8]"
                    >
                      <span>Open Case Study</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>

                    <div className="flex flex-wrap items-center gap-5">
                      {safeHref(selectedProject.liveUrl) && (
                        <a
                          href={safeHref(selectedProject.liveUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm text-[#D4CFC5] transition-colors duration-150 hover:text-[var(--color-accent)] whitespace-nowrap shrink-0"
                        >
                          <span>Live Demo</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}

                      {safeHref(selectedProject.githubUrl) && (
                        <a
                          href={safeHref(selectedProject.githubUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm text-[#D4CFC5] transition-colors duration-150 hover:text-[var(--color-accent)] whitespace-nowrap shrink-0"
                        >
                          <Github className="h-3.5 w-3.5" />
                          <span>Repository</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              )}
            </div>
          </Reveal>
        )}
      </div>

      {/* Project Monograph Detail Modal */}
      <Modal
        open={Boolean(activeProject)}
        onClose={() => setActiveProject(null)}
        title={activeProject?.title || ''}
        subtitle={
          activeProject ? `${activeProject.category} · ${activeProject.year}` : undefined
        }
        maxWidthClass="max-w-3xl"
      >
        {activeProject && (
          <div className="space-y-6">
            {activeProject.coverImageUrl && (
              <div className="aspect-[16/10] overflow-hidden border border-[#343434] bg-[#101010]">
                <EditorialImage
                  src={activeProject.coverImageUrl}
                  alt={activeProject.title}
                  fallbackTitle={activeProject.title}
                  aspectClass="aspect-[16/10]"
                />
              </div>
            )}

            <p className="font-serif text-lg leading-relaxed text-[#F4F0E8]">
              {activeProject.summary}
            </p>

            <div className="border-t border-[#343434] pt-5">
              <p className="whitespace-pre-line text-sm leading-[1.8] text-[#A3A3A3]">
                {activeProject.description}
              </p>
            </div>

            {activeProject.technologies.length > 0 && (
              <div className="border-t border-[#343434] pt-5">
                <p className="font-mono text-xs text-[#A3A3A3]">Stack &amp; Architecture</p>
                <p className="mt-2 font-mono text-xs text-[#F4F0E8]">
                  {activeProject.technologies.join('  ·  ')}
                </p>
              </div>
            )}

            {(safeHref(activeProject.liveUrl) || safeHref(activeProject.githubUrl)) && (
              <div className="flex flex-wrap items-center gap-4 border-t border-[#343434] pt-5">
                {safeHref(activeProject.liveUrl) && (
                  <a
                    href={safeHref(activeProject.liveUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 bg-[var(--color-accent)] px-5 text-sm font-medium text-[#101010] transition-opacity hover:opacity-90"
                  >
                    <span>Visit Live Project</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
                {safeHref(activeProject.githubUrl) && (
                  <a
                    href={safeHref(activeProject.githubUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 border border-[#343434] px-5 text-sm text-[#F4F0E8] transition-colors hover:border-[#F4F0E8]"
                  >
                    <Github className="h-4 w-4" />
                    <span>View Source Code</span>
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </section>
  );
};
