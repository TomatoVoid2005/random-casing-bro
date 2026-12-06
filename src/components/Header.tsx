import React, { useState } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import { scrollToTarget } from '../utils/scroll';
import { ZerothMark } from './ZerothMark';
import './Header.css';

interface HeaderProps {
  onOpenAudit: (prefillCity?: string) => void;
  onStartTour: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenAudit, onStartTour }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMenuOpen(false);
    scrollToTarget(href, 1100);
  };

  return (
    <header className="z-header">
      <div className="z-header__bar">
        <a
          href="#hero"
          className="z-header__brand"
          onClick={(e) => handleNavClick(e, '#hero')}
          aria-label={SITE_CONFIG.brand.name}
        >
          <ZerothMark className="z-header__mark" />
          <span className="z-header__word" aria-hidden="true">
            {SITE_CONFIG.brand.wordmark}
          </span>
        </a>

        <div className="z-header__right">
          <nav className="z-header__links" aria-label="Primary">
            {SITE_CONFIG.nav.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="z-header__link"
                onClick={(e) => handleNavClick(e, link.href)}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            className="z-header__film"
            onClick={() => {
              setMenuOpen(false);
              if (window.scrollY > window.innerHeight * 0.5) {
                onStartTour();
              } else {
                scrollToTarget('#film', 1100);
              }
            }}
          >
            <svg viewBox="0 0 10 10" aria-hidden="true">
              <path d="M2 1.2v7.6L8.6 5z" fill="currentColor" />
            </svg>
            {SITE_CONFIG.nav.filmCta}
          </button>

          <button
            type="button"
            className="z-header__cta"
            onClick={() => {
              setMenuOpen(false);
              onOpenAudit();
            }}
          >
            {SITE_CONFIG.nav.auditCta}
          </button>

          <button
            type="button"
            className="z-header__menuBtn"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className="z-header__menuIcon" aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-nav-drawer" className="z-header__drawer">
          <nav aria-label="Mobile navigation" className="z-header__drawerNav">
            {SITE_CONFIG.nav.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="z-header__drawerLink"
                onClick={(e) => handleNavClick(e, link.href)}
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              className="z-header__drawerLink"
              onClick={() => {
                setMenuOpen(false);
                scrollToTarget('#film', 900);
              }}
            >
              ▸ {SITE_CONFIG.nav.filmCta}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
