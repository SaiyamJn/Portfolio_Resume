'use client';

import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { projects } from '@/content/site';
import { Form } from './Form';
import s from './sections.module.css';
import { setting } from './setting';
import { Words } from './Words';

/** One project at a time. Picking another one turns the dots into its shape. `screens` are in the order of `projects`. */
export function Projects({ screens }: { screens: StaticImageData[] }) {
  const [at, setAt] = useState(0);
  const { shape, shapeAlt, shapeNote } = projects[at];

  return (
    <>
      <div className={s.picks} role="group" aria-label="Choose a project">
        {projects.map((p, i) => (
          <button key={p.slug} aria-pressed={i === at} onClick={() => setAt(i)}>
            <Image src={screens[i]} alt="" />
            <span>{p.name}</span>
          </button>
        ))}
      </div>
      {projects.map((p, i) => (
        <article key={p.slug} className={s.project} hidden={i !== at}>
          <h3 className={s.projectName} style={setting(p.name)} data-reveal="words"><Words>{p.name}</Words></h3>
          <div className={s.copy} data-reveal="">
            <p className={s.line}>{p.line}</p>
            <ul className={s.points}>
              {p.points.map((point) => <li key={point}>{point}</li>)}
            </ul>
            <p className={s.meta}><strong>{p.role}, {p.year}.</strong> {p.stack.slice(0, 7).join(', ')}.</p>
            <div className="actions">
              <Link className="button" href={`/work/${p.slug}`} aria-label={`Case study: ${p.name}`}>Case study</Link>
              {p.links.map(({ label, href }) => (
                <a key={href} className="link" href={href} target="_blank" rel="noopener" aria-label={`${label}: ${p.name}`}>{label}</a>
              ))}
            </div>
          </div>
        </article>
      ))}
      <Form shape={shape} alt={shapeAlt} note={shapeNote} className={s.projectForm} />
    </>
  );
}
