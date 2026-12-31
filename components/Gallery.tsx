'use client';

import Image, { type StaticImageData } from 'next/image';
import { type CSSProperties, useRef, useState } from 'react';
import g from './gallery.module.css';

type Item = { small: StaticImageData; large: StaticImageData; title: string; text: string };

const ratio = ({ width, height }: StaticImageData) => ({ '--ratio': width / height }) as CSSProperties;

/**
 * Small pictures, and a viewer that opens on top of them. In a row they all have the same height. On a wall they stand
 * on tiles of the same size, and a line below tells which one is under the pointer. Without the script each one is a
 * link to its picture.
 */
export function Gallery({ items, kind, look }: { items: Item[]; kind: string; look: 'row' | 'wall' }) {
  const viewer = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState<number>();
  const [over, setOver] = useState(0);
  const shown = at === undefined ? undefined : items[at];
  const step = (by: number) => setAt((i = 0) => (i + by + items.length) % items.length);

  return (
    <>
      <ul className={g[look]}>
        {items.map((item, i) => (
          <li key={item.small.src} style={ratio(item.small)}>
            <a
              href={item.large.src}
              onPointerEnter={() => setOver(i)}
              onFocus={() => setOver(i)}
              onClick={(e) => {
                if (e.ctrlKey || e.metaKey || e.shiftKey) return;
                e.preventDefault();
                setAt(i);
                viewer.current?.showModal();
              }}
            >
              <span className={g.card} data-reveal="open"><Image src={item.small} alt="" /></span>
              <span className={look === 'wall' ? 'visually-hidden' : g.text}><strong>{item.title}</strong> <span>{item.text}</span></span>
            </a>
          </li>
        ))}
      </ul>
      {look === 'wall' && <p className={g.text} aria-hidden="true"><strong>{items[over].title}</strong> <span>{items[over].text}</span></p>}

      <dialog
        ref={viewer}
        className={g.viewer}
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
            <div className={g.bar}>
              <p aria-live="polite"><strong>{shown.title}</strong> {shown.text}</p>
              <button className="pill" onClick={() => step(-1)}>Previous</button>
              <button className="pill" onClick={() => step(1)}>Next</button>
              <button className="pill" autoFocus onClick={() => viewer.current?.close()}>Close</button>
            </div>
            <div key={shown.large.src} className={g.large} style={ratio(shown.large)}>
              <Image src={shown.large} alt={`${kind}: ${shown.title}, ${shown.text}`} loading="eager" style={{ backgroundImage: `url(${shown.small.src})` }} />
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
