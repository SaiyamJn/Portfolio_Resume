import { type CSSProperties, Fragment } from 'react';

/** A heading cut into words, so each can rise through its own slot. Goes inside an element with data-reveal="words". */
export function Words({ children }: { children: string }) {
  return children.split(' ').map((word, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className="word"><span style={{ '--w': i } as CSSProperties}>{word}</span></span>
    </Fragment>
  ));
}

/** The stylesheet makes a name as large as its panel is wide, for which it has to know how long the name is. */
export const fit = (name: string) => ({ '--letters': name.length }) as CSSProperties;
