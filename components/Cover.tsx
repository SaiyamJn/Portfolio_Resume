import Image, { type StaticImageData } from 'next/image';
import type { Project } from '@/content/site';
import w from './work.module.css';

export async function picture(file: string): Promise<StaticImageData> {
  return (await import(`@/content/images/${file}`)).default;
}

/** Screens of a project, set on the same tile for every one of them. */
export async function Cover({ project: { cover, shots } }: { project: Project }) {
  const screens = await Promise.all(cover.map(async (src) => ({ src, image: await picture(src), phone: shots.find((shot) => shot.src === src)?.phone })));
  return (
    <span className={w.cover} data-kind={screens[0].phone ? 'phones' : screens.length > 1 ? 'pair' : 'window'}>
      {screens.map(({ src, image }) => <Image key={src} src={image} alt="" />)}
    </span>
  );
}
