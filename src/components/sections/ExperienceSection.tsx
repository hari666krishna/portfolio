import React from 'react';
import type { Experience } from '../../types/portfolio';
import { Reveal } from '../ui/Reveal';

interface ExperienceSectionProps {
  experiences: Experience[];
}

export const ExperienceSection: React.FC<ExperienceSectionProps> = ({ experiences }) => {
  return (
    <section
      id="experience"
      className="scroll-mt-16 border-b border-[#343434] bg-[#101010] py-16 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Left Editorial Header Column */}
          <div className="lg:col-span-4">
            <Reveal>
              <p className="font-mono text-xs text-[var(--color-accent)]">06. Curriculum Vitae</p>
              <h2
                className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#F4F0E8] sm:text-4xl lg:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                Experience
              </h2>
              <p className="mt-4 max-w-md text-sm leading-[1.75] text-[#A3A3A3]">
                Applied engineering work, academic machine learning development, and competitive
                problem-solving engagements.
              </p>
            </Reveal>
          </div>

          {/* Right Vertical Timeline Column */}
          <div className="lg:col-span-8">
            <div className="relative space-y-10 pl-6 before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-px before:bg-[#343434] sm:space-y-12 sm:pl-8">
              {experiences.map((exp, idx) => (
                <Reveal key={exp.id} delay={idx * 0.06}>
                  <article className="relative border border-[#343434] bg-[#191919]/60 p-5 sm:p-7">
                    <span
                      aria-hidden="true"
                      className="absolute -left-6 top-7 h-2.5 w-2.5 border border-[var(--color-accent)] bg-[#101010] sm:-left-8"
                    />
                    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                      <h3 className="font-serif text-xl font-normal leading-snug text-[#F4F0E8] sm:text-2xl">
                        {exp.role}
                      </h3>
                      <span className="shrink-0 font-mono text-xs text-[var(--color-accent)] tabular-nums">
                        {exp.duration}
                      </span>
                    </div>

                    <p className="mt-1.5 text-sm text-[#A3A3A3]">
                      {exp.organization}
                      {exp.location ? ` · ${exp.location}` : ''}
                    </p>

                    {exp.description && (
                      <p className="mt-4 text-sm leading-[1.75] text-[#D4CFC5]">
                        {exp.description}
                      </p>
                    )}

                    {exp.responsibilities.length > 0 && (
                      <ul className="mt-4 space-y-2.5 text-sm leading-[1.7] text-[#A3A3A3]">
                        {exp.responsibilities.map((item, i) => (
                          <li key={i} className="flex gap-3">
                            <span
                              className="mt-2 h-1 w-1 shrink-0 bg-[var(--color-accent)]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {exp.technologies.length > 0 && (
                      <p className="mt-5 border-t border-[#343434] pt-4 font-mono text-xs leading-relaxed text-[#A3A3A3]">
                        {exp.technologies.join('  ·  ')}
                      </p>
                    )}
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
