'use client';

import { useState, useEffect } from 'react';

const navLinks = [
  { name: 'About', href: '#about' },
  { name: 'Skills', href: '#skills' },
  { name: 'Projects', href: '#projects' },
  { name: 'Philosophy', href: '#philosophy' },
  { name: 'Contact', href: '#contact' },
];

// The link of the section being read: the last one whose top has passed the upper third of the
// window. A section with no link of its own counts as part of the one before it.
function currentLink(): string | null {
  // the last section can be too short to get that far up
  if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
    return navLinks[navLinks.length - 1].href;
  }
  const passed = navLinks.filter(({ href }) => {
    const section = document.getElementById(href.slice(1));
    return section && section.getBoundingClientRect().top <= window.innerHeight / 3;
  });
  return passed.length ? passed[passed.length - 1].href : null;
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 50);
      setCurrent(currentLink());
    };
    const handleScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    handleScroll(); // the page may open partway down
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-void/90 backdrop-blur-md border-b border-ash/10'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <a
          href="#"
          className="font-cinzel text-xl font-semibold text-bone tracking-widest hover:text-ember transition-colors duration-300"
        >
          H.D
        </a>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              aria-current={current === link.href ? 'location' : undefined}
              className={`${current === link.href ? 'text-ember' : 'text-ash'} text-sm tracking-wider uppercase hover:text-ember transition-colors duration-300 relative group`}
            >
              {link.name}
              <span className={`absolute -bottom-1 left-0 ${current === link.href ? 'w-full bg-blood' : 'w-0 bg-amethyst'} h-px group-hover:w-full transition-all duration-300`} />
            </a>
          ))}
        </div>

        {/* Where you are, on phones. The menu itself says it to screen readers. */}
        <span aria-hidden="true" className="md:hidden ml-auto mr-4 text-ember text-sm tracking-wider uppercase">
          {navLinks.find((link) => link.href === current)?.name}
        </span>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden flex flex-col items-center justify-center gap-1.5 size-11 -my-2 -mr-2.5 group"
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
        >
          <span className={`w-6 h-px bg-bone transition-all duration-300 ${mobileOpen ? 'rotate-45 translate-y-[7px]' : ''}`} />
          <span className={`w-6 h-px bg-bone transition-all duration-300 ${mobileOpen ? 'opacity-0' : ''}`} />
          <span className={`w-6 h-px bg-bone transition-all duration-300 ${mobileOpen ? '-rotate-45 -translate-y-[7px]' : ''}`} />
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        id="mobile-navigation"
        inert={!mobileOpen}
        className={`md:hidden overflow-hidden transition-all duration-500 ${
          mobileOpen ? 'max-h-96 border-b border-ash/10' : 'max-h-0'
        } bg-void/95 backdrop-blur-md`}
      >
        <div className="px-6 py-2 flex flex-col">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              aria-current={current === link.href ? 'location' : undefined}
              className={`py-3 ${current === link.href ? 'text-ember' : 'text-ash'} text-sm tracking-wider uppercase hover:text-ember transition-colors duration-300`}
            >
              {link.name}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
