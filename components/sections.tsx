import type { ReactNode } from 'react';
import Image from 'next/image';
import portrait from '@/public/pfp.png';
import { certificates, courses, education, experience, person, type Piece, posters, projects, recognition } from '@/content/site';
import { CopyEmail } from './CopyEmail';
import { Cover, picture } from './Cover';
import { Gallery } from './Gallery';
import { Section } from './Section';
import s from './sections.module.css';
import { Stage } from './stage/Stage';
import { Words } from './Words';
import { Work } from './Work';

const resume = `${process.env.NEXT_PUBLIC_BASE_PATH}${person.resume}`;

export function Hero() {
  return (
    <section id="top" className={s.hero}>
      <div className={s.words}>
        <h1 data-reveal="words" data-state="in"><Words>{person.name}</Words></h1>
        <p className={s.lead}><span>I build AI agents and full-stack products.</span> <span>I design them, too.</span></p>
        <div className="actions">
          <a className="button" href="#work">See the work</a>
          <a className="link" href={resume} target="_blank" rel="noopener">Résumé</a>
        </div>
      </div>
      <figure className={s.figure}><Stage shape="loop" soon={['at']} alt="A large letter S built from thousands of indigo beads, with coral light from below." className={s.seat} /></figure>
    </section>
  );
}

export const SelectedWork = () => <Work covers={projects.map((p) => <Cover key={p.slug} project={p} />)} />;

export function About() {
  return (
    <Section id="about" title="About" note={<p>Away from the screen: photography, video editing and hockey.</p>}>
      <div className={s.about}>
        <div className={s.portrait} data-reveal="open"><Image src={portrait} alt="An illustrated portrait of Saiyam, arms folded, in an indigo shirt." /></div>
        <p className={s.statement} data-reveal="">
          I’m a computer science engineering student in Bengaluru. I build agentic AI systems, the services behind them and
          the interfaces in front. I’m a graphic designer as well, so how a product looks is part of the job, not a finishing
          touch.
        </p>
      </div>
      <ul className={s.table}>
        {education.map((e) => (
          <li key={e.school} data-reveal="">
            <div><h3>{e.school}</h3><p>{e.what}, {e.dates}</p></div>
            <p className={s.result}>{e.result} {e.unit}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** Rows that open. The first one is open already, so it is clear that they do. */
function Rows({ rows }: { rows: { title: string; what: string; when: string; more: ReactNode }[] }) {
  return rows.map(({ title, what, when, more }, i) => (
    <details key={title + when} className={s.row} open={!i} data-reveal="">
      <summary>
        <h3>{title}</h3>
        <span>{what}</span>
        <span className={s.when}>{when}</span>
      </summary>
      <div className={s.more}>{more}</div>
    </details>
  ));
}

export function Experience() {
  return (
    <Section id="experience" title="Experience" note={<p>Four roles at two companies, in agentic AI, full-stack development and design.</p>}>
      <Rows rows={experience.map((job) => ({
        title: job.company,
        what: `${job.role}, ${job.place}`,
        when: job.dates,
        more: <ul className="beads">{job.points.map((point) => <li key={point}>{point}</li>)}</ul>,
      }))} />
    </Section>
  );
}

export function Recognition() {
  return (
    <Section id="recognition" title="Recognition" note={<p>Published papers, and prizes for research and design.</p>}>
      <Rows rows={recognition.map((r) => ({
        title: r.title,
        what: r.status,
        when: r.year,
        more: (
          <>
            <p>{r.what}</p>
            {r.href && <a className="link" href={r.href} target="_blank" rel="noopener" aria-label={`Read the paper: ${r.title}`}>Read the paper</a>}
          </>
        ),
      }))} />
    </Section>
  );
}

const pictures = (folder: string, pieces: Piece[]) => Promise.all(pieces.map(async ({ file, title, from, date }) => ({
  title,
  text: date ? `${from}, ${date}` : from,
  small: await picture(`${folder}/${file}.webp`),
  large: await picture(`${folder}/${file}-large.webp`),
})));

export async function Certificates() {
  return (
    <Section id="certificates" title="Certificates" note={<p>{courses}</p>}>
      <Gallery items={await pictures('certificates', certificates)} kind="Certificate" look="wall" />
    </Section>
  );
}

export async function Posters() {
  return (
    <Section
      id="design"
      title="Graphic design"
      wide
      note={
        <>
          <p>Posters, campaigns and motion, made in Photoshop, Illustrator, Premiere Pro and After Effects.</p>
          <a className="link" href={person.designPortfolio} target="_blank" rel="noopener">See the design portfolio</a>
        </>
      }
    >
      <Gallery items={await pictures('posters', posters)} kind="Poster" look="row" />
    </Section>
  );
}

/** The hero once more: words on the left, a sculpture on the right. */
export function Contact() {
  return (
    <section id="contact" className={`${s.section} ${s.hero} ${s.contact}`}>
      <div className={s.words}>
        <h2 data-reveal="words"><Words>Get in touch</Words></h2>
        <p className={s.lead} data-reveal="">About a role, a project, or something in here you want to take apart.</p>
        <a id="email" className={s.email} href={`mailto:${person.email}`} data-reveal="">{person.email}</a>
        <div className="actions" data-reveal="">
          <CopyEmail email={person.email} />
          <a className="link" href={person.linkedin} target="_blank" rel="noopener">LinkedIn</a>
          <a className="link" href={person.github} target="_blank" rel="noopener">GitHub</a>
          <a className="link" href={resume} target="_blank" rel="noopener">Résumé</a>
          <a className="link" href={`tel:${person.phone.replaceAll(' ', '')}`}>{person.phone}</a>
        </div>
      </div>
      <figure className={s.figure}><Stage shape="at" alt="An at sign built from indigo beads." className={s.seat} /></figure>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <p>© {person.name}, {person.city}</p>
      <p>Built with Next.js and three.js.</p>
    </footer>
  );
}
