'use client';

import { useEffect, useRef } from 'react';
import type { ShapeName } from '@/content/site';
import type { Look, open } from './engine';
import styles from './stage.module.css';

type Props = {
  shape: ShapeName;
  look?: Look;
  /** What it shows, for those who cannot see it. */
  alt: string;
  /** The parts of a shape with bands that light up. */
  bands?: number[];
  /** Shapes that it will be asked for later. They are built in spare moments. */
  soon?: ShapeName[];
  className?: string;
};

/**
 * A sculpture. Its canvas covers the panel around it, and the sculpture itself stands where this element is placed.
 * Another `shape` makes the beads rebuild. The page is complete without it: no WebGL, no sculpture.
 */
export function Stage({ shape, look = 'plum', alt, bands = [], soon = [], className = '' }: Props) {
  const back = useRef<HTMLDivElement>(null);
  const seat = useRef<HTMLDivElement>(null);
  const view = useRef<ReturnType<typeof open>>(undefined);
  const wanted = useRef({ shape, bands, soon });
  wanted.current = { shape, bands, soon };

  useEffect(() => {
    const canvas = document.createElement('canvas');
    back.current!.append(canvas);
    let gone = false;
    const start = async () => {
      try {
        const { open, prepare } = await import('./engine');
        if (gone) return;
        view.current = open(canvas, seat.current!, look, matchMedia('(prefers-reduced-motion: reduce)').matches);
        view.current.show(wanted.current.shape);
        view.current.light(wanted.current.bands);
        prepare(wanted.current.soon);
      } catch (error) {
        console.warn('The sculpture is off:', error);
      }
    };
    const near = new IntersectionObserver(([{ isIntersecting, boundingClientRect }]) => {
      if (!isIntersecting) return;
      near.disconnect();
      // One that is still below the window waits until the browser has nothing better to do.
      if (boundingClientRect.top > innerHeight && 'requestIdleCallback' in window) requestIdleCallback(start, { timeout: 2500 });
      else start();
    }, { rootMargin: '60% 0px' });
    near.observe(seat.current!);
    return () => {
      gone = true;
      near.disconnect();
      view.current?.stop();
      view.current = undefined;
      canvas.remove();
    };
  }, [look]);

  useEffect(() => view.current?.show(shape), [shape]);
  useEffect(() => view.current?.light(wanted.current.bands), [bands.join()]);

  return (
    <>
      <div ref={back} className={styles.back} aria-hidden="true" />
      <div ref={seat} className={`${styles.seat} ${className}`} role="img" aria-label={alt} />
    </>
  );
}
