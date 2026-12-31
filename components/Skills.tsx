'use client';

import { useState } from 'react';
import { projects, toolkit } from '@/content/site';
import { Heading } from './Heading';
import s from './skills.module.css';
import { Stage } from './stage/Stage';

/** The globe has one band for every group. The bands of the project that is picked, or the group under the pointer, light up. */
export function Skills() {
  const [slug, setSlug] = useState<string>();
  const [over, setOver] = useState<number>();
  const project = projects.find((p) => p.slug === slug);
  const used = (skill: string) => !project || project.stack.includes(skill);
  const lit = over !== undefined ? [over] : project ? toolkit.flatMap((g, i) => (g.skills.some(used) ? [i] : [])) : [];
  const count = toolkit.flatMap((g) => g.skills).filter(used).length;

  return (
    <section id="skills" data-ground="plum">
      <Heading title="Skills"><p aria-live="polite">{project ? `${count} of these run in ${project.name}.` : 'Pick a project to see what it runs on.'}</p></Heading>
      <div className={s.skills}>
        <div>
          <div className={s.filter} role="group" aria-label="Show the skills used in one project" data-reveal="">
            <button aria-pressed={!project} onClick={() => setSlug(undefined)}>Everything</button>
            {projects.map((p) => (
              <button key={p.slug} aria-pressed={p.slug === slug} onClick={() => setSlug(p.slug)}>{p.name}</button>
            ))}
          </div>
          <div className={s.groups}>
            {toolkit.map((g, i) => (
              <div key={g.group} className={s.group} data-reveal="" onPointerEnter={() => setOver(i)} onPointerLeave={() => setOver(undefined)}>
                <h3>{g.group}</h3>
                <ul>
                  {g.skills.map((skill) => <li key={skill} data-off={used(skill) ? undefined : ''}>{skill}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <Stage shape="sphere" bands={lit.map((i) => i + 1)} alt="A globe of pearl beads cut into six bands, one for each group of skills." className={s.seat} />
      </div>
    </section>
  );
}
