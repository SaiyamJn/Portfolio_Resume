import Link from 'next/link';
import s from '@/components/sections.module.css';
import { Stage } from '@/components/stage/Stage';
import { Words } from '@/components/Words';

/** Addresses of the previous site, and where that content lives now. */
const moved = [['about', 'about'], ['experience', 'experience'], ['projects', 'work'], ['skills', 'skills'], ['achievements', 'recognition']];
const script = `var to=new Map(${JSON.stringify(moved)}).get(location.pathname.split('/').filter(Boolean).pop());to&&location.replace('${process.env.NEXT_PUBLIC_BASE_PATH}/#'+to)`;

export default function NotFound() {
  return (
    <main id="content">
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <section className={s.hero}>
        <div className={s.words}>
          <h1 data-reveal="words" data-state="in"><Words>Page not found</Words></h1>
          <p className={s.lead}>The address is wrong, or the page is gone.</p>
          <Link className="button" href="/">Go to the home page</Link>
        </div>
        <figure className={s.figure}><Stage shape="lost" alt="The number 404 built from indigo beads." className={s.seat} /></figure>
      </section>
    </main>
  );
}
