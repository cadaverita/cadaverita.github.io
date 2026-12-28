'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import MothDoor from '@/components/door/MothDoor';
import { projects } from '@/content/projects';

// Cards in this page's own order and wording, falling back to the shared text.
const cards = [...projects]
  .sort((a, b) => (a.surface?.order ?? Infinity) - (b.surface?.order ?? Infinity))
  .map((p, i) => ({
    title: p.surface?.title ?? p.title,
    tag: p.surface?.tag ?? p.award,
    description: p.surface?.description ?? p.description,
    tech: p.surface?.tech ?? [...p.skills, ...p.also],
    accent: (p.surface?.order ?? i + 1) % 2 ? 'amethyst' : 'crimson',
    links: [
      { label: 'Code', href: p.code },
      { label: 'Demo', href: p.demo },
      { label: 'Write-up', href: p.writeup },
    ].filter((link) => link.href),
    images: p.images ?? [],
  }));

export default function Projects({ moth }: { moth: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.05 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="projects" ref={ref} className="section-container">
      <div className={`transition-all duration-1000 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        <p className="text-ember text-sm tracking-[0.3em] uppercase mb-2 font-inter">The compendium<MothDoor>{moth}</MothDoor></p>
        <h2 className="section-title">Projects</h2>
        <div className="divider" />

        <div className="grid md:grid-cols-2 gap-6 mt-12">
          {cards.map((project, i) => (
            <div
              key={project.title}
              className={`glass-card p-8 group relative overflow-hidden ${
                i === 0 ? 'md:col-span-2' : ''
              }`}
            >
              {/* Subtle top accent line */}
              <div
                className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent ${
                  project.accent === 'crimson'
                    ? 'via-crimson'
                    : 'via-amethyst'
                } to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
              />

              <div className="flex flex-wrap items-center gap-3 mb-4">
                {project.tag && (
                  <span
                    className={`text-xs px-3 py-1 border ${
                      project.accent === 'crimson'
                        ? 'border-crimson/40 text-ember'
                        : 'border-amethyst/40 text-ember'
                    }`}
                  >
                    {project.tag}
                  </span>
                )}
              </div>

              <h3 className="font-cinzel text-bone text-xl mb-3 group-hover:text-ember transition-colors duration-300">
                {project.title}
              </h3>

              <p className="text-ash text-sm leading-relaxed mb-6">
                {project.description}
              </p>

              <div className="flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <span
                    key={t}
                    className="text-xs px-2 py-1 bg-void/50 text-ash/70 border border-ash/10"
                  >
                    {t}
                  </span>
                ))}
              </div>

              {project.links.length > 0 && (
                <div className="flex flex-wrap gap-6 mt-6">
                  {project.links.map(({ label, href }) => (
                    <a
                      key={label}
                      href={href}
                      {...(href?.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
                      className="text-ember text-sm tracking-wider hover:text-bone transition-colors duration-300"
                    >
                      {label}
                    </a>
                  ))}
                </div>
              )}

              {project.images.map((src) => (
                // the export serves images as they are, so next/image would add nothing
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt={project.title} className="block max-w-full mt-6 border border-ash/10" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
