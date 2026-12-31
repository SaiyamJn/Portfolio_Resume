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
