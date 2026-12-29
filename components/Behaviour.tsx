'use client';

import Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/** Smooth scrolling, and the ground colour that follows the section in the middle of the window. */
export function Behaviour() {
  const path = usePathname();
  const scroller = useRef<Lenis>(undefined);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Also keeps the canvas in step: the page and the dots move in the same frame.
    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.12 });
    scroller.current = lenis;
    return () => lenis.destroy();
  }, []);

  useEffect(() => {
    // Drop any scroll still under way from the page before.
    scroller.current?.stop();
    scroller.current?.start();

    const root = document.documentElement;
    const middle = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (isIntersecting) root.dataset.ground = (target as HTMLElement).dataset.ground;
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    document.querySelectorAll('main > [data-ground]').forEach((section) => middle.observe(section));
    return () => middle.disconnect();
  }, [path]);

  return null;
}
