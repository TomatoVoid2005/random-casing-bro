import React, { useEffect, useRef, useState } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import { useReducedMotion } from '../utils/scroll';
import './ResultsSection.css';

export const ResultsSection: React.FC = () => {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(reduced);

  useEffect(() => {
    if (reduced) {
      setRevealed(true);
      return;
    }
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      id="results"
      data-theme="dark"
      className={`z-results ${revealed ? 'is-revealed' : ''}`}
      aria-labelledby="results-title"
    >
      <div className="z-results__inner">
        <header className="z-results__header">
          <div className="z-results__topRow">
            <p className="mono-label z-results__eyebrow">{SITE_CONFIG.results.eyebrow}</p>
            <p className="z-results__badge">{SITE_CONFIG.results.label}</p>
          </div>
          <h2 id="results-title" className="z-results__title">
            {SITE_CONFIG.results.title}
          </h2>
          <p className="z-results__sub">{SITE_CONFIG.results.sub}</p>
        </header>

        <ul className="z-results__figures">
          {SITE_CONFIG.results.figures.map((fig, figIdx) => (
            <li key={fig.value} className="z-results__figure">
              <OdometerValue
                value={fig.value}
                spoken={fig.spoken}
                revealed={revealed}
                delayMs={figIdx * 160}
              />
              <p className="z-results__figLabel">
                {fig.label}
                <span className="z-results__mark" aria-hidden="true">
                  {SITE_CONFIG.results.mark}
                </span>
              </p>
              <p className="z-results__gloss">{fig.gloss}</p>
            </li>
          ))}
        </ul>

        <ul className="z-results__cases">
          {SITE_CONFIG.results.cases.map((item) => (
            <li key={item.client} className="z-results__caseItem">
              <article className="z-results__card">
                <h3 className="z-results__client">
                  {item.client} · {item.city}
                </h3>
                <p className="z-results__sentence">
                  {item.sentence}
                  <span className="z-results__mark" aria-hidden="true">
                    {SITE_CONFIG.results.mark}
                  </span>
                </p>
                <div className="z-results__chip">
                  {item.chip.kind === 'rank' && (
                    <>
                      <span>{item.chip.from}</span>
                      <span aria-hidden="true">→</span>
                      <span className="sr-only"> {item.chip.joiner} </span>
                      <span>{item.chip.to}</span>
                    </>
                  )}
                  {item.chip.kind === 'text' && <span>{item.chip.text}</span>}
                  {item.chip.kind === 'trend' && (
                    <>
                      <span>{item.chip.text}</span>
                      <span aria-hidden="true">↑</span>
                      <span className="sr-only"> {item.chip.spoken}</span>
                    </>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ul>

        <p className="z-results__footnote">
          <span aria-hidden="true">{SITE_CONFIG.results.mark} </span>
          {SITE_CONFIG.results.footnote}
        </p>
      </div>
    </section>
  );
};

const OdometerValue: React.FC<{
  value: string;
  spoken: string;
  revealed: boolean;
  delayMs: number;
}> = ({ value, spoken, revealed, delayMs }) => {
  let digitPos = 0;

  return (
    <p className="z-results__odometer">
      <span className="z-results__window" aria-hidden="true">
        {[...value].map((ch, idx) => {
          if (!/\d/.test(ch)) {
            return (
              <span key={idx} className="z-results__glyph">
                {ch}
              </span>
            );
          }
          const targetDigit = Number(ch);
          const cycles = ++digitPos;
          const totalCells = cycles * 10 + targetDigit + 1;
          const cells = Array.from({ length: totalCells }, (_, k) => k % 10);
          const pct = -(100 * (totalCells - 1)) / totalCells;
          const myDelay = delayMs + cycles * 110;

          return (
            <span key={idx} className="z-results__digit">
              <span
                className="z-results__strip"
                style={{
                  transform: revealed ? `translateY(${pct}%)` : 'translateY(0%)',
                  transitionDelay: `${myDelay}ms`,
                }}
              >
                {cells.map((num, nIdx) => (
                  <span key={nIdx}>{num}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
      <span
        className="z-results__underline"
        style={{
          transform: revealed ? 'scaleX(1)' : 'scaleX(0)',
          transitionDelay: `${delayMs + 420}ms`,
        }}
        aria-hidden="true"
      />
      <span className="sr-only">{spoken}</span>
    </p>
  );
};
