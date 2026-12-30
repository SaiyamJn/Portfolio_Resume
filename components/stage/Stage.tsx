'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import type { start } from './engine';
import styles from './stage.module.css';

/** The canvas behind the page. It stays mounted between pages, so shapes travel from one to the next. */
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<ReturnType<typeof start>>(undefined);
  const path = usePathname();

  useEffect(() => {
    let gone = false;
    const load = () =>
      import('./engine')
        .then(({ start }) => {
          if (gone || !canvas.current) return;
          engine.current = start(canvas.current, matchMedia('(prefers-reduced-motion: reduce)').matches);
        })
        .catch((error) => console.warn('The 3D scene is off:', error));
    // Starting WebGL can block a cold browser for most of a second, so the text is painted first.
    // The page is complete without the scene.
    requestAnimationFrame(() => setTimeout(load, 50));
    return () => {
      gone = true;
      engine.current?.stop();
      engine.current = undefined;
    };
  }, []);

  useEffect(() => engine.current?.refresh(), [path]);

  // A section may swap its shape on the spot, like Work does.
  useEffect(() => {
    const swap = new MutationObserver(() => engine.current?.refresh());
    swap.observe(document.body, { subtree: true, attributeFilter: ['data-shape'] });
    return () => swap.disconnect();
  }, []);

  return <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />;
}
