import Link from 'next/link';
import s from '@/components/sections.module.css';
import { Stage } from '@/components/stage/Stage';
import { fit, Words } from '@/components/Words';

/** Addresses of the previous site, and where that content lives now. */
const moved = [['about', 'about'], ['experience', 'experience'], ['projects', 'work'], ['skills', 'skills'], ['achievements', 'recognition']];
const script = `var to=new Map(${JSON.stringify(moved)}).get(location.pathname.split('/').filter(Boolean).pop());to&&location.replace('${process.env.NEXT_PUBLIC_BASE_PATH}/#'+to)`;

const title = 'Page not found';

export default function NotFound() {
  return (
    <main id="content">
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <section className={s.hero} data-ground="plum">
        <h1 className={s.name} style={fit(title)} data-reveal="words" data-state="in"><Words>{title}</Words></h1>
        <Stage shape="lost" alt="The number 404 built from pearl beads." className={s.heroSeat} />
        <p className={s.lead}><span>The address is wrong,</span> <span>or the page is gone.</span></p>
        <div className={s.now}>
          <div className="actions">
            <Link className="button" href="/">Go to the home page</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
