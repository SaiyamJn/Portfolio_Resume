'use client';

import Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/** Smooth scrolling, and the moment things arrive. See app/reveal.css. */
export function Behaviour() {
  const path = usePathname();
  const scroller = useRef<Lenis>(undefined);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.12 });
    scroller.current = lenis;
    return () => lenis.destroy();
  }, []);

  useEffect(() => {
    if (!scroller.current) return;
    // Drop any scroll still under way from the page before.
    scroller.current.stop();
    scroller.current.start();

    // Only what is still out of sight waits for its reveal, so nothing the reader sees ever disappears.
    const arriving = new IntersectionObserver(
      (entries) => {
        entries.filter((e) => e.isIntersecting).forEach(({ target }, i) => {
          (target as HTMLElement).style.setProperty('--i', String(Math.min(i, 9)));
          (target as HTMLElement).dataset.state = 'in';
          arriving.unobserve(target);
        });
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    for (const el of document.querySelectorAll<HTMLElement>('main [data-reveal]:not([data-state="in"])')) {
      if (el.getBoundingClientRect().top < innerHeight) continue;
      el.dataset.state = 'wait';
      arriving.observe(el);
    }
    return () => arriving.disconnect();
  }, [path]);

  return null;
}
