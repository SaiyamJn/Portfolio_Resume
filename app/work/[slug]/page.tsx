import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Form } from '@/components/Form';
import { picture, setting } from '@/components/sections';
import s from '@/components/sections.module.css';
import { Words } from '@/components/Words';
import { projects, social } from '@/content/site';
import c from './case.module.css';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { name, line, summary } = projects.find((p) => p.slug === slug)!;
  return { title: name, description: `${line} ${summary}`, openGraph: { type: 'article', title: name, description: line, images: [social] } };
}

/** A hundred tests as a hundred dots. The hits are large, so it reads without colour too. */
function Hundred({ hits, label }: { hits: number; label: string }) {
  return (
    <figure data-reveal="dots">
      <svg viewBox="0 0 100 100" role="img" aria-label={`${hits} of 100 dots filled`}>
        {Array.from({ length: 100 }, (_, i) => (
          <circle key={i} cx={(i % 10) * 10 + 5} cy={Math.floor(i / 10) * 10 + 5} r={i < hits ? 4.3 : 1.2} className={i < hits ? c.hit : undefined} style={i < hits ? { '--n': i } as CSSProperties : undefined} />
        ))}
      </svg>
      <figcaption><strong>{hits}%</strong> {label}</figcaption>
    </figure>
  );
}

export default async function Case({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  const p = projects[index];
  const next = projects[(index + 1) % projects.length];
  const shots = await Promise.all(p.shots.map(async (shot) => ({ ...shot, image: await picture(shot.src) })));

  // Every picture in a row ends up the same height, whatever its shape.
  const gallery = (row: typeof shots) => row.length > 0 && (
    <ul className={c.gallery} data-phone={row[0].phone}>
      {row.map(({ src, alt, caption, image }) => (
        <li key={src} style={{ flexGrow: image.width / image.height }}>
          <figure>
            <div className={c.print} data-reveal="print"><Image src={image} alt={alt} placeholder="blur" sizes="(min-width: 900px) 90vw, 100vw" /></div>
            <figcaption>{caption}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
  const first = p.shots[0]?.phone ? shots.length : 1;

  return (
    <main id="content">
      {/* The same sheet as on the home page, so a project opens where it stood. */}
      <section className={`wrap ${s.project}`} data-ground={p.ground}>
        <h1 className={s.projectName} style={setting(p.name)} data-reveal="words" data-state="in"><Words>{p.name}</Words></h1>
        <div className={`${s.copy} ${c.head}`}>
          <p className={s.line}>{p.line}</p>
          <dl className={c.facts}>
            <div><dt>Role</dt><dd>{p.role}</dd></div>
            <div><dt>Year</dt><dd>{p.year}</dd></div>
          </dl>
          {p.links.length > 0 && (
            <div className="actions">
              {p.links.map(({ label, href }, i) => (
                <a key={href} className={i ? 'link' : 'button'} href={href} target="_blank" rel="noopener">{label}</a>
              ))}
            </div>
          )}
        </div>
        <Form shape={p.shape} alt={p.shapeAlt} note={p.shapeNote} className={s.projectForm} />
      </section>

      <section className={`wrap ${c.body}`} data-ground="blush" data-tint={p.ground}>
        <p className={c.summary} data-reveal="">{p.summary}</p>
        <div className={c.split}>
          <div data-reveal="">
            <h2 className={s.small}>Built with</h2>
            <p className={c.stack}>{p.stack.join(', ')}</p>
          </div>
          <ul className={s.points} data-reveal="">
            {p.points.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </div>

        {gallery(shots.slice(0, first))}

        {p.share && (
          <div className={c.split}>
            <h2 className={c.title} data-reveal="words"><Words>{p.share.question}</Words></h2>
            <div className={c.share}>
              {p.share.results.map((r) => <Hundred key={r.label} {...r} />)}
            </div>
          </div>
        )}
        {p.figures && (
          <dl className={c.figures}>
            {p.figures.map(({ value, label }) => (
              <div key={value}><dt data-reveal="words"><Words>{value}</Words></dt><dd data-reveal="">{label}</dd></div>
            ))}
          </dl>
        )}
        {p.figuresNote && <p className={c.method} data-reveal="">{p.figuresNote}</p>}

        <div className={c.split}>
          <h2 className={c.title} data-reveal="words"><Words>What I did</Words></h2>
          <ul className={c.mine}>
            {p.mine.map((line) => (
              <li key={line} data-reveal="">
                <div className={`dotted ${s.rule}`} />
                <p>{line}</p>
              </li>
            ))}
          </ul>
        </div>

        <h2 className={c.title} data-reveal="words"><Words>How it fits together</Words></h2>
        <ol className={c.system}>
          {p.system.map(({ tier, nodes }, i) => (
            <li key={tier} style={{ '--deep': (i + 1) / p.system.length } as CSSProperties} data-reveal="">
              <h3>{tier}</h3>
              <ul>
                {nodes.map(([name, does]) => <li key={name}><strong>{name}</strong>{does}</li>)}
              </ul>
            </li>
          ))}
        </ol>

        {gallery(shots.slice(first))}
        {(p.shotsNote || p.credits) && <p className={c.method}>{[p.credits, p.shotsNote].filter(Boolean).join(' ')}</p>}
      </section>

      <section className={`wrap ${s.project}`} data-ground={next.ground}>
        <h2 className={s.projectName} style={setting(next.name)} data-reveal="words">
          <Link href={`/work/${next.slug}`}><span className="visually-hidden">Next project: </span><Words>{next.name}</Words></Link>
        </h2>
        <div className={s.copy} data-reveal="">
          <p className={s.line}>{next.line}</p>
          <div className={`actions ${c.go}`}>
            <Link className="button" href={`/work/${next.slug}`} aria-hidden="true" tabIndex={-1}>Next project</Link>
          </div>
        </div>
        <Form shape={next.shape} alt={next.shapeAlt} className={s.projectForm} />
      </section>
    </main>
  );
}
