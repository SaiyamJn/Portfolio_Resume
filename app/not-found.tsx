import Link from 'next/link';
import { Form } from '@/components/Form';
import c from './work/[slug]/case.module.css';
import s from '@/components/sections.module.css';

/** Addresses of the previous site, and where that content lives now. */
const moved = [['about', 'about'], ['experience', 'experience'], ['projects', 'work'], ['skills', 'toolkit'], ['achievements', 'recognition']];
const script = `var to=new Map(${JSON.stringify(moved)}).get(location.pathname.split('/').filter(Boolean).pop());to&&location.replace('${process.env.NEXT_PUBLIC_BASE_PATH}/#'+to)`;

export default function NotFound() {
  return (
    <main id="content">
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <section className={`wrap ${c.hero}`} data-ground="ink">
        <div className={c.head}>
          <h1 className={c.name}>Page not found</h1>
          <p className={s.line}>The address is wrong, or the page is gone.</p>
          <div className={`actions ${c.links}`}>
            <Link className="button" href="/">Go to the home page</Link>
          </div>
        </div>
        <Form shape="paper" alt="A sheet of paper drawn in dots." className={c.form} />
      </section>
    </main>
  );
}
