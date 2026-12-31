'use client';

import { useState } from 'react';
import { projects, toolkit } from '@/content/site';
import { Section } from './Section';
import s from './sections.module.css';

/** Pointing at a project picks out what it runs on. A click keeps it that way. */
export function Skills() {
  const [over, setOver] = useState<string>();
  const [kept, setKept] = useState<string>();
  const project = projects.find((p) => p.slug === (over ?? kept));

  return (
    <Section
      id="skills"
      title="Skills"
      note={
        <>
          <p>Pick a project to see what it runs on.</p>
          <p className="visually-hidden" aria-live="polite">{kept && projects.find((p) => p.slug === kept)!.stack.join(', ')}</p>
          <ul className={s.names} onPointerLeave={() => setOver(undefined)}>
            {projects.map(({ slug, name }) => (
              <li key={slug}>
                <button
                  data-on={slug === project?.slug || undefined}
                  aria-pressed={slug === kept}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(slug)}
                  onClick={() => setKept(slug === kept ? undefined : slug)}
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </>
      }
    >
      <dl className={s.table} data-picking={project ? '' : undefined}>
        {toolkit.map(({ group, skills }) => (
          <div key={group} data-reveal="">
            <dt>{group}</dt>
            <dd>
              <ul className={s.skills}>
                {skills.map((skill) => <li key={skill} data-used={project?.stack.includes(skill) || undefined}>{skill}</li>)}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
