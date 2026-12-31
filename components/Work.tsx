'use client';

import Link from 'next/link';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { projects } from '@/content/site';
import { Heading } from './Heading';
import { Stage } from './stage/Stage';
import w from './work.module.css';

/**
 * A stage that stays, and five projects that pass by it. The beads build whatever is in the middle of the window.
 * On a narrow screen the stage does not stay, so there it goes through the projects by itself.
 */
export function Work({ covers }: { covers: ReactNode[] }) {
  const [at, setAt] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const project = projects[at];

  useEffect(() => {
    const wide = matchMedia('(min-width: 900px)');
    let stop = () => {};
    const start = () => {
      stop();
      if (!wide.matches) {
        const turn = setInterval(() => setAt((i) => (i + 1) % projects.length), 4200);
        stop = () => clearInterval(turn);
        return;
      }
      const middle = new IntersectionObserver(
        (entries) => entries.forEach(({ isIntersecting, target }) => isIntersecting && setAt([...list.current!.children].indexOf(target))),
        { rootMargin: '-50% 0px -50% 0px' },
      );
      for (const article of list.current!.children) middle.observe(article);
      stop = () => middle.disconnect();
    };
    start();
    wide.addEventListener('change', start);
    return () => {
      stop();
      wide.removeEventListener('change', start);
    };
  }, []);

  return (
    <section id="work" className={w.work}>
      <div className={w.stage} data-ground="plum">
        <Heading title="Selected work" />
        <Stage shape={project.shape} soon={projects.map((p) => p.shape)} alt={project.shapeAlt} className={w.seat} />
        <nav className={w.index} aria-label="Projects">
          <ol>
            {projects.map(({ slug, name }, i) => (
              <li key={slug}><a href={`#${slug}`} aria-current={i === at ? 'true' : undefined}>{name}</a></li>
            ))}
          </ol>
        </nav>
        <p key={project.slug} className={w.note}>{project.shapeNote}</p>
      </div>
      <div ref={list} className={w.list} data-ground="paper">
        {projects.map((p, i) => (
          <article key={p.slug} id={p.slug} className={w.project}>
            <Link href={`/work/${p.slug}`} className={w.coverLink} aria-hidden="true" tabIndex={-1} data-reveal="open">{covers[i]}</Link>
            <h3 className={w.name} data-reveal="">{p.name}</h3>
            <p className={w.line} data-reveal="">{p.line}</p>
            <ul className={`beads ${w.points}`} data-reveal="">
              {p.points.map((point) => <li key={point}>{point}</li>)}
            </ul>
            <dl className={w.facts} data-reveal="">
              <div><dt>Role</dt><dd>{p.role}</dd></div>
              <div><dt>Year</dt><dd>{p.year}</dd></div>
              <div><dt>Built with</dt><dd>{p.stack.slice(0, 6).join(', ')}</dd></div>
            </dl>
            <div className="actions" data-reveal="">
              <Link className="button" href={`/work/${p.slug}`} aria-label={`Case study: ${p.name}`}>Case study</Link>
              {p.links.map(({ label, href }) => (
                <a key={href} className="link" href={href} target="_blank" rel="noopener" aria-label={`${label}: ${p.name}`}>{label}</a>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
