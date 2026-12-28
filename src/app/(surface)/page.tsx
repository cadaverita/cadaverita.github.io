import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Skills from "@/components/Skills";
import Projects from "@/components/Projects";
import Philosophy from "@/components/Philosophy";
import Certifications from "@/components/Certifications";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import MothArt from "@/components/door/MothArt";
import { readEntries, surfaceEntries } from "@/lib/entries";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Skills />
        <Projects moth={<MothArt />} />
        <Philosophy entries={surfaceEntries(readEntries("diary"))} />
        <Certifications />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
