'use client';

import { useEffect, useRef } from 'react';
import type { ShapeName } from '@/content/site';
import type { open } from './engine';
import { atRest } from './rest';
import styles from './stage.module.css';

type Props = {
  shape: ShapeName;
  /** What it shows, for those who cannot see it. */
  alt: string;
  /** Shapes that are needed later on. They are built while nothing moves. */
  soon?: ShapeName[];
  className?: string;
};

/**
 * A sculpture. Its canvas covers the block around it, and the sculpture itself stands where this element is placed.
 * Another `shape` makes the beads rebuild. The page is complete without it: no WebGL, no sculpture.
 */
export function Stage({ shape, alt, soon = [], className = '' }: Props) {
  const front = useRef<HTMLDivElement>(null);
  const seat = useRef<HTMLDivElement>(null);
  const view = useRef<ReturnType<typeof open>>(undefined);
  const wanted = useRef({ shape, soon });
  wanted.current = { shape, soon };

  useEffect(() => {
    const canvas = document.createElement('canvas');
    front.current!.append(canvas);
    let gone = false;
    let begun = false;
    let cancel = () => {};
    const start = async () => {
      if (begun) return;
      begun = true;
      quit();
      try {
        const { open, prepare } = await import('./engine');
        if (gone) return;
        view.current = open(canvas, seat.current!, matchMedia('(prefers-reduced-motion: reduce)').matches);
        view.current.show(wanted.current.shape);
        prepare(wanted.current.soon);
      } catch (error) {
        console.warn('The sculpture is off:', error);
      }
    };
    // In sight it starts at once. One screen away it waits for a good moment.
    const seen = new IntersectionObserver(([{ isIntersecting }]) => isIntersecting && start());
    const near = new IntersectionObserver(([{ isIntersecting }]) => {
      if (!isIntersecting) return;
      near.disconnect();
      cancel = atRest(start);
    }, { rootMargin: '100% 0px' });
    const quit = () => {
      seen.disconnect();
      near.disconnect();
      cancel();
    };
    seen.observe(seat.current!);
    near.observe(seat.current!);
    return () => {
      gone = true;
      quit();
      view.current?.stop();
      view.current = undefined;
      canvas.remove();
    };
  }, []);

  useEffect(() => view.current?.show(shape), [shape]);

  return (
    <>
      <div ref={front} className={styles.front} aria-hidden="true" />
      <div ref={seat} className={`${styles.seat} ${className}`} role="img" aria-label={alt} />
    </>
  );
}
