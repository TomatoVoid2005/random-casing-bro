import React, { useEffect, useRef, useState } from 'react';
import { ASSET_IDS, SITE_CONFIG } from '../config/siteConfig';
import { clamp01, smoothstep, useReducedMotion } from '../utils/scroll';
import './ProcessSection.css';

// Coordinates inside 1200 x 560 diagram viewBox
const CURVE_PATH =
  'M 90 480 C 210 480, 220 420, 340 420 C 440 420, 500 320, 620 320 C 730 320, 770 230, 860 230 C 905 230, 925 278, 965 278 C 1005 278, 1025 220, 1065 180 C 1100 144, 1125 110, 1150 96';

const NODES = [
  { x: 340, y: 420, threshold: 0.22, side: 'below' as const },
  { x: 620, y: 320, threshold: 0.48, side: 'above' as const },
  { x: 860, y: 230, threshold: 0.68, side: 'below' as const },
  { x: 1095, y: 150, threshold: 0.88, side: 'above' as const },
];

export const ProcessSection: React.FC = () => {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [progress, setProgress] = useState(reduced ? 1 : 0);
  const [rider, setRider] = useState({ x: 90, y: 480 });
  const [pathLen, setPathLen] = useState(1320);

  useEffect(() => {
    const pEl = pathRef.current;
    if (pEl) {
      try {
        setPathLen(pEl.getTotalLength());
      } catch {
        // fallback length
      }
    }
  }, []);

  useEffect(() => {
    if (reduced) {
      setProgress(1);
      setRider({ x: 1150, y: 96 });
      return;
    }

    const section = sectionRef.current;
    if (!section) return;

    let rafId = 0;

    const update = () => {
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      const raw = clamp01(-rect.top / scrollable);
      const t = smoothstep(0.04, 0.92, raw);
      setProgress(t);

      const pEl = pathRef.current;
      if (pEl) {
        try {
          const total = pEl.getTotalLength();
          const pt = pEl.getPointAtLength(t * total);
          setRider({ x: pt.x, y: pt.y });
        } catch {
          // ignore
        }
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

  const dipVisible = progress >= 0.75;
  const endFilled = progress >= 0.95;

  return (
    <section
      ref={sectionRef}
      id="process"
      data-theme="light"
      className={`z-process ${reduced ? 'z-process--static' : ''}`}
      aria-labelledby="process-title"
    >
      <div className="z-process__stage">
        <header className="z-process__header">
          <p className="mono-label z-process__eyebrow">{SITE_CONFIG.process.eyebrow}</p>
          <h2 id="process-title" className="z-process__title">
            {SITE_CONFIG.process.title}
          </h2>
          <p className="z-process__sub">{SITE_CONFIG.process.sub}</p>
        </header>

        {/* Desktop Engineering Spline Diagram (matches frame3.webp) */}
        <div
          className="z-process__diagramWrap"
          data-asset-id={ASSET_IDS.processDiagram}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1200 560"
            className="z-process__svg"
            fill="none"
          >
            {/* Ghost dashed trajectory */}
            <path
              d={CURVE_PATH}
              stroke="rgba(17, 17, 19, 0.16)"
              strokeWidth="2"
              strokeDasharray="4 7"
              strokeLinecap="round"
            />

            {/* Active drawn trajectory */}
            <path
              ref={pathRef}
              d={CURVE_PATH}
              stroke="#111113"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={pathLen}
              strokeDashoffset={(pathLen * (1 - progress)).toFixed(2)}
            />

            {/* Vertical leader rules + dots */}
            {NODES.map((node, idx) => {
              const active = progress >= node.threshold;
              const yEnd = node.side === 'below' ? node.y + 42 : node.y - 42;
              return (
                <g
                  key={idx}
                  style={{
                    opacity: active ? 1 : 0,
                    transition: 'opacity 0.35s ease',
                  }}
                >
                  <line
                    x1={node.x}
                    y1={node.y}
                    x2={node.x}
                    y2={yEnd}
                    stroke="rgba(17, 17, 19, 0.25)"
                    strokeWidth="1.25"
                  />
                  <circle cx={node.x} cy={node.y} r="4.5" fill="#111113" />
                </g>
              );
            })}

            {/* Expected Dip indicator */}
            <g
              style={{
                opacity: dipVisible ? 1 : 0,
                transition: 'opacity 0.35s ease',
              }}
            >
              <line
                x1="965"
                y1="268"
                x2="965"
                y2="200"
                stroke="rgba(17, 17, 19, 0.35)"
                strokeWidth="1.25"
              />
              <path
                d="M960 262 L965 268 L970 262"
                stroke="#111113"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* Riding Zeroth Ring */}
            <g transform={`translate(${rider.x.toFixed(1)}, ${rider.y.toFixed(1)})`}>
              <circle
                r="10.5"
                fill={endFilled ? SITE_CONFIG.colors.you : '#F2F2EF'}
                stroke="#111113"
                strokeWidth="3"
              />
            </g>
          </svg>

          {/* Positioned step callouts aligned to the 4 spline nodes */}
          {SITE_CONFIG.process.steps.map((step, idx) => {
            const node = NODES[idx];
            const active = progress >= node.threshold;
            const leftPct = (node.x / 1200) * 100;
            const topPct = (node.y / 560) * 100;
            return (
              <div
                key={step.n}
                className={`z-process__nodeCard is-${node.side} ${active ? 'is-active' : ''}`}
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
              >
                <p className="z-process__stepTitle">
                  <span className="z-process__stepNum">{step.n}</span> {step.title}
                </p>
                <p className="mono-label z-process__when">{step.when}</p>
                <p className="z-process__stepBody">{step.body}</p>
                <p className="mono-label z-process__delivLabel">
                  {SITE_CONFIG.process.deliverableLabel}
                </p>
                <p className="z-process__delivText">{step.deliverable}</p>
              </div>
            );
          })}

          <div
            className={`z-process__dipNote ${dipVisible ? 'is-active' : ''}`}
            style={{ left: `${(965 / 1200) * 100}%`, top: `${(178 / 560) * 100}%` }}
          >
            <span className="mono-label z-process__dipLead">{SITE_CONFIG.process.dip.lead}</span>{' '}
            <span>{SITE_CONFIG.process.dip.rest}</span>
          </div>
        </div>

        {/* Accessible + Mobile Stack List */}
        <p className="sr-only">{SITE_CONFIG.process.srChart}</p>
        <ol className="z-process__mobileList">
          {SITE_CONFIG.process.steps.map((step, idx) => (
            <li key={step.n} className="z-process__mobileItem">
              <span className="z-process__mobileDot" aria-hidden="true" />
              <h3 className="z-process__stepTitle">
                <span className="z-process__stepNum">{step.n}</span> {step.title}
              </h3>
              <p className="mono-label z-process__when">{step.when}</p>
              <p className="z-process__stepBody">{step.body}</p>
              <p className="mono-label z-process__delivLabel">
                {SITE_CONFIG.process.deliverableLabel}
              </p>
              <p className="z-process__delivText">{step.deliverable}</p>
              {idx === 2 && (
                <p className="z-process__mobileDip">
                  ↓ <strong>{SITE_CONFIG.process.dip.lead}</strong> {SITE_CONFIG.process.dip.rest}
                </p>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
