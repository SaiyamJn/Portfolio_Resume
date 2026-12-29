import type { Metadata, Viewport } from 'next';
import { Mona_Sans } from 'next/font/google';
import { Behaviour } from '@/components/Behaviour';
import { Nav } from '@/components/Nav';
import { Stage } from '@/components/stage/Stage';
import { person, social } from '@/content/site';
import 'lenis/dist/lenis.css';
import './globals.css';

const sans = Mona_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--font-sans' });

const description =
  'Computer science engineer in Bengaluru who builds AI agents and the full-stack products around them, and designs them too.';

export const metadata: Metadata = {
  metadataBase: new URL('https://saiyamjn.github.io'),
  title: { default: `${person.name}, AI and full-stack developer`, template: `%s | ${person.name}` },
  description,
  authors: [{ name: person.name, url: person.github }],
  openGraph: { type: 'website', siteName: person.name, title: person.name, description, images: [social] },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#f3f3f0' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      <body>
        <a className="skip" href="#content">Skip to content</a>
        <Stage />
        <Nav />
        <Behaviour />
        {children}
      </body>
    </html>
  );
}
