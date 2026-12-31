import type { ReactNode } from 'react';
import s from './sections.module.css';
import { Words } from './Words';

/** The head of every section: its name on the left, and one sentence about it on the right. */
export function Heading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className={s.heading}>
      <h2 data-reveal="words"><Words>{title}</Words></h2>
      {children && <div className={s.intro} data-reveal="">{children}</div>}
    </header>
  );
}
