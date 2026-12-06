import React, { useState } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import { useReducedMotion } from '../utils/scroll';
import './MarqueeSection.css';

export const MarqueeSection: React.FC = () => {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);

  const copies = reduced ? [0] : [0, 1];

  return (
    <section
      id="marquee"
      data-theme="light"
      className={`z-marquee ${paused ? 'is-paused' : ''} ${reduced ? 'is-static' : ''}`}
      aria-labelledby="marquee-title"
    >
      <header className="z-marquee__head">
        <p className="mono-label z-marquee__eyebrow">{SITE_CONFIG.marquee.eyebrow}</p>
        <h2 id="marquee-title" className="z-marquee__title">
          {SITE_CONFIG.marquee.title}
        </h2>
      </header>

      <div className="z-marquee__rows">
        {/* Row 1: Client wordmarks scrolling left */}
        <div className="z-marquee__row z-marquee__row--clients">
          <div
            className="z-marquee__lane"
            style={{ '--dur': `${SITE_CONFIG.motion.marqueeBaseSeconds.clients}s` } as React.CSSProperties}
          >
            {copies.map((copy) => (
              <ul
                key={copy}
                className="z-marquee__track"
                aria-label={copy === 0 ? SITE_CONFIG.marquee.clientsLabel : undefined}
                aria-hidden={copy > 0 || undefined}
              >
                {SITE_CONFIG.marquee.clients.map((client) => (
                  <li key={`${copy}-${client.id}`} className="z-marquee__item">
                    <span className={`z-marquee__client is-${client.style}`}>
                      {client.name}
                    </span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        {/* Row 2: Search queries + badges scrolling right */}
        <div className="z-marquee__row z-marquee__row--queries">
          <div
            className="z-marquee__lane is-reverse"
            style={{ '--dur': `${SITE_CONFIG.motion.marqueeBaseSeconds.queries}s` } as React.CSSProperties}
          >
            {copies.map((copy) => (
              <ul
                key={copy}
                className="z-marquee__track"
                aria-label={copy === 0 ? SITE_CONFIG.marquee.queriesLabel : undefined}
                aria-hidden={copy > 0 || undefined}
              >
                {SITE_CONFIG.marquee.queries.map((q) => {
                  const chip = SITE_CONFIG.marquee.chips[q.chip];
                  return (
                    <li key={`${copy}-${q.text}`} className="z-marquee__item z-marquee__queryItem">
                      <span className="z-marquee__query" lang={q.lang}>
                        {q.text}
                      </span>
                      <span className={`z-marquee__chip is-${q.chip}`}>
                        <span aria-hidden="true">{chip.label}</span>
                        <span className="sr-only"> {chip.sr}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            ))}
          </div>
        </div>
      </div>

      <footer className="z-marquee__foot">
        <p className="z-marquee__note">
          <span className="z-marquee__tag">{SITE_CONFIG.marquee.tag}</span>
          <span>{SITE_CONFIG.marquee.footnote}</span>
        </p>

        {!reduced && (
          <button
            type="button"
            className="z-marquee__toggle"
            aria-pressed={paused}
            aria-label={paused ? SITE_CONFIG.marquee.controls.play : SITE_CONFIG.marquee.controls.pause}
            title={paused ? SITE_CONFIG.marquee.controls.play : SITE_CONFIG.marquee.controls.pause}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M8 5.5v13l10.5-6.5L8 5.5Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M9 5.5v13M15 5.5v13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>
        )}
      </footer>
    </section>
  );
};
