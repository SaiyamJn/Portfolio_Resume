'use client';

import Image, { type StaticImageData } from 'next/image';
import { type CSSProperties, useRef, useState } from 'react';
import c from './gallery.module.css';

type Item = { small: StaticImageData; large: StaticImageData; title: string; text: string };

const plates = ['indigo', 'amber', 'coral', 'vermilion', 'violet'];

/**
 * Pictures, and a viewer that opens on top of them. As a wall they stand in rows. As a fan they stand side by side
 * as narrow strips, and the one under the pointer unfolds. Without the script each one is a link to its picture.
 */
export function Gallery({ rows, kind, fan }: { rows: Item[][]; kind: string; fan?: boolean }) {
  const all = rows.flat();
  const viewer = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState<number>();
  const shown = at === undefined ? undefined : all[at];
  const look = (item: Item, { width, height } = item.small) =>
    ({ '--ratio': width / height, '--plate': `var(--${plates[all.indexOf(item) % plates.length]})` }) as CSSProperties;
  const step = (by: number) => setAt((i = 0) => (i + by + all.length) % all.length);

  return (
    <div>
      {rows.map((row) => (
        <ul key={row[0].small.src} className={fan ? c.fan : c.row} data-reveal={fan ? undefined : ''}>
          {row.map((item) => (
            <li key={item.small.src} style={look(item)}>
              <a
                href={item.large.src}
                onClick={(e) => {
                  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
                  e.preventDefault();
                  setAt(all.indexOf(item));
                  viewer.current?.showModal();
                }}
              >
                <span className={c.card} data-reveal="print"><Image src={item.small} alt="" /></span>
                <span className={c.text}><strong>{item.title}</strong> <span>{item.text}</span></span>
              </a>
            </li>
          ))}
        </ul>
      ))}

      <dialog
        ref={viewer}
        className={c.viewer}
        aria-label={kind}
        data-lenis-prevent
        onClick={(e) => e.target === e.currentTarget && viewer.current?.close()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1);
          if (e.key === 'ArrowLeft') step(-1);
        }}
      >
        {shown && (
          <>
            <div className={c.bar}>
              <p aria-live="polite"><strong>{shown.title}</strong> {shown.text}</p>
              <button onClick={() => step(-1)}>Previous</button>
              <button onClick={() => step(1)}>Next</button>
              <button autoFocus onClick={() => viewer.current?.close()}>Close</button>
            </div>
            <div key={shown.large.src} className={c.large} data-reveal="print" data-state="in" style={look(shown, shown.large)}>
              <Image src={shown.large} alt={`${kind}: ${shown.title}, ${shown.text}`} loading="eager" style={{ backgroundImage: `url(${shown.small.src})` }} />
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
