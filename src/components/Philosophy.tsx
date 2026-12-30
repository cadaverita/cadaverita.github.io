'use client';

import { useEffect, useRef, useState } from 'react';
import type { SurfaceEntry } from '@/lib/entries';

export default function Philosophy({ entries }: { entries: SurfaceEntry[] }) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="philosophy" ref={ref} className="section-container section-band">
      <div className={`transition-all duration-1000 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        <p className="text-ember text-sm tracking-[0.3em] uppercase mb-2 font-inter">Core Beliefs</p>
        <h2 className="section-title">Philosophy & Thoughts</h2>
        <div className="divider" />

        <div className="grid md:grid-cols-2 gap-12 mt-12">
          {entries.map((entry) => (
            <div key={entry.slug} className="space-y-6">
              <h3 className="font-cinzel text-bone text-xl group-hover:text-ember transition-colors duration-300">
                {entry.title}
              </h3>
              <div
                className="text-ash leading-relaxed space-y-4"
                dangerouslySetInnerHTML={{ __html: entry.html }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
