import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ManifestoSection } from './components/ManifestoSection';
import { FilmSection } from './components/FilmSection';
import { ServicesSection } from './components/ServicesSection';
import { ResultsSection } from './components/ResultsSection';
import { ProcessSection } from './components/ProcessSection';
import { MarqueeSection } from './components/MarqueeSection';
import { CtaMapSection } from './components/CtaMapSection';
import { Footer } from './components/Footer';
import { AuditModal, LegalModal } from './components/Modals';
import { scrollToTarget, useReducedMotion } from './utils/scroll';

export const App: React.FC = () => {
  const reduced = useReducedMotion();
  const [auditOpen, setAuditOpen] = useState(false);
  const [auditCity, setAuditCity] = useState<string | undefined>(undefined);
  const [legalKind, setLegalKind] = useState<'impressum' | 'datenschutz' | null>(null);
  const [touring, setTouring] = useState(false);
  const tourCancelRef = useRef(false);

  // Sync html[data-theme] cleanly to whichever section occupies the viewport center
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('main section[data-theme]')
    );
    if (!sections.length) return;

    let rafId = 0;
    const syncTheme = () => {
      const mid = window.innerHeight * 0.42;
      let chosen: string = 'dark';
      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= mid && rect.bottom >= mid) {
          chosen = sec.dataset.theme || 'dark';
          break;
        }
      }
      if (document.documentElement.dataset.theme !== chosen) {
        document.documentElement.dataset.theme = chosen;
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncTheme);
    };

    syncTheme();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const stopTour = useCallback(() => {
    tourCancelRef.current = true;
    setTouring(false);
  }, []);

  const startTour = useCallback(() => {
    if (reduced) {
      scrollToTarget('#hero', 0);
      return;
    }
    tourCancelRef.current = false;
    setTouring(true);

    const stops = ['#hero', '#manifesto', '#film', '#services', '#results', '#process', '#cta'];
    let idx = 0;

    const advance = () => {
      if (tourCancelRef.current || idx >= stops.length) {
        setTouring(false);
        return;
      }
      scrollToTarget(stops[idx], 1300);
      idx++;
      window.setTimeout(advance, 2400);
    };

    advance();
  }, [reduced]);

  useEffect(() => {
    if (!touring) return;
    const cancelOnInput = () => stopTour();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') stopTour();
    };
    window.addEventListener('wheel', cancelOnInput, { passive: true, once: true });
    window.addEventListener('touchstart', cancelOnInput, { passive: true, once: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('wheel', cancelOnInput);
      window.removeEventListener('touchstart', cancelOnInput);
      window.removeEventListener('keydown', onKey);
    };
  }, [touring, stopTour]);

  const handleOpenAudit = (prefillCity?: string) => {
    setAuditCity(prefillCity);
    setAuditOpen(true);
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Header
        onOpenAudit={() => handleOpenAudit()}
        onStartTour={startTour}
      />

      <main id="main-content">
        <HeroSection
          onOpenAudit={() => handleOpenAudit()}
          onStartTour={startTour}
        />
        <ManifestoSection />
        <FilmSection />
        <ServicesSection />
        <ResultsSection />
        <ProcessSection />
        <MarqueeSection />
        <CtaMapSection onOpenAudit={handleOpenAudit} />
      </main>

      <Footer
        onOpenLegal={setLegalKind}
        onReplayTour={() => {
          window.scrollTo({ top: 0, behavior: 'auto' });
          window.setTimeout(startTour, 150);
        }}
      />

      {touring && (
        <div
          style={{
            position: 'fixed',
            left: '50%',
            bottom: 20,
            transform: 'translateX(-50%)',
            zIndex: 900,
            padding: '8px 16px',
            borderRadius: 999,
            background: '#0B0B0D',
            border: '1px solid rgba(242,242,239,0.2)',
            color: '#F2F2EF',
            fontFamily: 'var(--f-mono)',
            fontSize: '0.75rem',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <span>Guided tour</span>
          <button
            type="button"
            onClick={stopTour}
            style={{ color: '#FFE500', fontWeight: 600 }}
          >
            Stop (Esc)
          </button>
        </div>
      )}

      <AuditModal
        open={auditOpen}
        prefillCity={auditCity}
        onClose={() => setAuditOpen(false)}
      />

      <LegalModal
        kind={legalKind}
        onClose={() => setLegalKind(null)}
      />
    </>
  );
};

export default App;
