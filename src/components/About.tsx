'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { profile, surfaceRecognition } from '@/content/profile';

// Phrases of the introduction shown in red.
const highlights = /(large language models|3D game engines from scratch in C|AI-driven cybersecurity defenses)/;

export default function About() {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.2 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="about" ref={ref} className="section-container">
      <div className={`transition-all duration-1000 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        <p className="text-ember text-sm tracking-[0.3em] uppercase mb-2 font-inter">Who I Am</p>
        <h2 className="section-title">About Me</h2>
        <div className="divider" />

        <div className="grid md:grid-cols-2 gap-12 mt-12">
          <div className="space-y-6">
            {profile.intro.map((paragraph) => (
              <p key={paragraph} className="text-ash leading-relaxed">
                {paragraph.replaceAll('’', "'").split(highlights).map((part, i) =>
                  i % 2 ? <span key={i} className="text-ember">{part}</span> : part
                )}
              </p>
            ))}
          </div>

          <div className="space-y-4">
            <div className="glass-card p-6">
              <h3 className="font-cinzel text-bone text-lg mb-3">Education</h3>
              <div className="space-y-4">
                {profile.education.map((course, i) => (
                  <Fragment key={course}>
                    {i > 0 && <div className="w-full h-px bg-ash/10" />}
                    <div>
                      <p className="text-bone text-sm">{course}</p>
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>

            <div className="glass-card p-6">
              <h3 className="font-cinzel text-bone text-lg mb-3">Recognition</h3>
              <ul className="space-y-2">
                {surfaceRecognition.map((line) => (
                  <li key={line} className="text-ash text-sm flex items-start gap-2">
                    <span className="text-blood mt-1">◆</span>
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
