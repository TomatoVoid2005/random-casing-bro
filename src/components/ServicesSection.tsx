import React, { useEffect, useRef, useState } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import { clamp01, scrollToTarget, useReducedMotion } from '../utils/scroll';
import { ZerothMark } from './ZerothMark';
import './ServicesSection.css';

export const ServicesSection: React.FC = () => {
  const reduced = useReducedMotion();
  const deckRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const [activeCards, setActiveCards] = useState<boolean[]>([true, false, false, false, false, false]);
  const [cardScales, setCardScales] = useState<number[]>([1, 1, 1, 1, 1, 1]);

  useEffect(() => {
    const cards = cardRefs.current.filter(Boolean) as HTMLElement[];
    if (!cards.length) return;

    if (reduced) {
      setActiveCards(cards.map(() => true));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idx = cards.indexOf(entry.target as HTMLElement);
          if (idx >= 0 && entry.isIntersecting) {
            setActiveCards((prev) => {
              if (prev[idx]) return prev;
              const next = [...prev];
              next[idx] = true;
              return next;
            });
          }
        });
      },
      { threshold: 0.3 }
    );

    cards.forEach((c) => observer.observe(c));

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (window.innerWidth < 1024) {
          setCardScales((prev) => (prev.every((s) => s === 1) ? prev : prev.map(() => 1)));
          return;
        }
        const nextScales = cards.map((card, i) => {
          if (i === cards.length - 1) return 1;
          const nextCard = cards[i + 1];
          const currRect = card.getBoundingClientRect();
          const nextRect = nextCard.getBoundingClientRect();
          const overlap = clamp01(1 - (nextRect.top - currRect.top - 48) / 220);
          return 1 - overlap * 0.024;
        });
        setCardScales(nextScales);
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [reduced]);

  const totalStr = String(SITE_CONFIG.services.cards.length).padStart(2, '0');

  return (
    <section
      id="services"
      data-theme="light"
      className="z-services"
      aria-labelledby="services-title"
    >
      <div className="z-services__headWrap">
        <header className="z-services__head">
          <p className="mono-label z-services__eyebrow">{SITE_CONFIG.services.eyebrow}</p>
          <h2 id="services-title" className="z-services__title">
            {SITE_CONFIG.services.title}
          </h2>
          <p className="z-services__sub">{SITE_CONFIG.services.sub}</p>
        </header>
      </div>

      <div ref={deckRef} className="z-services__deck">
        {SITE_CONFIG.services.cards.map((card, idx) => (
          <div
            key={card.id}
            id={card.id}
            className="z-services__level"
            style={{ '--k': idx } as React.CSSProperties}
          >
            <article
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              className={`z-services__card ${card.dark ? 'is-dark' : ''}`}
              style={{
                transform: `scale(${cardScales[idx]?.toFixed(4) ?? 1})`,
              }}
              aria-labelledby={`svc-title-${card.n}`}
            >
              <div className="z-services__strip">
                <h3 id={`svc-title-${card.n}`} className="z-services__chipWrap">
                  <button
                    type="button"
                    className="z-services__chip"
                    onClick={() => scrollToTarget(`#${card.id}`, 900)}
                  >
                    <span aria-hidden="true">§ {card.n} — </span>
                    {card.tab}
                  </button>
                </h3>
                <span className="z-services__count" aria-hidden="true">
                  {card.n} / {totalStr}
                </span>
              </div>

              <div className="z-services__body">
                <div className="z-services__text">
                  <p className="z-services__headline">{card.headline}</p>
                  <p className="z-services__copy">
                    {card.body}
                    {card.mark && <span className="z-services__mark">{card.mark}</span>}
                  </p>
                  <ul className="z-services__caps">
                    {card.capabilities.map((cap) => (
                      <li key={cap}>{cap}</li>
                    ))}
                  </ul>
                </div>

                <div className={`z-services__inset ${card.dark ? 'is-dark' : ''}`}>
                  <span className="z-services__tag">{SITE_CONFIG.services.tag}</span>
                  <div
                    className="z-services__visual"
                    role="img"
                    aria-label={card.visualLabel}
                  >
                    {idx === 0 && <CrawlVisual active={activeCards[0]} reduced={reduced} />}
                    {idx === 1 && <TopicVisual active={activeCards[1]} reduced={reduced} />}
                    {idx === 2 && <GridVisual active={activeCards[2]} reduced={reduced} />}
                    {idx === 3 && <AnswerVisual active={activeCards[3]} reduced={reduced} />}
                    {idx === 4 && <AuthorityVisual active={activeCards[4]} reduced={reduced} />}
                    {idx === 5 && <BoardVisual active={activeCards[5]} reduced={reduced} />}
                  </div>
                </div>
              </div>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
};

/* § 01 — Technical SEO */
const CrawlVisual: React.FC<{ active: boolean; reduced: boolean }> = ({ active, reduced }) => {
  const [step, setStep] = useState(reduced ? 3 : 0);
  useEffect(() => {
    if (reduced) {
      setStep(3);
      return;
    }
    if (!active) return;
    setStep(0);
    const timers = [
      window.setTimeout(() => setStep(1), 500),
      window.setTimeout(() => setStep(2), 1100),
      window.setTimeout(() => setStep(3), 1700),
    ];
    return () => timers.forEach(clearTimeout);
  }, [active, reduced]);

  const reachable = SITE_CONFIG.services.visuals.crawl.baseReachable + step;
  const branches = [110, 250, 390, 530];
  const isUnreachable = (b: number, l: number) =>
    (b === 0 && l === 1) || (b === 2 && l === 0) || (b === 3 && l === 2);

  return (
    <div className="z-vis z-vis--crawl" aria-hidden="true">
      <div className="z-vis__readoutTL">
        <span className="z-vis__rLabel">{SITE_CONFIG.services.visuals.crawl.readout}</span>
        <span className="z-vis__rVal">
          {reachable}
          <small>/{SITE_CONFIG.services.visuals.crawl.total}</small>
        </span>
      </div>

      <svg viewBox="0 0 640 380" className="z-vis__svg" fill="none">
        <path
          d="M320 56 V112 M110 112 H530 M110 112 V224 M250 112 V224 M390 112 V224 M530 112 V224"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <circle cx="320" cy="56" r="9" fill={SITE_CONFIG.colors.you} stroke="currentColor" strokeWidth="2.5" />

        {branches.map((bx, bIdx) => (
          <g key={bx}>
            <circle cx={bx} cy="166" r="6.5" fill="var(--card)" stroke="currentColor" strokeWidth="1.5" />
            <circle cx={bx} cy="166" r="3.2" fill="currentColor" opacity={step > 0 ? 1 : 0.25} />
            <path
              d={`M${bx - 42} 224 H${bx + 42}`}
              stroke="currentColor"
              strokeOpacity="0.35"
              strokeWidth="1.5"
            />
            {[0, 1, 2].map((lIdx) => {
              const lx = bx + (lIdx - 1) * 42;
              const unreach = isUnreachable(bIdx, lIdx);
              const fixed =
                (bIdx === 0 && step >= 1) ||
                (bIdx === 2 && step >= 2) ||
                (bIdx === 3 && step >= 3);
              return (
                <g key={lx}>
                  <path
                    d={`M${lx} 224 V280`}
                    stroke={unreach && !fixed ? 'var(--slate)' : 'currentColor'}
                    strokeOpacity={unreach && !fixed ? 0.65 : 0.4}
                    strokeDasharray={unreach && !fixed ? '3 4' : undefined}
                    strokeWidth="1.5"
                  />
                  {unreach ? (
                    <g>
                      <circle
                        cx={lx}
                        cy="280"
                        r="8"
                        fill={fixed ? 'currentColor' : 'var(--card)'}
                        stroke={fixed ? 'currentColor' : 'var(--slate)'}
                        strokeDasharray={fixed ? undefined : '2.5 2.5'}
                        strokeWidth="1.8"
                      />
                      {fixed && (
                        <path
                          d={`M${lx - 3.4} 280.2 L${lx - 0.8} 282.8 L${lx + 3.6} 277.6`}
                          stroke="var(--card)"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      )}
                    </g>
                  ) : (
                    <circle
                      cx={lx}
                      cy="280"
                      r="6"
                      fill="var(--card)"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                  )}
                </g>
              );
            })}
          </g>
        ))}
      </svg>

      <div className="z-vis__vitalsRow">
        {SITE_CONFIG.services.visuals.crawl.vitals.map((v, i) => {
          const good = step >= i + 1 || reduced;
          return (
            <div key={v} className="z-vis__vital">
              <div className="z-vis__vitalHead">
                <span>{v}</span>
                <span className={`z-vis__good ${good ? 'is-on' : ''}`}>
                  ✓ {SITE_CONFIG.services.visuals.crawl.good}
                </span>
              </div>
              <div className="z-vis__vitalTrack">
                <div className={`z-vis__vitalFill ${good ? 'is-full' : ''}`} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* § 02 — Content & Authority */
const TopicVisual: React.FC<{ active: boolean; reduced: boolean }> = ({ active, reduced }) => {
  const qs = SITE_CONFIG.services.visuals.topics.questions;
  const startSet = SITE_CONFIG.services.visuals.topics.answeredAtStart;
  const [answeredCount, setAnsweredCount] = useState(reduced ? qs.length : startSet.length);

  useEffect(() => {
    if (reduced) {
      setAnsweredCount(qs.length);
      return;
    }
    if (!active) return;
    setAnsweredCount(startSet.length);
    const id = window.setInterval(() => {
      setAnsweredCount((c) => (c >= qs.length ? qs.length : c + 1));
    }, 420);
    return () => window.clearInterval(id);
  }, [active, reduced, qs.length, startSet.length]);

  const toAnswerOrder = qs.map((_, i) => i).filter((i) => !startSet.includes(i));
  const extraCount = Math.max(0, answeredCount - startSet.length);
  const activeIndices = new Set([
    ...startSet,
    ...toAnswerOrder.slice(0, extraCount),
  ]);

  return (
    <div className="z-vis z-vis--topics" aria-hidden="true">
      <div className="z-vis__readoutTL">
        <span className="z-vis__rLabel">{SITE_CONFIG.services.visuals.topics.readout}</span>
        <span className="z-vis__rVal">
          {answeredCount}
          <small>/{qs.length}</small>
        </span>
      </div>

      <svg viewBox="0 0 640 360" className="z-vis__svg" fill="none">
        <ellipse
          cx="320"
          cy="185"
          rx="215"
          ry="125"
          stroke="currentColor"
          strokeOpacity="0.1"
          strokeDasharray="3 6"
        />
        <circle
          cx="320"
          cy="185"
          r="56"
          stroke="currentColor"
          strokeOpacity={answeredCount === qs.length ? 0.85 : 0.14}
          strokeWidth="2"
        />
        {qs.map((_, i) => {
          const angle = ((-90 + i * 45) * Math.PI) / 180;
          const x1 = 320 + 60 * Math.cos(angle);
          const y1 = 185 + 60 * Math.sin(angle);
          const x2 = 320 + 180 * Math.cos(angle);
          const y2 = 185 + 106 * Math.sin(angle);
          const on = activeIndices.has(i);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeWidth="1.5"
              strokeOpacity={on ? 0.85 : 0.12}
            />
          );
        })}
      </svg>

      <div className="z-vis__topicCenter">{SITE_CONFIG.services.visuals.topics.centre}</div>

      {qs.map((q, i) => {
        const angle = ((-90 + i * 45) * Math.PI) / 180;
        const leftPct = 50 + (215 / 640) * 100 * Math.cos(angle);
        const topPct = 51 + (125 / 360) * 100 * Math.sin(angle);
        const on = activeIndices.has(i);
        return (
          <span
            key={q}
            className={`z-vis__topicPill ${on ? 'is-on' : ''}`}
            style={{ left: `${leftPct}%`, top: `${topPct}%` }}
          >
            {q}
          </span>
        );
      })}
    </div>
  );
};

/* § 03 — Local SEO 7x7 Geo-Grid */
const GridVisual: React.FC<{ active: boolean; reduced: boolean }> = ({ active, reduced }) => {
  const { before, after } = SITE_CONFIG.services.visuals.grid;
  const [swept, setSwept] = useState(reduced);

  useEffect(() => {
    if (reduced) {
      setSwept(true);
      return;
    }
    if (!active) return;
    setSwept(false);
    const id = window.setTimeout(() => setSwept(true), 450);
    return () => window.clearTimeout(id);
  }, [active, reduced]);

  const matrix = swept ? after : before;
  const avg = (
    matrix.flat().reduce((a, b) => a + b, 0) / matrix.flat().length
  ).toFixed(1);

  return (
    <div className="z-vis z-vis--grid" aria-hidden="true">
      <div className="z-vis__gridMeta">
        <div>
          <span className="z-vis__rLabel">{SITE_CONFIG.services.visuals.grid.readout}</span>
          <span className="z-vis__rLabel">{SITE_CONFIG.services.visuals.grid.readoutSub}</span>
          <span className="z-vis__rVal">{avg}</span>
        </div>

        <div className="z-vis__geoMatrix">
          {matrix.map((row, r) =>
            row.map((val, c) => {
              const isCenter = r === 3 && c === 3;
              if (isCenter) {
                return (
                  <span key={`${r}-${c}`} className="z-vis__geoPin">
                    <ZerothMark className="z-vis__geoPinMark" />
                  </span>
                );
              }
              const isTop = swept && val <= 3;
              return (
                <span
                  key={`${r}-${c}`}
                  className={`z-vis__geoDot ${isTop ? 'is-top' : ''}`}
                  style={{ transitionDelay: `${((r + c) * 35)}ms` }}
                >
                  {val}
                </span>
              );
            })
          )}
        </div>

        <div className="z-vis__legend">
          <span>
            <i className="is-top" /> {SITE_CONFIG.services.visuals.grid.legendTop}
          </span>
          <span>
            <i className="is-rest" /> {SITE_CONFIG.services.visuals.grid.legendRest}
          </span>
        </div>
      </div>
    </div>
  );
};

/* § 04 — AI Search · GEO / AEO */
const AnswerVisual: React.FC<{ active: boolean; reduced: boolean }> = ({ active, reduced }) => {
  const { question, brand, rest, citation, engines, cited, citedIn } =
    SITE_CONFIG.services.visuals.answer;
  const full = brand + rest;
  const [chars, setChars] = useState(reduced ? full.length : 0);
  const [citedCount, setCitedCount] = useState(reduced ? engines.length : 0);

  useEffect(() => {
    if (reduced) {
      setChars(full.length);
      setCitedCount(engines.length);
      return;
    }
    if (!active) return;
    setChars(0);
    setCitedCount(0);
    const typeId = window.setInterval(() => {
      setChars((c) => {
        if (c >= full.length) {
          window.clearInterval(typeId);
          return full.length;
        }
        return c + 3;
      });
    }, 36);
    const citeId = window.setInterval(() => {
      setCitedCount((n) => (n >= engines.length ? engines.length : n + 1));
    }, 420);
    return () => {
      window.clearInterval(typeId);
      window.clearInterval(citeId);
    };
  }, [active, reduced, full.length, engines.length]);

  const typedBrand = brand.slice(0, Math.min(chars, brand.length));
  const typedRest = chars > brand.length ? rest.slice(0, chars - brand.length) : '';

  return (
    <div className="z-vis z-vis--answer" aria-hidden="true">
      <div className="z-vis__qBubble">{question}</div>

      <div className="z-vis__aiReply">
        <p className="z-vis__aiLabel">ANSWER</p>
        <p className="z-vis__aiCopy">
          <mark className="z-vis__aiMark">{typedBrand}</mark>
          {typedRest}
        </p>
        {chars >= full.length && (
          <span className="z-vis__aiCite">
            {citation} · {brand}
          </span>
        )}
      </div>

      <div className="z-vis__engines">
        <p className="z-vis__enginesLabel">{citedIn}</p>
        <div className="z-vis__engineGrid">
          {engines.map((eng, i) => {
            const on = i < citedCount;
            return (
              <div key={eng} className={`z-vis__engineChip ${on ? 'is-on' : ''}`}>
                <span>{eng}</span>
                {on && (
                  <span className="z-vis__citedBadge">
                    <i /> {cited}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* § 05 — Digital PR & Links */
const AuthorityVisual: React.FC<{ active: boolean; reduced: boolean }> = ({ active, reduced }) => {
  const { sources, gauge, from, to } = SITE_CONFIG.services.visuals.authority;
  const [litCount, setLitCount] = useState(reduced ? sources.length : 0);

  useEffect(() => {
    if (reduced) {
      setLitCount(sources.length);
      return;
    }
    if (!active) return;
    setLitCount(0);
    const id = window.setInterval(() => {
      setLitCount((n) => (n >= sources.length ? sources.length : n + 1));
    }, 360);
    return () => window.clearInterval(id);
  }, [active, reduced, sources.length]);

  const score = Math.round(from + ((to - from) * litCount) / sources.length);

  return (
    <div className="z-vis z-vis--authority" aria-hidden="true">
      <div className="z-vis__readoutTL">
        <span className="z-vis__rLabel">{gauge}</span>
        <span className="z-vis__rVal">{score}</span>
      </div>

      <svg viewBox="0 0 640 360" className="z-vis__svg" fill="none">
        <circle cx="320" cy="185" r="138" stroke="currentColor" strokeOpacity="0.09" strokeDasharray="3 6" />
        {sources.map((_, i) => {
          const angle = ((-90 + i * 60) * Math.PI) / 180;
          const sx = 320 + 138 * Math.cos(angle);
          const sy = 185 + 138 * Math.sin(angle);
          const ex = 320 + 26 * Math.cos(angle);
          const ey = 185 + 26 * Math.sin(angle);
          const cx = (sx + ex) / 2 + 28 * Math.cos(angle + Math.PI / 2);
          const cy = (sy + ey) / 2 + 28 * Math.sin(angle + Math.PI / 2);
          const on = i < litCount;
          return (
            <path
              key={i}
              d={`M${sx.toFixed(1)} ${sy.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`}
              stroke="currentColor"
              strokeWidth="1.6"
              strokeOpacity={on ? 0.88 : 0.12}
            />
          );
        })}
        <circle cx="320" cy="185" r="18" fill={SITE_CONFIG.colors.you} stroke="currentColor" strokeWidth="4.5" />
      </svg>

      {sources.map((src, i) => {
        const angle = ((-90 + i * 60) * Math.PI) / 180;
        const leftPct = 50 + (152 / 640) * 100 * Math.cos(angle);
        const topPct = 51 + (138 / 360) * 100 * Math.sin(angle);
        const on = i < litCount;
        return (
          <span
            key={src}
            className={`z-vis__pubPill ${on ? 'is-on' : ''}`}
            style={{ left: `${leftPct}%`, top: `${topPct}%` }}
          >
            {src}
          </span>
        );
      })}
    </div>
  );
};

/* § 06 — Analytics & Reporting */
const BoardVisual: React.FC<{ active: boolean; reduced: boolean }> = ({ active, reduced }) => {
  const { notes, here, chips, values } = SITE_CONFIG.services.visuals.board;
  const [drawn, setDrawn] = useState(reduced);

  useEffect(() => {
    if (reduced) {
      setDrawn(true);
      return;
    }
    if (!active) return;
    setDrawn(false);
    const id = window.setTimeout(() => setDrawn(true), 250);
    return () => window.clearTimeout(id);
  }, [active, reduced]);

  const pts = values.map((v, i) => [48 + (i * 540) / (values.length - 1), 272 - v * 210]);
  const pathD = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const areaD = `${pathD} L588 272 L48 272 Z`;
  const noteIndices = [2, 5, 8];
  const lastPt = pts[pts.length - 1];

  return (
    <div className="z-vis z-vis--board" aria-hidden="true">
      <svg viewBox="0 0 640 340" className="z-vis__svg" fill="none">
        {[80, 144, 208].map((y) => (
          <path key={y} d={`M48 ${y} H588`} stroke="currentColor" strokeOpacity="0.08" />
        ))}
        <path d="M48 272 H588" stroke="currentColor" strokeOpacity="0.2" />

        <path d={areaD} fill="currentColor" fillOpacity={drawn ? 0.06 : 0} />
        <path
          d={pathD}
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="720"
          strokeDashoffset={drawn ? 0 : 720}
          style={{ transition: 'stroke-dashoffset 1.3s cubic-bezier(0.16, 1, 0.3, 1)' }}
        />

        {noteIndices.map((pIdx, nIdx) => {
          const [x, y] = pts[pIdx];
          return (
            <g key={pIdx} style={{ opacity: drawn ? 1 : 0, transition: `opacity 0.4s ease ${0.4 + nIdx * 0.2}s` }}>
              <line x1={x} y1={y - 6} x2={x} y2={y - 34} stroke="currentColor" strokeWidth="1" />
              <circle cx={x} cy={y} r="4" fill="currentColor" />
            </g>
          );
        })}

        <circle
          cx={lastPt[0]}
          cy={lastPt[1]}
          r="6.5"
          fill={SITE_CONFIG.colors.you}
          stroke="currentColor"
          strokeWidth="1.5"
          style={{ opacity: drawn ? 1 : 0, transition: 'opacity 0.4s ease 1s' }}
        />
      </svg>

      {noteIndices.map((pIdx, nIdx) => {
        const [x, y] = pts[pIdx];
        return (
          <span
            key={notes[nIdx]}
            className="z-vis__boardNote"
            style={{
              left: `${(x / 640) * 100}%`,
              top: `${((y - 48) / 340) * 100}%`,
              opacity: drawn ? 1 : 0,
              transitionDelay: `${0.45 + nIdx * 0.2}s`,
            }}
          >
            {notes[nIdx]}
          </span>
        );
      })}

      <span
        className="z-vis__boardHere"
        style={{
          left: `${((lastPt[0] - 10) / 640) * 100}%`,
          top: `${((lastPt[1] - 28) / 340) * 100}%`,
          opacity: drawn ? 1 : 0,
        }}
      >
        {here}
      </span>

      <div className="z-vis__boardChips">
        {chips.map((c) => (
          <span key={c}>{c}</span>
        ))}
      </div>
    </div>
  );
};
