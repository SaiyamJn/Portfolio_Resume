import type { ReactNode } from 'react';
import s from './sections.module.css';
import { Words } from './Words';

/** Every section has the same layout: its name on the left, which stays in sight, and what it is about on the right. */
export function Section({ id, title, note, wide, children }: { id?: string; title: string; note?: ReactNode; wide?: boolean; children: ReactNode }) {
  return (
    <section id={id} className={s.section} data-wide={wide}>
      <header className={s.heading}>
        <h2 data-reveal="words"><Words>{title}</Words></h2>
        {note && <div className={s.note} data-reveal="">{note}</div>}
      </header>
      <div className={s.body}>{children}</div>
    </section>
  );
}
