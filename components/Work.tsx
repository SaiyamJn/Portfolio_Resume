'use client';

import Link from 'next/link';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { projects } from '@/content/site';
import s from './sections.module.css';
import { Stage } from './stage/Stage';
import { Words } from './Words';
import w from './work.module.css';

/** Five projects on one tile. The name under the pointer decides which, and the beads build something for it. */
export function Work({ covers }: { covers: ReactNode[] }) {
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState(false);
  const tile = useRef<HTMLDivElement>(null);
  /** A finger has no hover: the first tap shows a project, and the second one opens it. */
  const first = useRef(false);
  const project = projects[at];

  // Goes through the projects by itself while it is in view, until the reader picks one.
  useEffect(() => {
    if (picked || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let turn = 0;
    const sight = new IntersectionObserver(([{ isIntersecting }]) => {
      clearInterval(turn);
      if (isIntersecting) turn = window.setInterval(() => setAt((i) => (i + 1) % projects.length), 4500);
    }, { threshold: 0.6 });
    sight.observe(tile.current!);
    return () => {
      clearInterval(turn);
      sight.disconnect();
    };
  }, [picked]);

  const pick = (i: number) => {
    setAt(i);
    setPicked(true);
  };

  return (
    <section id="work" className={`${s.section} ${w.work}`}>
      <h2 data-reveal="words"><Words>Selected work</Words></h2>
      <ol className={`${s.names} ${w.list}`} data-reveal="">
        {projects.map(({ slug, name, line }, i) => (
          <li key={slug}>
            <Link
              href={`/work/${slug}`}
              data-on={i === at || undefined}
              onPointerMove={(e) => e.pointerType === 'mouse' && pick(i)}
              onPointerDown={(e) => (first.current = e.pointerType !== 'mouse' && i !== at)}
              onFocus={() => pick(i)}
              onClick={(e) => {
                if (first.current) e.preventDefault();
                first.current = false;
              }}
            >
              {name}<span className="visually-hidden">. {line}</span>
            </Link>
          </li>
        ))}
      </ol>
      <div className={w.now} aria-hidden="true" data-reveal="">
        <div key={project.slug}>
          <p className={w.line}>{project.line}</p>
          <p>{project.role}, {project.year}</p>
        </div>
        <Link className="link" href={`/work/${project.slug}`} tabIndex={-1}>Case study</Link>
      </div>
      <div className={w.show} data-reveal="">
        <div ref={tile} className={w.tile} aria-hidden="true" onPointerMove={(e) => e.pointerType === 'mouse' && setPicked(true)}>
          {covers.map((cover, i) => <Link key={projects[i].slug} href={`/work/${projects[i].slug}`} tabIndex={-1} data-on={i === at || undefined}>{cover}</Link>)}
        </div>
        <Stage shape={project.shape} soon={projects.map((p) => p.shape)} alt={project.shapeAlt} className={w.seat} />
      </div>
    </section>
  );
}
