import { About, Contact, Experience, Hero, Posters, Recognition, Work } from '@/components/sections';
import { Toolkit } from '@/components/Toolkit';

export default function Home() {
  return (
    <main id="content">
      <Hero />
      <Work />
      <About />
      <Experience />
      <Toolkit />
      <Recognition />
      <Posters />
      <Contact />
    </main>
  );
}
