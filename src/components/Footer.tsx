import React, { useEffect, useState } from 'react';
import { ASSET_IDS, SITE_CONFIG } from '../config/siteConfig';
import { scrollToTarget } from '../utils/scroll';
import { ZerothMark } from './ZerothMark';
import './Footer.css';

interface FooterProps {
  onOpenLegal: (kind: 'impressum' | 'datenschutz') => void;
  onReplayTour: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenLegal, onReplayTour }) => {
  const [measured, setMeasured] = useState<string | null>(null);

  useEffect(() => {
    const supported =
      typeof PerformanceObserver !== 'undefined'
        ? PerformanceObserver.supportedEntryTypes ?? []
        : [];
    if (
      !supported.includes('largest-contentful-paint') ||
      !supported.includes('layout-shift')
    ) {
      return;
    }

    let lcp = 0;
    let cls = 0;
    const lcpObs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        lcp = Math.max(lcp, entry.startTime);
      }
    });
    const clsObs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as Array<PerformanceEntry & { hadRecentInput?: boolean; value?: number }>) {
        if (!entry.hadRecentInput && typeof entry.value === 'number') {
          cls += entry.value;
        }
      }
    });

    lcpObs.observe({ type: 'largest-contentful-paint', buffered: true });
    clsObs.observe({ type: 'layout-shift', buffered: true });

    const timer = window.setTimeout(() => {
      lcpObs.disconnect();
      clsObs.disconnect();
      if (lcp > 0) {
        setMeasured(
          SITE_CONFIG.footer.measured
            .replace('{lcp}', (lcp / 1000).toFixed(1))
            .replace('{cls}', cls.toFixed(2))
        );
      }
    }, 1800);

    return () => {
      window.clearTimeout(timer);
      lcpObs.disconnect();
      clsObs.disconnect();
    };
  }, []);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    scrollToTarget(href, 1100);
  };

  return (
    <footer className="z-footer" data-theme="dark">
      <div className="z-footer__inner">
        <div className="z-footer__top">
          <a
            href="#hero"
            className="z-footer__lockup"
            onClick={(e) => handleLink(e, '#hero')}
            aria-label={`${SITE_CONFIG.brand.name}, back to the top`}
          >
            <ZerothMark className="z-footer__mark" />
            <span className="z-footer__word">{SITE_CONFIG.brand.wordmark}</span>
          </a>

          <nav className="z-footer__col z-footer__services" aria-labelledby="footer-services">
            <p id="footer-services" className="mono-label z-footer__colTitle">
              {SITE_CONFIG.footer.services.title}
            </p>
            <ul className="z-footer__list">
              {SITE_CONFIG.footer.services.links.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="z-footer__link"
                    onClick={(e) => handleLink(e, item.href)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="z-footer__col z-footer__studio" aria-labelledby="footer-studio">
            <p id="footer-studio" className="mono-label z-footer__colTitle">
              {SITE_CONFIG.footer.studio.title}
            </p>
            <ul className="z-footer__list">
              {SITE_CONFIG.footer.studio.links.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="z-footer__link"
                    onClick={(e) => handleLink(e, item.href)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="z-footer__col z-footer__office">
            <p className="mono-label z-footer__colTitle">{SITE_CONFIG.footer.office.title}</p>
            <ul className="z-footer__list">
              {SITE_CONFIG.footer.office.lines.map((line) => (
                <li key={line} className="z-footer__plain">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="z-footer__notes">
          {SITE_CONFIG.footer.notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </div>

        <div className="z-footer__bottom" data-asset-id={ASSET_IDS.legalMark}>
          <p className="z-footer__legal">{SITE_CONFIG.footer.legal}</p>

          <ul className="z-footer__legalLinks" aria-label="Legal">
            {SITE_CONFIG.footer.legalLinks.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="z-footer__link"
                  onClick={() => onOpenLegal(item.id)}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>

          <button type="button" className="z-footer__replay" onClick={onReplayTour}>
            <svg viewBox="0 0 24 24" className="z-footer__replayIcon" aria-hidden="true">
              <path
                d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4 4.5V9h4.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {SITE_CONFIG.footer.replay}
          </button>

          {measured && <p className="z-footer__measured">{measured}</p>}
        </div>
      </div>
    </footer>
  );
};
