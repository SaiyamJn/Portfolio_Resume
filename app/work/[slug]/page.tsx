import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { picture } from '@/components/Cover';
import { Section } from '@/components/Section';
import s from '@/components/sections.module.css';
import { Footer } from '@/components/sections';
import { Stage } from '@/components/stage/Stage';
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
  /** Phone screens are shown together, and of the windows only the first one. */
  const first = shots[0].phone ? shots.length : 1;

  // Every picture in a row ends up the same height, whatever its shape.
  const pictures = (row: typeof shots) => (
    <ul className={c.pictures} data-phone={row[0].phone}>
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
    <>
      <main id="content">
        <section className={s.hero}>
          <div className={s.words}>
            <h1 data-reveal="words" data-state="in"><Words>{p.name}</Words></h1>
            <p className={s.lead}>{p.line}</p>
            {p.links.length > 0 && (
              <div className="actions">
                {p.links.map(({ label, href }, i) => (
                  <a key={href} className={i ? 'link' : 'button'} href={href} target="_blank" rel="noopener">{label}</a>
                ))}
              </div>
            )}
          </div>
          <figure className={s.figure}>
            <Stage shape={p.shape} alt={p.shapeAlt} className={s.seat} />
            <figcaption>{p.shapeNote}</figcaption>
          </figure>
        </section>

        <Section title="What it does" note={<p>{p.role}, {p.year}</p>}>
          <p className={s.statement} data-reveal="">{p.summary}</p>
          {pictures(shots.slice(0, first))}
          <ul className={`beads ${c.points}`} data-reveal="">
            {p.points.map((point) => <li key={point}>{point}</li>)}
          </ul>
          <dl className={s.table}><div data-reveal=""><dt>Built with</dt><dd>{p.stack.join(', ')}</dd></div></dl>
        </Section>

        {p.share && p.figures && (
          <Section title="How well it works" note={<p>{p.figuresNote}</p>}>
            <p className={s.statement} data-reveal="">{p.share.question}</p>
            <div className={c.results}>
              {p.share.results.map((r) => <Hundred key={r.label} {...r} />)}
              <dl className={c.figures}>
                {p.figures.map(({ value, label }) => (
                  <div key={value} data-reveal=""><dt>{value}</dt><dd>{label}</dd></div>
                ))}
              </dl>
            </div>
          </Section>
        )}

        <Section title="What I did" note={p.credits && <p>{p.credits}</p>}>
          <ul className={s.table}>
            {p.mine.map((line) => <li key={line} data-reveal="">{line}</li>)}
          </ul>
        </Section>

        <Section title="How it fits together">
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
        </Section>

        {shots.length > first && (
          <Section title="A closer look" note={p.shotsNote && <p>{p.shotsNote}</p>}>
            {pictures(shots.slice(first))}
          </Section>
        )}

        <Section title="Next project">
          <Link className={c.next} href={`/work/${next.slug}`} data-reveal="">
            <strong>{next.name}</strong> <span>{next.line}</span>
          </Link>
        </Section>
      </main>
      <Footer />
    </>
  );
}
