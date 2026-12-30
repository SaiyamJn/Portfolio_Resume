import { About, Certificates, Contact, Experience, Hero, Posters, Recognition, Work } from '@/components/sections';
import { Toolkit } from '@/components/Toolkit';

export default function Home() {
  return (
    <main id="content" data-settle="">
      <Hero />
      <Work />
      <About />
      <Experience />
      <Toolkit />
      <Recognition />
      <Certificates />
      <Posters />
      <Contact />
    </main>
  );
}
