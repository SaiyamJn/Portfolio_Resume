'use client';

import Image, { type StaticImageData } from 'next/image';
import { type CSSProperties, useRef, useState } from 'react';
import type { Certificate } from '@/content/site';
import c from './certificates.module.css';

type Item = Certificate & { small: StaticImageData; large: StaticImageData };

const plates = ['indigo', 'amber', 'green', 'vermilion', 'plum'];

/** The wall, and a viewer that opens on top of it. Without the script each one is a link to its picture. */
export function Certificates({ rows }: { rows: Item[][] }) {
  const all = rows.flat();
  const viewer = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState<number>();
  const shown = at === undefined ? undefined : all[at];
  const plate = (item: Item) => `var(--${plates[all.indexOf(item) % plates.length]})`;
  const step = (by: number) => setAt((i = 0) => (i + by + all.length) % all.length);

  return (
    <>
      {rows.map((row) => (
        <ul key={row[0].file} className={c.row} data-reveal="">
          {row.map((item) => (
            <li key={item.file} style={{ '--ratio': item.small.width / item.small.height, '--plate': plate(item) } as CSSProperties}>
              <a
                href={item.large.src}
                onClick={(e) => {
                  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
                  e.preventDefault();
                  setAt(all.indexOf(item));
                  viewer.current?.showModal();
                }}
              >
                <span className={c.card} data-reveal="print"><Image src={item.small} alt="" sizes="25vw" /></span>
                <span className={c.text}>
                  <strong>{item.title}</strong> <span>{item.from}, {item.date}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      ))}

      <dialog
        ref={viewer}
        className={c.viewer}
        aria-label="Certificate"
        onClick={(e) => e.target === e.currentTarget && viewer.current?.close()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1);
          if (e.key === 'ArrowLeft') step(-1);
        }}
      >
        {shown && (
          <>
            <div className={c.bar}>
              <p aria-live="polite"><strong>{shown.title}</strong> {shown.from}, {shown.date}</p>
              <button onClick={() => step(-1)}>Previous</button>
              <button onClick={() => step(1)}>Next</button>
              <button autoFocus onClick={() => viewer.current?.close()}>Close</button>
            </div>
            <div key={shown.file} className={c.large} data-reveal="print" data-state="in" style={{ '--ratio': shown.large.width / shown.large.height, '--plate': plate(shown) } as CSSProperties}>
              <Image
                src={shown.large}
                alt={`Certificate: ${shown.title}, ${shown.from}, ${shown.date}`}
                loading="eager"
                sizes="90vw"
                style={{ backgroundImage: `url(${shown.small.src})` }}
              />
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
