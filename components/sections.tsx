import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { certificates, courses, education, experience, person, posters, projects, recognition } from '@/content/site';
import { Certificates } from './Certificates';
import { CopyEmail } from './CopyEmail';
import { Form } from './Form';
import s from './sections.module.css';
import { Words } from './Words';

const resume = `${process.env.NEXT_PUBLIC_BASE_PATH}${person.resume}`;

export async function picture(file: string): Promise<StaticImageData> {
  return (await import(`@/content/images/${file}`)).default;
}

export function Hero() {
  return (
    <section id="top" className={`wrap ${s.hero}`} data-ground="blush">
      <h1 className={s.name} data-reveal="words" data-state="in">
        <span><Words>Saiyam N</Words></span> <span><Words from={1}>Bothra</Words></span>
      </h1>
      <div className={s.intro}>
        <p className={s.lead}>
          <span>I build AI agents</span> <span>and full-stack products.</span> <span>I design them, too.</span>
        </p>
        <p className={s.now}>
          Agentic AI intern and graphic designer at Capabl. Studying computer science at RV Institute of Technology and
          Management, class of 2027.
        </p>
        <div className="actions">
          <a className="button" href="#work">See the work</a>
          <a className="link" href={resume} target="_blank" rel="noopener">Résumé</a>
        </div>
      </div>
      <Form shape="loop" alt="A large letter S built from thousands of dots, with six colours running along it." note="Drag it, or click it" className={s.heroForm} />
    </section>
  );
}

/** How a project's name sets: the length of its longest word, and the lines it takes at about twelve letters each. */
export function setting(name: string) {
  const words = name.split(' ');
  const lines = words.reduce<string[]>((all, word) => {
    const longer = `${all[all.length - 1]} ${word}`;
    return all.length && longer.length <= 12 ? [...all.slice(0, -1), longer] : [...all, word];
  }, []);
  return { '--longest': Math.max(...words.map((w) => w.length)), '--lines': lines.length } as CSSProperties;
}

export function Work() {
  return (
    <section id="work" data-ground="plum">
      <div className={`wrap ${s.workHead}`}>
        <h2 className={s.title} data-reveal="words"><Words>Selected work</Words></h2>
        <ul className={s.index} data-reveal="">
          {projects.map((p) => (
            <li key={p.slug}><a href={`#${p.slug}`} data-sheet={p.ground}>{p.name}</a></li>
          ))}
        </ul>
      </div>
      {projects.map((p) => (
        <article key={p.slug} id={p.slug} className={`wrap ${s.project}`} data-ground={p.ground}>
          <h3 className={s.projectName} style={setting(p.name)} data-reveal="words">
            <Link href={`/work/${p.slug}`}><Words>{p.name}</Words></Link>
          </h3>
          <div className={s.copy} data-reveal="">
            <p className={s.line}>{p.line}</p>
            <ul className={s.points}>
              {p.points.map((point) => <li key={point}>{point}</li>)}
            </ul>
            <p className={s.meta}>
              <strong>{p.role}, {p.year}.</strong> {p.stack.slice(0, 7).join(', ')}.
            </p>
            <div className="actions">
              <Link className="button" href={`/work/${p.slug}`} aria-label={`Case study: ${p.name}`}>Case study</Link>
              {p.links.map(({ label, href }) => (
                <a key={href} className="link" href={href} target="_blank" rel="noopener" aria-label={`${label}: ${p.name}`}>{label}</a>
              ))}
            </div>
          </div>
          <Form shape={p.shape} alt={p.shapeAlt} note={p.shapeNote} className={s.projectForm} />
        </article>
      ))}
    </section>
  );
}

/** What stands between bars gets a mark, each in its own ink. */
const statement =
  'I’m a computer science engineering student in Bengaluru. I build |agentic AI systems|, the |services| behind them and the |interfaces| in front. I’m a |graphic designer| as well, so how a product looks is part of the job, not a finishing touch.';

export function About() {
  const total = statement.length;
  let read = 0;
  return (
    <section id="about" className={`wrap ${s.about}`} data-ground="blush">
      <h2 className="visually-hidden">About</h2>
      <Form shape="portrait" alt="A halftone portrait in colour: an illustrated figure with arms folded, in an indigo shirt." className={s.portrait} />
      <div className={s.aboutCopy}>
        <p className={s.statement}>
          {statement.split('|').map((part, i) => {
            const words = part.split(/(?<= )/).map((word) => {
              read += word.length;
              return <span key={read} style={{ '--at': read / total } as CSSProperties}>{word}</span>;
            });
            return i % 2 ? <mark key={i} style={{ '--at': read / total } as CSSProperties}>{words}</mark> : words;
          })}
        </p>
        <h3 className={s.small} data-reveal="">Education</h3>
        <ul>
          {education.map((e) => (
            <li key={e.school} className={s.school} data-reveal="">
              <div className={`dotted ${s.rule}`} />
              <div>
                <strong>{e.school}</strong>
                <p>{e.what}, {e.dates}</p>
              </div>
              <p className={s.result} data-reveal="words"><Words>{e.result}</Words> {e.unit && <small>{e.unit}</small>}</p>
            </li>
          ))}
        </ul>
        <p className={s.aside} data-reveal="">Away from the screen: photography, video editing and hockey.</p>
      </div>
    </section>
  );
}

