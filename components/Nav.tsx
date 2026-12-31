'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { person } from '@/content/site';
import { Mark } from './Mark';
import styles from './nav.module.css';

const sections = [
  ['work', 'Work'],
  ['about', 'About'],
  ['experience', 'Experience'],
  ['skills', 'Skills'],
  ['recognition', 'Recognition'],
  ['design', 'Design'],
  ['contact', 'Contact'],
];

/** Sections that count as part of another one in the bar. */
const within: Record<string, string> = { certificates: 'recognition' };

const resume = `${process.env.NEXT_PUBLIC_BASE_PATH}${person.resume}`;

export function Nav() {
  const home = usePathname() === '/';
  const [active, setActive] = useState('');
  const [state, setState] = useState<'top' | 'shown' | 'hidden'>('top');
  const menu = useRef<HTMLDialogElement>(null);

  // Part of the first panel at the top. Further down it makes room, and comes back as soon as you scroll up.
  useEffect(() => {
    let last = scrollY;
    const onScroll = () => {
      if (scrollY < 24) setState('top');
      else if (Math.abs(scrollY - last) < 6) return;
      else setState(scrollY > last ? 'hidden' : 'shown');
      last = scrollY;
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setActive('');
    if (!home) return;
    const middle = new IntersectionObserver(
      (entries) => entries.forEach(({ isIntersecting, target: { id } }) => isIntersecting && setActive(within[id] ?? id)),
      { rootMargin: '-50% 0px -50% 0px' },
    );
    document.querySelectorAll('main > section').forEach((section) => middle.observe(section));
    return () => middle.disconnect();
  }, [home]);

  const links = (onClick?: () => void) =>
    sections.map(([id, label]) => (
      <li key={id}>
        {home ? (
          <a href={`#${id}`} onClick={onClick} aria-current={active === id ? 'true' : undefined}>{label}</a>
        ) : (
          <Link href={`/#${id}`} onClick={onClick}>{label}</Link>
        )}
      </li>
    ));

  return (
    <header className={styles.bar} data-ground="plum" data-state={state}>
      <Link href="/" className={styles.home} aria-label={`${person.name}, home`}><Mark /><span>{person.name}</span></Link>
      <nav aria-label="Main">
        <ul className={styles.links}>{links()}</ul>
      </nav>
      <a className={styles.resume} href={resume} target="_blank" rel="noopener">Résumé</a>
      <button className={styles.open} onClick={() => menu.current?.showModal()} aria-haspopup="dialog">Menu</button>
      <dialog ref={menu} className={styles.menu} data-ground="indigo" aria-label="Menu" data-lenis-prevent>
        <button className={styles.close} onClick={() => menu.current?.close()}>Close</button>
        <ul>
          {links(() => menu.current?.close())}
          <li><a href={resume} target="_blank" rel="noopener">Résumé</a></li>
        </ul>
      </dialog>
    </header>
  );
}
