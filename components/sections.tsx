import type { StaticImageData } from 'next/image';
import type { CSSProperties, ReactNode } from 'react';
import { certificates, courses, education, experience, person, type Piece, posters, projects, recognition } from '@/content/site';
import { CopyEmail } from './CopyEmail';
import { Form } from './Form';
import { Gallery } from './Gallery';
import { Projects } from './Projects';
import s from './sections.module.css';
import { Words } from './Words';

const resume = `${process.env.NEXT_PUBLIC_BASE_PATH}${person.resume}`;

export async function picture(file: string): Promise<StaticImageData> {
  return (await import(`@/content/images/${file}`)).default;
}

export function Hero() {
  return (
    <section id="top" className={s.hero} data-ground="blush">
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
      <Form shape="loop" alt="A large letter S built from thousands of dots, with colours running along it." note="Drag it, or click it" className={s.heroForm} />
    </section>
  );
}

export async function Work() {
  const screens = await Promise.all(projects.map((p) => picture(p.shots[0].src)));
  return (
    <section id="work" className={s.work} data-ground="plum">
      <h2 className={s.title} data-reveal="words"><Words>Selected work</Words></h2>
      <Projects screens={screens} />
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
    <section id="about" className={s.split} data-ground="blush">
      <Form shape="portrait" alt="A halftone portrait in colour: an illustrated figure with arms folded, in an indigo shirt." className={s.portrait} />
      <div>
        <h2 className="visually-hidden">About</h2>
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

/** Rows that open one at a time: the browser closes the others, because they share a name. */
function Rows({ name, rows }: { name: string; rows: { key: string; when: string; head: ReactNode; body: ReactNode }[] }) {
  return (
    <div>
      {rows.map(({ key, when, head, body }, i) => (
        <details key={key} name={name} open={!i} className={s.row} data-reveal="">
          <summary>
            <div className={`dotted ${s.rule}`} />
            <span className={s.dates}>{when}</span>
            <div>{head}</div>
          </summary>
          <div className={s.rowBody}>{body}</div>
        </details>
      ))}
    </div>
  );
}

export function Experience() {
  return (
    <section id="experience" className={s.split} data-ground="blush">
      <div className={s.side}>
        <h2 className={s.title} data-reveal="words"><Words>Experience</Words></h2>
        <Form shape="layers" alt="Three stacked slabs of dots in three colours that light up in turn." note="The Capabl SuperApp in three layers: AI, backend and frontend." quiet className={s.sideForm} />
      </div>
      <Rows name="experience" rows={experience.map((job) => ({
        key: job.company + job.dates,
        when: job.dates,
        head: <><h3 className={s.rowTitle}>{job.company}</h3><p>{job.role}</p></>,
        body: <ul className={s.points}>{job.points.map((point) => <li key={point}>{point}</li>)}</ul>,
      }))} />
    </section>
  );
}

export function Recognition() {
  return (
    <section id="recognition" className={`${s.split} ${s.flip}`} data-ground="blush">
      <div className={s.side}>
        <h2 className={s.title} data-reveal="words"><Words>Research and awards</Words></h2>
        <Form shape="paper" alt="The first page of a research paper, drawn in dots, with its title and chart in colour." quiet className={s.sideForm} />
      </div>
      <Rows name="recognition" rows={recognition.map((r) => ({
        key: r.title,
        when: r.year,
        head: <><p className={s.status}>{r.status}</p><h3 className={s.workTitle}>{r.title}</h3></>,
        body: <><p>{r.what}</p>{r.href && <a className="link" href={r.href} target="_blank" rel="noopener" aria-label={`Read the paper: ${r.title}`}>Read the paper</a>}</>,
      }))} />
    </section>
  );
}

const text = ({ from, date }: Piece) => (date ? `${from}, ${date}` : from);

export async function Certificates() {
  const rows = await Promise.all(
    certificates.map((row) => Promise.all(row.map(async (item) => ({
      title: item.title, text: text(item), small: await picture(`certificates/${item.file}.webp`), large: await picture(`certificates/${item.file}-large.webp`),
    })))),
  );
  return (
    <section id="certificates" className={`${s.split} ${s.wall}`} data-ground="plum">
      <div className={s.side}>
        <h2 className={s.title} data-reveal="words"><Words>Certificates</Words></h2>
        <Form shape="seal" alt="A rosette of dots with a star cut out of it and two ribbons." note={courses} quiet className={s.sideForm} />
      </div>
      <Gallery rows={rows} kind="Certificate" />
    </section>
  );
}

export async function Posters() {
  const items = await Promise.all(posters.map(async (item) => {
    const image = await picture(`${item.file}.webp`);
    return { title: item.title, text: text(item), small: image, large: image };
  }));
  return (
    <section id="design" className={s.design} data-ground="blush">
      <h2 className={s.title} data-reveal="words"><Words>Graphic design</Words></h2>
      <div className={s.designText} data-reveal="">
        <p>Posters, campaigns and motion, made in Photoshop, Illustrator, Premiere Pro and After Effects.</p>
        <a className="link" href={person.designPortfolio} target="_blank" rel="noopener">See the design portfolio</a>
      </div>
      {/* The dots leave the page to the posters. */}
      <div className={s.posters} data-shape="none"><Gallery rows={[items]} kind="Poster" fan /></div>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className={s.contact} data-ground="indigo">
      <div>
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
        <p>© {person.name}, {person.city}</p>
        <p>Every dot on this site is drawn live, with three.js.</p>
      </footer>
    </section>
  );
}
