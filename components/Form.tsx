import type { ShapeName } from '@/content/site';
import s from './sections.module.css';

/**
 * A place for the dots to gather. The canvas behind the page draws the shape here.
 * With `quiet` they appear on the spot instead of flying in, for shapes with a heading right above them.
 */
export function Form({ shape, alt, note, band, quiet, className }: { shape: ShapeName; alt: string; note?: string; band?: string; quiet?: boolean; className?: string }) {
  return (
    <figure className={className}>
      <div className={s.form} data-shape={shape} data-band={band} data-quiet={quiet ? '' : undefined} role="img" aria-label={alt} />
      {note && <figcaption className={s.note}>{note}</figcaption>}
    </figure>
  );
}
