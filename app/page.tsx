import { About, Certificates, Contact, Experience, Footer, Hero, Posters, Recognition, SelectedWork } from '@/components/sections';
import { Skills } from '@/components/Skills';

export default function Home() {
  return (
    <>
      <main id="content">
        <Hero />
        <SelectedWork />
        <About />
        <Experience />
        <Skills />
        <Recognition />
        <Certificates />
        <Posters />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
