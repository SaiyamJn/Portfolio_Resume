'use client';

import { type CSSProperties, useState } from 'react';
import { projects, toolkit } from '@/content/site';
import { Form } from './Form';
import s from './sections.module.css';
import { Words } from './Words';

export function Toolkit() {
  const [slug, setSlug] = useState<string>();
  const [group, setGroup] = useState<number>();
  const project = projects.find((p) => p.slug === slug);
  const used = (skill: string) => !project || project.stack.includes(skill);

  const groups = toolkit.map((g, i) => ({ ...g, i }));
  const lit = group !== undefined ? [group] : project ? groups.filter((g) => g.skills.some(used)).map((g) => g.i) : [];
  const count = toolkit.flatMap((g) => g.skills).filter(used).length;

  return (
    <section id="toolkit" className={`wrap ${s.split} ${s.flip}`} data-ground="plum">
      <div className={s.side}>
        <Form shape="sphere" band={lit.length ? lit.join() : undefined} alt="A globe of dots cut into six bands, each in its own colour, one for each group of tools." className={s.sideForm} />
      </div>
      <div>
        <h2 className={s.title} data-reveal="words"><Words>Toolkit</Words></h2>
        <div data-reveal="">
          <div className={s.filter} role="group" aria-label="Show the tools used in one project">
            <button aria-pressed={!project} onClick={() => setSlug(undefined)}>Everything</button>
            {projects.map((p) => (
              <button key={p.slug} data-sheet={p.ground} aria-pressed={p.slug === slug} onClick={() => setSlug(p.slug)}>{p.name}</button>
            ))}
          </div>
          <p className={s.count} aria-live="polite">
            {project ? `${count} of these run in ${project.name}.` : 'Pick a project to see what it runs on.'}
          </p>
        </div>
        {/* The colours of the groups are those of the globe's bands. */}
        {groups.map((g) => (
          <div key={g.group} className={s.group} data-reveal="" style={{ '--ink': `var(--ink-${g.i})` } as CSSProperties} onPointerEnter={() => setGroup(g.i)} onPointerLeave={() => setGroup(undefined)}>
            <div className={`dotted ${s.rule}`} />
            <h3 className={s.small}>{g.group}</h3>
            <ul className={s.skills}>
              {g.skills.map((skill) => <li key={skill} data-off={used(skill) ? undefined : ''}>{skill}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
