import React from 'react';
import type { Education } from '../../types/portfolio';
import { Reveal } from '../ui/Reveal';

interface EducationSectionProps {
  education: Education[];
}

export const EducationSection: React.FC<EducationSectionProps> = ({ education }) => {
  return (
    <section
      id="education"
      className="scroll-mt-16 border-b border-[#343434] bg-[#191919]/45 py-16 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-[var(--color-accent)]">07. Academic Record</p>
            <h2
              className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#F4F0E8] sm:text-4xl lg:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              Education
            </h2>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-14 sm:gap-8 md:grid-cols-2">
          {education.map((edu, idx) => (
            <Reveal key={edu.id} delay={idx * 0.08}>
              <article className="flex h-full flex-col justify-between border border-[#343434] bg-[#1E1E1E] p-5 sm:p-8">
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-mono text-xs text-[var(--color-accent)] tabular-nums">
                      {edu.graduationYear}
                    </span>
                    {edu.gpa && (
                      <span className="font-mono text-xs text-[#F4F0E8] tabular-nums">
                        {edu.gpa}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 font-serif text-xl font-normal leading-snug text-[#F4F0E8] sm:text-2xl">
                    {edu.institution}
                  </h3>

                  <p className="mt-2 text-sm text-[#F4F0E8]">{edu.degree}</p>
                  {edu.specialization && (
                    <p className="mt-1 text-sm leading-relaxed text-[#A3A3A3]">
                      Specialization: {edu.specialization}
                    </p>
                  )}
                </div>

                {edu.achievements.length > 0 && (
                  <div className="mt-6 border-t border-[#343434] pt-5">
                    <p className="font-mono text-xs text-[#A3A3A3]">Academic Distinctions</p>
                    <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#A3A3A3]">
                      {edu.achievements.map((ach, i) => (
                        <li key={i} className="flex gap-2.5">
                          <span
                            className="mt-2 h-1 w-1 shrink-0 bg-[var(--color-accent)]"
                            aria-hidden="true"
                          />
                          <span>{ach}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