export function Experience() {
  return (
    <section id="experience" className={`wrap ${s.split}`} data-ground="blush">
      <div className={s.side}>
        <h2 className={s.title} data-reveal="words"><Words>Experience</Words></h2>
        <Form shape="layers" alt="Three stacked slabs of dots in three colours that light up in turn." note="The Capabl SuperApp in three layers: AI, backend and frontend." quiet className={s.sideForm} />
      </div>
      <ol className={s.roles}>
        {experience.map((job) => (
          <li key={job.company + job.dates} className={s.role} data-reveal="">
            <div className={`dotted ${s.rule}`} />
            <p className={s.dates}>{job.dates}<br />{job.place}</p>
            <div>
              <h3 className={s.roleTitle}>{job.company}</h3>
              <p className={s.roleName}>{job.role}</p>
              <ul className={s.points}>
                {job.points.map((point) => <li key={point}>{point}</li>)}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export async function Recognition() {
  const rows = await Promise.all(
    certificates.map((row) => Promise.all(row.map(async (item) => ({
      ...item, small: await picture(`certificates/${item.file}.webp`), large: await picture(`certificates/${item.file}-large.webp`),
    })))),
  );
  return (
    <section id="recognition" className={`wrap ${s.recognition}`} data-ground="coral">
      <div className={s.split}>
        <div className={s.side}>
          <h2 className={s.title} data-reveal="words"><Words>Research and awards</Words></h2>
          <Form shape="paper" alt="The first page of a research paper, drawn in dots, with its title and chart in colour." quiet className={`${s.sideForm} ${s.short}`} />
        </div>
        <ul>
          {recognition.map((r) => (
            <li key={r.title} className={s.role} data-reveal="">
              <div className={`dotted ${s.rule}`} />
              <p className={s.dates}>{r.year}</p>
              <div>
                <p className={s.status} data-status={r.status.split(/[ ,]/)[0].toLowerCase()}>{r.status}</p>
                <h3 className={s.workTitle}>{r.title}</h3>
                <p className={s.meta}>{r.what}</p>
                {r.href && <a className="link" href={r.href} target="_blank" rel="noopener" aria-label={`Read the paper: ${r.title}`}>Read the paper</a>}
              </div>
            </li>
          ))}
        </ul>
      </div>
      <h3 id="certificates" className={s.wallTitle} data-reveal="words"><Words>Certificates</Words></h3>
      <Certificates rows={rows} />
      <p className={s.aside} data-reveal="">{courses}</p>
    </section>
  );
}

/** The sheet takes its colour from the poster that is passing. */
const moods = `@supports (animation-timeline: view()) { #design::before { animation-name: moods; } } @keyframes moods { ${posters
  .flatMap(({ mood }, i) => [i - 0.22, i + 0.22].map((at) => `${Math.min(100, Math.max(0, (at / (posters.length - 1)) * 100)).toFixed(1)}% { background-color: ${mood}; }`))
  .join(' ')} }`;

export async function Posters() {
  const images = await Promise.all(posters.map(async (p) => ({ ...p, image: await picture(p.src) })));
  return (
    <section id="design" className={s.design} data-ground="plum">
      <style>{moods}</style>
      <div className={`wrap ${s.designHead}`}>
        <h2 className={s.title} data-reveal="words"><Words>Graphic design</Words></h2>
        <div data-reveal="">
          <p className={s.designText}>Posters, campaigns and motion, made in Photoshop, Illustrator, Premiere Pro and After Effects.</p>
          <a className="link" href={person.designPortfolio} target="_blank" rel="noopener">See the design portfolio</a>
        </div>
      </div>
      <div className={s.strip} data-shape="none" role="group" aria-label="Posters" tabIndex={0}>
        <ul className={s.track}>
          {images.map((p) => (
            <li key={p.src} style={{ '--plate': p.mood } as CSSProperties}>
              <figure>
                <div data-reveal="print"><Image src={p.image} alt={`${p.title}, ${p.what.toLowerCase()}`} placeholder="blur" sizes="30vw" /></div>
                <figcaption><strong>{p.title}</strong> {p.what}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className={`wrap ${s.contact}`} data-ground="indigo">
      <div className={s.contactCopy}>
        <h2 className={s.title} data-reveal="words"><Words>Write to me</Words></h2>
        <p className={s.lead} data-reveal="">About a role, a project, or something in here you want to take apart.</p>
        <ul className={s.ways} data-reveal="">
          <li><a className="link" href={`tel:${person.phone.replaceAll(' ', '')}`}>{person.phone}</a></li>
          <li><a className="link" href={person.linkedin} target="_blank" rel="noopener">LinkedIn</a></li>
          <li><a className="link" href={person.github} target="_blank" rel="noopener">GitHub</a></li>
          <li><a className="link" href={resume} target="_blank" rel="noopener">Résumé</a></li>
        </ul>
      </div>
      <Form shape="at" alt="An at sign built from dots, white in front and amber at the sides." className={s.contactForm} />
      <CopyEmail email={person.email} />
      <footer className={s.footer}>
        <p>© {new Date().getFullYear()} {person.name}</p>
        <p>{person.city}</p>
        <p>Every dot on this site is drawn live, with three.js.</p>
      </footer>
    </section>
  );
}
