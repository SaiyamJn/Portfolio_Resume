import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { education, experience, person, posters, projects, recognition } from '@/content/site';
import { CopyEmail } from './CopyEmail';
import { Form } from './Form';
import s from './sections.module.css';

const resume = `${process.env.NEXT_PUBLIC_BASE_PATH}${person.resume}`;

export async function picture(file: string): Promise<StaticImageData> {
  return (await import(`@/content/images/${file}`)).default;
}

export function Hero() {
  return (
    <section id="top" className={`wrap ${s.hero}`} data-ground="paper">
      <h1 className={s.name}>
        <span>Saiyam N</span> <span>Bothra</span>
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
      <Form shape="loop" alt="A large letter S built from thousands of dots, with a pulse of blue running along it." note="Drag to turn it" className={s.heroForm} />
    </section>
  );
}

export function Work() {
  return (
    <section id="work" className={`wrap ${s.work}`} data-ground="ink">
      <h2 className={s.title}>Selected work</h2>
      {projects.map((p) => (
        <article key={p.slug} id={p.slug} className={s.project}>
          <div className={s.copy}>
            <h3 className={s.projectName}>
              <Link href={`/work/${p.slug}`}>{p.name}</Link>
            </h3>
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

const statement =
  'I’m a computer science engineering student in Bengaluru. I build agentic AI systems, the services behind them and the interfaces in front. I’m a graphic designer as well, so how a product looks is part of the job, not a finishing touch.';

export function About() {
  const words = statement.split(' ');
  return (
    <section id="about" className={`wrap ${s.about}`} data-ground="paper">
      <h2 className="visually-hidden">About</h2>
      <Form shape="portrait" alt="A halftone portrait: an illustrated figure with arms folded, in a blue shirt." className={s.portrait} />
      <div className={s.aboutCopy}>
        <p className={s.statement}>
          {words.map((word, i) => (
            <span key={i} style={{ '--at': i / words.length } as CSSProperties}>{word} </span>
          ))}
        </p>
        <h3 className={s.small}>Education</h3>
        <ul>
          {education.map((e) => (
            <li key={e.school} className={s.school}>
              <div className={`dotted ${s.rule}`} />
              <div>
                <strong>{e.school}</strong>
                <p>{e.what}, {e.dates}</p>
              </div>
              <p className={s.result}>{e.result} {e.unit && <small>{e.unit}</small>}</p>
            </li>
          ))}
        </ul>
        <p className={s.aside}>Away from the screen: photography, video editing and hockey.</p>
      </div>
    </section>
  );
}

export function Experience() {
  return (
    <section id="experience" className={`wrap ${s.split}`} data-ground="paper">
      <div className={s.side}>
        <h2 className={s.title}>Experience</h2>
        <Form shape="layers" alt="Three stacked slabs of dots that light up in turn." note="The Capabl SuperApp in three layers: AI, backend and frontend." quiet className={s.sideForm} />
      </div>
      <ol className={s.roles}>
        {experience.map((job) => (
          <li key={job.company + job.dates} className={s.role}>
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
  const courses = await Promise.all(
    recognition.courses.map(async (c) => ({ ...c, image: 'certificate' in c && c.certificate ? await picture(c.certificate) : undefined })),
  );
  return (
    <section id="recognition" className={`wrap ${s.split}`} data-ground="paper">
      <div className={s.side}>
        <h2 className={s.title}>Research and awards</h2>
        <Form shape="paper" alt="The first page of a research paper, drawn in dots, with its title in blue." quiet className={`${s.sideForm} ${s.short}`} />
      </div>
      <div>
        <ul>
          {recognition.headline.map((r) => (
            <li key={r.title} className={s.role}>
              <div className={`dotted ${s.rule}`} />
              <p className={s.dates}>{r.year}</p>
              <div>
                <h3 className={s.roleTitle}>{r.title}</h3>
                <p className={s.roleName}>{r.what}</p>
                <p className={s.status}>{r.status}</p>
              </div>
            </li>
          ))}
        </ul>
        <h3 className={s.small}>Courses and workshops</h3>
        <ul>
          {courses.map((c) => (
            <li key={c.title} className={s.course}>
              <div className={`dotted ${s.rule}`} />
              <span>{c.title}</span>
              {c.image && <a className="link" href={c.image.src} target="_blank" rel="noopener">Certificate</a>}
              <span>{c.year}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export async function Posters() {
  const images = await Promise.all(posters.map(async (p) => ({ ...p, image: await picture(p.src) })));
  return (
    <section id="design" className={s.design} data-ground="paper">
      <div className={`wrap ${s.designHead}`}>
        <h2 className={s.title}>Graphic design</h2>
        <div>
          <p className={s.designText}>Posters, campaigns and motion, made in Photoshop, Illustrator, Premiere Pro and After Effects.</p>
          <a className="link" href={person.designPortfolio} target="_blank" rel="noopener">See the design portfolio</a>
        </div>
      </div>
      <div className={s.strip} data-shape="none" role="group" aria-label="Posters" tabIndex={0}>
        <ul className={s.track}>
          {images.map((p) => (
            <li key={p.src}>
              <figure>
                <Image src={p.image} alt={`${p.title}, ${p.what.toLowerCase()}`} placeholder="blur" sizes="30vw" />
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
    <section id="contact" className={`wrap ${s.contact}`} data-ground="accent">
      <div className={s.contactCopy}>
        <h2 className={s.title}>Write to me</h2>
        <p className={s.lead}>About a role, a project, or something in here you want to take apart.</p>
        <ul className={s.ways}>
          <li><a className="link" href={`tel:${person.phone.replaceAll(' ', '')}`}>{person.phone}</a></li>
          <li><a className="link" href={person.linkedin} target="_blank" rel="noopener">LinkedIn</a></li>
          <li><a className="link" href={person.github} target="_blank" rel="noopener">GitHub</a></li>
          <li><a className="link" href={resume} target="_blank" rel="noopener">Résumé</a></li>
        </ul>
      </div>
      <Form shape="at" alt="An at sign built from white dots." className={s.contactForm} />
      <CopyEmail email={person.email} />
      <footer className={s.footer}>
        <p>© {new Date().getFullYear()} {person.name}</p>
        <p>{person.city}</p>
        <p>Every dot on this site is drawn live, with three.js.</p>
      </footer>
    </section>
  );
}
