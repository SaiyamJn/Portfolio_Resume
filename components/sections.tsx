import type { CSSProperties, ReactNode } from 'react';
import Image from 'next/image';
import portrait from '@/public/pfp.png';
import { certificates, courses, education, experience, person, type Piece, posters, projects, recognition } from '@/content/site';
import { CopyEmail } from './CopyEmail';
import { Cover, picture } from './Cover';
import { Gallery } from './Gallery';
import { Heading } from './Heading';
import s from './sections.module.css';
import { Stage } from './stage/Stage';
import { fit, Words } from './Words';
import { Work } from './Work';

const resume = `${process.env.NEXT_PUBLIC_BASE_PATH}${person.resume}`;

export function Hero() {
  return (
    <section id="top" className={s.hero} data-ground="plum">
      <h1 className={s.name} style={fit(person.name)} data-reveal="words" data-state="in"><Words>{person.name}</Words></h1>
      <Stage shape="loop" alt="A large letter S built from thousands of pearl beads, lit in indigo and coral." className={s.heroSeat} />
      <p className={s.lead} data-reveal="" data-state="in" style={{ '--i': 4 } as CSSProperties}>
        <span>I build AI agents</span> <span>and full-stack products.</span> <span>I design them, too.</span>
      </p>
      <div className={s.now} data-reveal="" data-state="in" style={{ '--i': 7 } as CSSProperties}>
        <p>
          Agentic AI intern and graphic designer at Capabl. Studying computer science at RV Institute of Technology and
          Management, class of 2027.
        </p>
        <div className="actions">
          <a className="button" href="#work">See the work</a>
          <a className="link" href={resume} target="_blank" rel="noopener">Résumé</a>
        </div>
      </div>
    </section>
  );
}

export const SelectedWork = () => <Work covers={projects.map((p) => <Cover key={p.slug} project={p} />)} />;

const statement =
  'I’m a computer science engineering student in Bengaluru. I build agentic AI systems, the services behind them and the interfaces in front. I’m a graphic designer as well, so how a product looks is part of the job, not a finishing touch.';

export function About() {
  let read = 0;
  return (
    <section id="about" data-ground="lilac">
      <Heading title="About"><p>Away from the screen: photography, video editing and hockey.</p></Heading>
      <div className={s.about}>
        <div className={s.portrait} data-reveal="open"><Image src={portrait} alt="An illustrated portrait of Saiyam, arms folded, in an indigo shirt." /></div>
        <div className={s.story}>
          {/* The words darken as they are read. */}
          <p className={s.statement}>
            {statement.split(/(?<= )/).map((word) => {
              read += word.length;
              return <span key={read} style={{ '--at': read / statement.length } as CSSProperties}>{word}</span>;
            })}
          </p>
          <div className={s.schools}>
            <h3 className={s.small} data-reveal="">Education</h3>
            <ul>
              {education.map((e) => (
                <li key={e.school} className={s.school} data-reveal="">
                  <p className={s.result}>{e.result} {e.unit && <small>{e.unit}</small>}</p>
                  <strong>{e.school}</strong>
                  <p>{e.what}, {e.dates}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/** A table without its lines between columns: when, what, and more about it. */
function Rows({ rows }: { rows: { key: string; when: string; what: ReactNode; more: ReactNode }[] }) {
  return (
    <ul className={s.rows}>
      {rows.map(({ key, when, what, more }) => (
        <li key={key} className={s.row} data-reveal="">
          <p className={s.when}>{when}</p>
          <div className={s.what}>{what}</div>
          <div className={s.more}>{more}</div>
        </li>
      ))}
    </ul>
  );
}

export function Experience() {
  return (
    <section id="experience" data-ground="paper">
      <Heading title="Experience"><p>Four roles at two companies, in agentic AI, full-stack development and design.</p></Heading>
      <Rows rows={experience.map((job) => ({
        key: job.company + job.dates,
        when: `${job.dates}, ${job.place}`,
        what: <><h3>{job.company}</h3><p>{job.role}</p></>,
        more: <ul className="beads">{job.points.map((point) => <li key={point}>{point}</li>)}</ul>,
      }))} />
    </section>
  );
}

export function Recognition() {
  return (
    <section id="recognition" data-ground="paper">
      <Heading title="Recognition"><p>Published papers, and prizes for research and design.</p></Heading>
      <Rows rows={recognition.map((r) => ({
        key: r.title,
        when: r.year,
        what: <><h3>{r.title}</h3><p>{r.what}</p></>,
        more: <><p className={s.status}>{r.status}</p>{r.href && <a className="link" href={r.href} target="_blank" rel="noopener" aria-label={`Read the paper: ${r.title}`}>Read the paper</a>}</>,
      }))} />
    </section>
  );
}

const text = ({ from, date }: Piece) => (date ? `${from}, ${date}` : from);

export async function Certificates() {
  const items = await Promise.all(certificates.map(async (item) => ({
    title: item.title, text: text(item), small: await picture(`certificates/${item.file}.webp`), large: await picture(`certificates/${item.file}-large.webp`),
  })));
  return (
    <section id="certificates" data-ground="lilac">
      <Heading title="Certificates"><p>{courses}</p></Heading>
      <Gallery items={items} kind="Certificate" />
    </section>
  );
}

export async function Posters() {
  const items = await Promise.all(posters.map(async (item) => {
    const image = await picture(`${item.file}.webp`);
    return { title: item.title, text: text(item), small: image, large: image };
  }));
  return (
    <section id="design" data-ground="plum">
      <Heading title="Graphic design">
        <p>Posters, campaigns and motion, made in Photoshop, Illustrator, Premiere Pro and After Effects.</p>
        <a className="link" href={person.designPortfolio} target="_blank" rel="noopener">See the design portfolio</a>
      </Heading>
      <Gallery items={items} kind="Poster" fan />
    </section>
  );
}

/** The hero once more: words on either side of a sculpture, and one line across the whole panel. */
export function Contact() {
  return (
    <section id="contact" className={s.contact} data-ground="indigo">
      <div className={s.contactText}>
        <h2 data-reveal="words"><Words>Get in touch</Words></h2>
        <p data-reveal="">About a role, a project, or something in here you want to take apart.</p>
      </div>
      <Stage shape="at" look="indigo" alt="An at sign built from pearl beads." className={s.contactSeat} />
      <a id="email" className={s.email} href={`mailto:${person.email}`} data-reveal="">{person.email}</a>
      <div className={s.ways} data-reveal="">
        <CopyEmail email={person.email} />
        <ul>
          <li><a className="link" href={`tel:${person.phone.replaceAll(' ', '')}`}>{person.phone}</a></li>
          <li><a className="link" href={person.linkedin} target="_blank" rel="noopener">LinkedIn</a></li>
          <li><a className="link" href={person.github} target="_blank" rel="noopener">GitHub</a></li>
          <li><a className="link" href={resume} target="_blank" rel="noopener">Résumé</a></li>
        </ul>
      </div>
      <footer className={s.footer}>
        <p>© {person.name}, {person.city}</p>
        <p>Built with Next.js and three.js.</p>
      </footer>
    </section>
  );
}
