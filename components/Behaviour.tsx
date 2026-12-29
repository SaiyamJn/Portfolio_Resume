'use client';

import Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/** Smooth scrolling, reveals, and the colours of the bar at the top, which follow the sheet under it. */
export function Behaviour() {
  const path = usePathname();
  const scroller = useRef<Lenis>(undefined);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Also keeps the canvas in step: the page and the dots move in the same frame.
    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.12 });
    scroller.current = lenis;
    // The page holds still while something is open on top of it.
    const hold = (e: Event) => {
      if (e.target instanceof HTMLDialogElement) (e as ToggleEvent).newState === 'open' ? lenis.stop() : lenis.start();
    };
    document.addEventListener('toggle', hold, true);
    return () => {
      document.removeEventListener('toggle', hold, true);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    // Drop any scroll still under way from the page before.
    scroller.current?.stop();
    scroller.current?.start();

    const bar = document.querySelector<HTMLElement>('body > header')!;
    const top = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          // Set on the bar only. On the page itself every element would take part in the fade, on every frame of it.
          bar.dataset.ground = (target as HTMLElement).dataset.ground;
          // What shows when the page is pulled past its end.
          document.documentElement.style.backgroundColor = getComputedStyle(target).getPropertyValue('--bg');
        }
      },
      { rootMargin: '-5% 0px -95% 0px' },
    );
    document.querySelectorAll('main [data-ground]').forEach((sheet) => top.observe(sheet));

    // Only what is still out of sight waits for its reveal, so nothing the reader sees ever disappears.
    const arriving = new IntersectionObserver(
      (entries) => {
        entries.filter((e) => e.isIntersecting).forEach(({ target }, i) => {
          (target as HTMLElement).style.setProperty('--i', String(Math.min(i, 9)));
          (target as HTMLElement).dataset.state = 'in';
          arriving.unobserve(target);
        });
      },
      { rootMargin: '0px 0px -5% 0px' },
    );
    // Watching has a price on every frame, so it starts when the sheet is near.
    const near = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          target.querySelectorAll('[data-state="wait"]').forEach((el) => arriving.observe(el));
          near.unobserve(target);
        }
      },
      { rootMargin: '60% 0px' },
    );
    // A printed picture is an ordinary picture again.
    const printed = (e: AnimationEvent) => {
      if (e.animationName === 'roll') delete (e.target as HTMLElement).dataset.state;
    };
    addEventListener('animationend', printed);
    if (scroller.current) {
      for (const el of document.querySelectorAll<HTMLElement>('main [data-reveal]:not([data-state="in"])')) {
        if (el.getBoundingClientRect().top < innerHeight) continue;
        el.dataset.state = 'wait';
      }
      document.querySelectorAll('main [data-ground]').forEach((sheet) => near.observe(sheet));
    }
    return () => {
      top.disconnect();
      arriving.disconnect();
      near.disconnect();
      removeEventListener('animationend', printed);
    };
  }, [path]);

  return null;
}
