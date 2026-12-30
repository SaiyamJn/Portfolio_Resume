import type { CSSProperties } from 'react';

/** How a project's name sets: the length of its longest word, and the lines it takes at about twelve letters each. */
export function setting(name: string) {
  const words = name.split(' ');
  const lines = words.reduce<string[]>((all, word) => {
    const longer = `${all[all.length - 1]} ${word}`;
    return all.length && longer.length <= 12 ? [...all.slice(0, -1), longer] : [...all, word];
  }, []);
  return { '--longest': Math.max(...words.map((w) => w.length)), '--lines': lines.length } as CSSProperties;
}
