import React, { useMemo } from 'react';
import type { Skill } from '../../types/portfolio';
import { Reveal } from '../ui/Reveal';
import { SkillIcon } from '../ui/SkillIcon';

interface SkillsSectionProps {
  skills: Skill[];
}

const CATEGORY_ORDER = [
  'Programming Languages',
  'Frontend',
  'Backend',
  'Databases',
  'Frameworks',
  'Developer Tools',
];

export const SkillsSection: React.FC<SkillsSectionProps> = ({ skills }) => {
  const grouped = useMemo(() => {
    const map = new Map<string, Skill[]>();
    for (const skill of skills) {
      const list = map.get(skill.category) || [];
      list.push(skill);
      map.set(skill.category, list);
    }
    const orderedKeys = [
      ...CATEGORY_ORDER.filter((c) => map.has(c)),
      ...Array.from(map.keys()).filter((c) => !CATEGORY_ORDER.includes(c)),
    ];
    return orderedKeys.map((category) => ({
      category,
      items: map.get(category) || [],
    }));
  }, [skills]);

  return (
    <section
      id="skills"
      className="scroll-mt-16 border-b border-[#343434] bg-[#101010] py-16 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-[var(--color-accent)]">02. Technical Index</p>
            <h2
              className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#F4F0E8] sm:text-4xl lg:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              Skills
            </h2>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-14 sm:gap-8 md:grid-cols-2 lg:grid-cols-3">
          {grouped.map((group, idx) => (
            <Reveal key={group.category} delay={idx * 0.05}>
              <div className="flex h-full flex-col border border-[#343434] bg-[#1E1E1E] p-5 sm:p-7">
                <div className="flex items-baseline justify-between border-b border-[#343434] pb-4">
                  <h3 className="font-serif text-xl font-normal text-[#F4F0E8]">
                    {group.category}
                  </h3>
                  <span className="font-mono text-xs text-[#A3A3A3] tabular-nums">
                    {String(group.items.length).padStart(2, '0')}
                  </span>
                </div>

                <ul className="mt-5 space-y-4">
                  {group.items.map((skill) => (
                    <li key={skill.id} className="space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2.5 text-sm text-[#F4F0E8]">
                          <SkillIcon
                            name={skill.icon}
                            className="h-4 w-4 text-[var(--color-accent)]"
                          />
                          <span>{skill.name}</span>
                        </span>
                        <span className="font-mono text-xs text-[#A3A3A3] tabular-nums">
                          {skill.proficiency}%
                        </span>
                      </div>
                      <div
                        className="h-px w-full bg-[#343434]"
                        aria-hidden="true"
                      >
                        <div
                          className="h-px bg-[var(--color-accent)]"
                          style={{ width: `${Math.max(0, Math.min(100, skill.proficiency))}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
