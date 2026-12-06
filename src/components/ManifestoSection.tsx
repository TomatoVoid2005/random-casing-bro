import React, { useEffect, useMemo, useRef } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import { clamp01, useReducedMotion } from '../utils/scroll';
import './ManifestoSection.css';

function tokenizeParagraph(raw: string): Array<{ text: string; highlight: boolean }> {
  const tokens: Array<{ text: string; highlight: boolean }> = [];
  raw.split(/(\^[^^]+\^)/g).forEach((chunk) => {
    if (!chunk) return;
    const isHighlight = /^\^.+\^$/.test(chunk);
    const clean = isHighlight ? chunk.slice(1, -1) : chunk;
    clean.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (part.trim()) {
        tokens.push({ text: part, highlight: isHighlight });
      } else {
        tokens.push({ text: ' ', highlight: false });
      }
    });
  });
  return tokens;
}

export const ManifestoSection: React.FC = () => {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const markRef = useRef<HTMLSpanElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  const tokens = useMemo(() => tokenizeParagraph(SITE_CONFIG.manifesto.paragraph), []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const words = wordRefs.current.filter(Boolean) as HTMLSpanElement[];
    if (reduced) {
      words.forEach((w) => {
        w.style.color = w.dataset.highlight ? SITE_CONFIG.colors.ink : SITE_CONFIG.colors.porcelain;
      });
      if (markRef.current) markRef.current.style.transform = 'scaleX(1)';
      if (statsRef.current) statsRef.current.style.opacity = '1';
      return;
    }

    let rafId = 0;

    const update = () => {
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      const progress = clamp01(-rect.top / scrollable);

      // Word illumination across 0.02 -> 0.78
      const wordSpan = 0.72 / Math.max(1, words.length);
      words.forEach((el, idx) => {
        if (el.dataset.highlight === 'true') return;
        const t = clamp01((progress - (0.04 + idx * wordSpan)) / (wordSpan * 3));
        const r = Math.round(58 + (242 - 58) * t);
        const g = Math.round(58 + (242 - 58) * t);
        const b = Math.round(64 + (239 - 64) * t);
        el.style.color = `rgb(${r}, ${g}, ${b})`;
      });

      // Highlight wipe on "yours." around 0.74 -> 0.85
      const markT = clamp01((progress - 0.72) / 0.1);
      if (markRef.current) {
        markRef.current.style.transform = `scaleX(${markT.toFixed(3)})`;
      }
      const markedEl = words.find((el) => el.dataset.highlight === 'true');
      if (markedEl) {
        markedEl.style.color =
          markT > 0.35 ? SITE_CONFIG.colors.ink : SITE_CONFIG.colors.porcelain;
      }

      // Stats reveal around 0.78 -> 0.92
      if (statsRef.current) {
        const statT = clamp01((progress - 0.76) / 0.14);
        statsRef.current.style.opacity = statT.toFixed(3);
        statsRef.current.style.transform = `translate3d(0, ${((1 - statT) * 24).toFixed(1)}px, 0)`;
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reduced]);

  let wordIndex = 0;

  return (
    <section
      ref={sectionRef}
      id="manifesto"
      data-theme="dark"
      className={`z-manifesto ${reduced ? 'z-manifesto--static' : ''}`}
      aria-labelledby="manifesto-sr-heading"
    >
      <div className="z-manifesto__stage">
        <div className="z-manifesto__column">
          <p className="z-manifesto__label">{SITE_CONFIG.manifesto.label}</p>
          <h2 id="manifesto-sr-heading" className="sr-only">
            {SITE_CONFIG.manifesto.srHeading}
          </h2>

          <p className="z-manifesto__paragraph">
            {tokens.map((tok, i) => {
              if (tok.text === ' ') {
                return <React.Fragment key={i}> </React.Fragment>;
              }
              const currentIdx = wordIndex++;
              if (tok.highlight) {
                return (
                  <span key={i} className="z-manifesto__markWrap">
                    <span
                      ref={markRef}
                      className="z-manifesto__mark"
                      aria-hidden="true"
                    />
                    <span
                      ref={(el) => {
                        wordRefs.current[currentIdx] = el;
                      }}
                      data-highlight="true"
                      className="z-manifesto__word z-manifesto__marked"
                    >
                      {tok.text}
                    </span>
                  </span>
                );
              }
              return (
                <span
                  key={i}
                  ref={(el) => {
                    wordRefs.current[currentIdx] = el;
                  }}
                  className="z-manifesto__word"
                >
                  {tok.text}
                </span>
              );
            })}
          </p>

          <div ref={statsRef} className="z-manifesto__stats">
            {SITE_CONFIG.manifesto.stats.map((stat) => (
              <div key={stat.value} className="z-manifesto__stat">
                <p className="z-manifesto__figure">{stat.value}</p>
                <p className="z-manifesto__sentence">{stat.text}</p>
                <p className="z-manifesto__source">{stat.source}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
