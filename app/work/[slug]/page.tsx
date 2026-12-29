import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Form } from '@/components/Form';
import { picture } from '@/components/sections';
import s from '@/components/sections.module.css';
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
    <figure>
      <svg viewBox="0 0 100 100" role="img" aria-label={`${hits} of 100 dots filled`}>
        {Array.from({ length: 100 }, (_, i) => (
          <circle key={i} cx={(i % 10) * 10 + 5} cy={Math.floor(i / 10) * 10 + 5} r={i < hits ? 4.3 : 1.2} className={i < hits ? c.hit : undefined} />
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
            <Image src={image} alt={alt} placeholder="blur" sizes="(min-width: 900px) 90vw, 100vw" />
            <figcaption className={s.note}>{caption}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
  const first = p.shots[0]?.phone ? shots.length : 1;

  return (
    <main id="content">
      <section className={`wrap ${c.hero}`} data-ground="ink">
        <div className={c.head}>
          <h1 className={c.name}>{p.name}</h1>
          <p className={s.line}>{p.line}</p>
          {p.links.length > 0 && (
            <div className={`actions ${c.links}`}>
              {p.links.map(({ label, href }, i) => (
                <a key={href} className={i ? 'link' : 'button'} href={href} target="_blank" rel="noopener">{label}</a>
              ))}
            </div>
          )}
        </div>
        <Form shape={p.shape} alt={p.shapeAlt} note={p.shapeNote} className={c.form} />
      </section>

      <section className={`wrap ${c.body}`} data-ground="paper">
        <p className={c.summary}>{p.summary}</p>
        <div className={c.split}>
          <dl className={c.facts}>
            <div><dt>Role</dt><dd>{p.role}</dd></div>
            <div><dt>Year</dt><dd>{p.year}</dd></div>
            <div><dt>Built with</dt><dd>{p.stack.join(', ')}</dd></div>
          </dl>
          <ul className={s.points}>
            {p.points.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </div>

        {gallery(shots.slice(0, first))}

        {p.share && (
          <div className={c.split}>
            <h2 className={c.title}>{p.share.question}</h2>
            <div className={c.share}>
              {p.share.results.map((r) => <Hundred key={r.label} {...r} />)}
            </div>
          </div>
        )}
        {p.figures && (
          <dl className={c.figures}>
            {p.figures.map(({ value, label }) => (
              <div key={value}><dt>{value}</dt><dd>{label}</dd></div>
            ))}
          </dl>
        )}
        {p.figuresNote && <p className={c.method}>{p.figuresNote}</p>}

        <div className={c.split}>
          <h2 className={c.title}>What I did</h2>
          <ul className={c.mine}>
            {p.mine.map((line) => <li key={line}><div className={`dotted ${s.rule}`} />{line}</li>)}
          </ul>
        </div>

        <h2 className={c.title}>How it fits together</h2>
        <ol className={c.system}>
          {p.system.map(({ tier, nodes }) => (
            <li key={tier}>
              <h3 className={s.small}>{tier}</h3>
              <ul>
                {nodes.map(([name, does]) => <li key={name}><strong>{name}</strong>{does}</li>)}
              </ul>
            </li>
          ))}
        </ol>

        {gallery(shots.slice(first))}
        {(p.shotsNote || p.credits) && <p className={c.method}>{[p.credits, p.shotsNote].filter(Boolean).join(' ')}</p>}
      </section>

      <section className={`wrap ${c.next}`} data-ground="ink">
        <Link href={`/work/${next.slug}`} className={c.nextLink}>
          <span className={s.small}>Next project</span>
          <h2 className={c.name}>{next.name}</h2>
          <span className={s.line}>{next.line}</span>
        </Link>
        <Form shape={next.shape} alt={next.shapeAlt} className={c.form} />
      </section>
    </main>
  );
}
