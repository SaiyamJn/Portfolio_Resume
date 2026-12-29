import Link from 'next/link';
import { Form } from '@/components/Form';
import { setting } from '@/components/sections';
import s from '@/components/sections.module.css';
import { Words } from '@/components/Words';
import c from './work/[slug]/case.module.css';

/** Addresses of the previous site, and where that content lives now. */
const moved = [['about', 'about'], ['experience', 'experience'], ['projects', 'work'], ['skills', 'toolkit'], ['achievements', 'recognition']];
const script = `var to=new Map(${JSON.stringify(moved)}).get(location.pathname.split('/').filter(Boolean).pop());to&&location.replace('${process.env.NEXT_PUBLIC_BASE_PATH}/#'+to)`;

export default function NotFound() {
  return (
    <main id="content">
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <section className={`wrap ${s.project}`} data-ground="coral">
        <h1 className={s.projectName} style={setting('Page not found')} data-reveal="words" data-state="in"><Words>Page not found</Words></h1>
        <div className={s.copy}>
          <p className={s.line}>The address is wrong, or the page is gone.</p>
          <div className={`actions ${c.go}`}>
            <Link className="button" href="/">Go to the home page</Link>
          </div>
        </div>
        <Form shape="paper" alt="A sheet of paper drawn in dots." className={s.projectForm} />
      </section>
    </main>
  );
}
