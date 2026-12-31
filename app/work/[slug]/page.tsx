import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { picture } from '@/components/Cover';
import { Heading } from '@/components/Heading';
import s from '@/components/sections.module.css';
import { Stage } from '@/components/stage/Stage';
import { fit, Words } from '@/components/Words';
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

/** A hundred tests as a hundred beads. The hits are large, so it reads without colour too. */
function Hundred({ hits, label }: { hits: number; label: string }) {
  return (
    <figure data-reveal="beads">
      <svg viewBox="0 0 100 100" role="img" aria-label={`${hits} of 100 beads filled`}>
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
  /** Phone screens are shown together, and windows start with one across the whole panel. */
  const first = shots[0].phone ? shots.length : 1;

  // Every picture in a row ends up the same height, whatever its shape.
  const gallery = (row: typeof shots) => (
    <ul className={c.gallery} data-phone={row[0].phone}>
      {row.map(({ src, alt, caption, image }) => (
        <li key={src} style={{ flexGrow: image.width / image.height }}>
          <figure>
            <div className={c.print} data-reveal="open"><Image src={image} alt={alt} placeholder="blur" /></div>
            <figcaption>{caption}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );

  return (
    <main id="content">
      <section className={s.hero} data-ground="plum">
        <h1 className={s.name} style={fit(p.name)} data-reveal="words" data-state="in"><Words>{p.name}</Words></h1>
        <Stage shape={p.shape} alt={p.shapeAlt} className={s.heroSeat} />
        <p className={`${s.lead} ${c.lead}`}>{p.line}</p>
        <div className={s.now}>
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
      </section>

      <section data-ground="paper">
        <Heading title="What it does"><p>{p.summary}</p></Heading>
        {gallery(shots.slice(0, first))}
        <ul className={c.points}>
          {p.points.map((point) => <li key={point} data-reveal="">{point}</li>)}
        </ul>
        <dl className={c.stack} data-reveal="">
          <dt>Built with</dt>
          <dd>{p.stack.join(', ')}</dd>
        </dl>
      </section>

      {p.share && p.figures && (
        <section data-ground="lilac">
          <Heading title="How well it works"><p>{p.share.question}</p></Heading>
          <div className={c.results}>
            {p.share.results.map((r) => <Hundred key={r.label} {...r} />)}
            <dl className={c.figures}>
              {p.figures.map(({ value, label }) => (
                <div key={value} data-reveal=""><dt>{value}</dt><dd>{label}</dd></div>
              ))}
            </dl>
          </div>
          <p className={c.method} data-reveal="">{p.figuresNote}</p>
        </section>
      )}

      <section data-ground="paper">
        <Heading title="What I did">{p.credits && <p>{p.credits}</p>}</Heading>
        <ul className={c.mine}>
          {p.mine.map((line) => <li key={line} data-reveal="">{line}</li>)}
        </ul>
      </section>

      <section data-ground="plum">
        <Heading title="How it fits together" />
        <ol className={c.system}>
          {p.system.map(({ tier, nodes }) => (
            <li key={tier} data-reveal="">
              <h3>{tier}</h3>
              <ul>
                {nodes.map(([name, does]) => <li key={name}><strong>{name}</strong>{does}</li>)}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      {shots.length > first && (
        <section data-ground="paper">
          <Heading title="A closer look">{p.shotsNote && <p>{p.shotsNote}</p>}</Heading>
          {gallery(shots.slice(first))}
        </section>
      )}

      <section className={`${s.hero} ${c.next}`} data-ground="indigo">
        <h2 className={s.name} style={fit(next.name)} data-reveal="words">
          <Link href={`/work/${next.slug}`}><span className="visually-hidden">Next project: </span><Words>{next.name}</Words></Link>
        </h2>
        <Stage shape={next.shape} look="indigo" alt={next.shapeAlt} className={s.heroSeat} />
        <p className={`${s.lead} ${c.lead}`} data-reveal="">{next.line}</p>
        <div className={s.now} data-reveal="">
          <div className="actions">
            <Link className="button" href={`/work/${next.slug}`} aria-hidden="true" tabIndex={-1}>Next project</Link>
            <Link className="link" href="/#work">All projects</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
