import React, { useEffect, useRef, useState } from 'react';
import { ASSET_IDS, SITE_CONFIG } from '../config/siteConfig';
import { clamp01, lerp, smoothstep, useReducedMotion } from '../utils/scroll';
import { ZerothMark } from './ZerothMark';
import './FilmSection.css';

interface FilmState {
  progress: number;
  activeBeat: number;
  isLight: boolean;
}

export const FilmSection: React.FC = () => {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [state, setState] = useState<FilmState>({
    progress: 0,
    activeBeat: 0,
    isLight: false,
  });

  useEffect(() => {
    if (reduced) return;
    const section = sectionRef.current;
    if (!section) return;

    let rafId = 0;

    const update = () => {
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      const progress = clamp01(-rect.top / scrollable);

      let beat = -1;
      SITE_CONFIG.film.captions.forEach((c, idx) => {
        if (progress >= c.from - 0.015) beat = idx;
      });
      if (beat < 0 && progress > 0) beat = 0;

      const isLight = progress >= 0.87;

      setState((prev) => {
        if (
          Math.abs(prev.progress - progress) < 0.0005 &&
          prev.activeBeat === beat &&
          prev.isLight === isLight
        ) {
          return prev;
        }
        return { progress, activeBeat: beat, isLight };
      });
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

  if (reduced) {
    return (
      <section
        id="film"
        data-theme="dark"
        className="z-film z-film--static"
        aria-label={SITE_CONFIG.film.srHeading}
      >
        <div className="z-film__staticWrap">
          <h2 className="sr-only">{SITE_CONFIG.film.srHeading}</h2>

          <div className="z-film__staticCard">
            <p className="mono-label z-film__staticEyebrow">
              {SITE_CONFIG.film.captions[0].eyebrow}
            </p>
            <h3>{SITE_CONFIG.film.captions[0].title}</h3>
            <p>{SITE_CONFIG.film.captions[0].sub}</p>
            <div className="z-film__searchPill z-film__searchPill--static">
              <SearchIcon />
              <span>{SITE_CONFIG.film.defaultQuery}</span>
            </div>
          </div>

          <div className="z-film__staticCard" data-asset-id={ASSET_IDS.resultCards}>
            <p className="mono-label z-film__staticEyebrow">
              {SITE_CONFIG.film.captions[3].eyebrow}
            </p>
            <h3>{SITE_CONFIG.film.captions[3].title}</h3>
            <p>{SITE_CONFIG.film.captions[3].sub}</p>
            <div className="z-film__resultCard z-film__resultCard--fixed z-film__resultCard--static">
              <div className="z-film__cardRank">47</div>
              <div className="z-film__cardLines">
                <div className="z-film__cardHead">
                  <span className="z-film__cardThumb is-solid" />
                  <span className="z-film__cardBar is-title" />
                </div>
                <div className="z-film__stars">★★★★★</div>
                <div className="z-film__cardBar is-sub" />
                <div className="z-film__cardBar is-short" />
              </div>
            </div>
            <div className="z-film__chipsRow">
              {SITE_CONFIG.film.chips.map((c) => (
                <span key={c.back} className="z-film__staticChip">
                  {c.back}
                </span>
              ))}
            </div>
          </div>

          <div className="z-film__staticCard">
            <p className="mono-label z-film__staticEyebrow">
              {SITE_CONFIG.film.captions[7].eyebrow}
            </p>
            <h3>{SITE_CONFIG.film.captions[7].title}</h3>
            <p>{SITE_CONFIG.film.captions[7].sub}</p>
            <p className="z-film__staticSource">{SITE_CONFIG.film.captions[7].source}</p>
          </div>

          <div className="z-film__staticFinale">
            <ZerothMark className="z-film__finaleMark" />
            <p className="mono-label z-film__staticEyebrow">
              {SITE_CONFIG.film.captions[8].eyebrow}
            </p>
            <h3>{SITE_CONFIG.film.captions[8].title}</h3>
            <p>{SITE_CONFIG.film.captions[8].sub}</p>
          </div>
        </div>
      </section>
    );
  }

  const p = state.progress;

  // Beat timings (normalized 0 -> 1)
  const searchIn = smoothstep(0.0, 0.04, p);
  const typingT = smoothstep(0.025, 0.09, p);
  const typedLen = Math.round(typingT * SITE_CONFIG.film.defaultQuery.length);
  const typedQuery = SITE_CONFIG.film.defaultQuery.slice(0, typedLen);

  // Search bar rises and fades as cards take over
  const searchRise = smoothstep(0.11, 0.17, p);
  const searchToTopBar = smoothstep(0.11, 0.22, p);
  const searchFinalOut = 1 - smoothstep(0.82, 0.87, p);

  // Perspective stack (0.11 -> 0.56)
  const cardsAppear = smoothstep(0.11, 0.16, p);
  const cardsFlatten = smoothstep(0.17, 0.36, p);
  const tiltX = lerp(24, 0, cardsFlatten);
  const tiltY = lerp(-12, 0, cardsFlatten);
  const tiltZ = lerp(-4, 0, cardsFlatten);

  // Scanner sweep across Result 47 (0.29 -> 0.38)
  const scanAppear = smoothstep(0.285, 0.31, p) * (1 - smoothstep(0.375, 0.395, p));
  const scanX = lerp(-48, 120, smoothstep(0.295, 0.38, p));
  const fixProgress = smoothstep(0.32, 0.36, p);

  // Chips visibility & 3D flip
  const chipsOpacity =
    smoothstep(0.20, 0.225, p) * (1 - smoothstep(0.375, 0.395, p));
  const flipTimings = [0.315, 0.33, 0.345];

  // Rank climb (47 -> 1) across 0.395 -> 0.52
  const climbT = smoothstep(0.395, 0.515, p);
  const rankNumber = Math.max(
    1,
    Math.round(
      climbT < 0.2
        ? lerp(47, 42, climbT / 0.2)
        : climbT < 0.55
        ? lerp(42, 15, (climbT - 0.2) / 0.35)
        : climbT < 0.82
        ? lerp(15, 2, (climbT - 0.55) / 0.27)
        : lerp(2, 1, (climbT - 0.82) / 0.18)
    )
  );
  const neighborAbove = rankNumber <= 2 ? '' : String(rankNumber - 2);
  const neighborPrev = rankNumber <= 1 ? '' : String(rankNumber - 1);
  const neighborNext = String(rankNumber + 1);

  // Rank 1 shift down to make room for AI Answer panel (0.61 -> 0.67)
  const answerMove = smoothstep(0.605, 0.665, p);
  const answerOpacity = smoothstep(0.61, 0.65, p) * (1 - smoothstep(0.84, 0.89, p));
  const answerTextT = smoothstep(0.64, 0.69, p);
  const quoteT = smoothstep(0.715, 0.775, p);

  // Finale morph into Zeroth mark (0.83 -> 0.94)
  const morphT = smoothstep(0.83, 0.91, p);
  const bgTheme = smoothstep(0.84, 0.89, p);
  const finaleMarkOpacity = smoothstep(0.87, 0.92, p);

  const stageBg = bgTheme > 0.5 ? '#F2F2EF' : '#000000';

  return (
    <section
      ref={sectionRef}
      id="film"
      data-theme={state.isLight ? 'light' : 'dark'}
      className={`z-film ${state.isLight ? 'z-film--light' : ''}`}
      style={{ backgroundColor: stageBg }}
      aria-label={SITE_CONFIG.film.srHeading}
    >
      <div className="z-film__stage">
        <h2 className="sr-only">{SITE_CONFIG.film.srHeading}</h2>

        {/* Radial subtle light pool */}
        <div
          className="z-film__pool"
          style={{ opacity: (1 - bgTheme) * (0.25 + 0.55 * cardsAppear) }}
          aria-hidden="true"
        />

        {/* Top / centered search bar */}
        <div
          className="z-film__searchWrap"
          style={{
            opacity: searchIn * searchFinalOut * (1 - morphT),
            transform: `translate3d(-50%, ${lerp(0, -170, searchToTopBar)}px, 0) scale(${lerp(
              1,
              0.78,
              searchToTopBar
            )})`,
          }}
          aria-hidden="true"
        >
          <div className="z-film__searchPill">
            <SearchIcon />
            <span className="z-film__searchText" style={{ opacity: 1 - searchRise }}>
              {typedQuery}
              {typingT > 0.02 && typingT < 1 && <span className="z-film__caret" />}
            </span>
          </div>
        </div>

        {/* 3D Perspective Search Result Stack + AI Answer Panel */}
        <div
          className="z-film__scene"
          data-asset-id={ASSET_IDS.resultCards}
          style={{
            opacity: cardsAppear * (1 - smoothstep(0.85, 0.9, p)),
            transform: `translate3d(0, ${lerp(40, 0, cardsAppear)}px, 0) scale(${lerp(
              1,
              0.38,
              morphT
            )})`,
          }}
          aria-hidden="true"
        >
          {/* AI ANSWER Panel above #1 */}
          <div
            className="z-film__answerPanel"
            style={{
              opacity: answerOpacity,
              transform: `translate3d(0, ${lerp(-24, 0, answerMove)}px, 0) scale(${lerp(
                0.95,
                1,
                answerMove
              )})`,
            }}
          >
            <div className="z-film__answerHead">
              <span
                className="z-film__answerTitle"
                style={{ opacity: answerTextT }}
              >
                ANSWER
              </span>
              {answerTextT > 0.1 && quoteT < 0.2 && (
                <span className="z-film__answerCursor" />
              )}
            </div>

            <div className="z-film__answerLines">
              <span className="z-film__aLine is-long" style={{ opacity: answerTextT * 0.85 }} />
              <span
                className={`z-film__aLine is-cited ${quoteT > 0.35 ? 'is-active' : ''}`}
                style={{ opacity: answerTextT }}
              >
                <span
                  className="z-film__citedPill"
                  style={{ opacity: smoothstep(0.3, 0.7, quoteT) }}
                />
              </span>
              <span className="z-film__aLine is-mid" style={{ opacity: answerTextT * 0.7 }} />
            </div>

            {/* Curved SVG leader connecting #1 card to quoted line */}
            <svg
              className="z-film__quoteArc"
              viewBox="0 0 600 220"
              fill="none"
              style={{ opacity: quoteT }}
            >
              <path
                d="M 190 210 C 260 175, 290 120, 290 66"
                stroke="rgba(242,242,239,0.55)"
                strokeWidth="1.5"
                strokeDasharray="340"
                strokeDashoffset={340 * (1 - quoteT)}
              />
              <path
                d="M 548 66 L 548 135"
                stroke="#FFE500"
                strokeWidth="1.5"
                strokeDasharray="80"
                strokeDashoffset={80 * (1 - smoothstep(0.45, 0.95, quoteT))}
              />
            </svg>

            <div
              className="z-film__sourceTag"
              style={{ opacity: smoothstep(0.5, 0.9, quoteT) }}
            >
              <span className="z-film__sourcePrefix">SOURCE</span>
              <span>{SITE_CONFIG.film.defaultClient}</span>
            </div>
          </div>

          {/* Tilted Stack */}
          <div
            className="z-film__stack"
            style={{
              transform: `perspective(1200px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) rotateZ(${tiltZ}deg) translate3d(0, ${lerp(
                0,
                148,
                answerMove
              )}px, 0)`,
            }}
          >
            {/* Ghost cards above */}
            {neighborAbove && (
              <div
                className="z-film__ghostCard is-far"
                style={{ opacity: 1 - smoothstep(0.48, 0.56, p) }}
              >
                <span className="z-film__ghostNum">{neighborAbove}</span>
                <span className="z-film__ghostBars" />
              </div>
            )}
            {neighborPrev && (
              <div
                className="z-film__ghostCard is-near"
                style={{ opacity: 1 - smoothstep(0.5, 0.58, p) }}
              >
                <span className="z-film__ghostNum">{neighborPrev}</span>
                <span className="z-film__ghostBars" />
              </div>
            )}

            {/* Hero yellow card (#47 -> #1) */}
            <div
              className={`z-film__resultCard ${fixProgress > 0.5 ? 'is-fixed' : ''}`}
            >
              <div className="z-film__cardRank">{rankNumber}</div>
              <div className="z-film__cardLines">
                <div className="z-film__cardHead">
                  <span
                    className={`z-film__cardThumb ${fixProgress > 0.35 ? 'is-solid' : ''}`}
                  />
                  <span className="z-film__cardBar is-title" />
                </div>
                <div
                  className="z-film__stars"
                  style={{ opacity: fixProgress }}
                >
                  ★★★★★
                </div>
                <div className="z-film__cardBar is-sub" />
                <div className="z-film__cardBar is-short" />
              </div>

              {/* Scanning refractive glass lens */}
              {scanAppear > 0.01 && (
                <div
                  className="z-film__scanLens"
                  style={{
                    opacity: scanAppear,
                    left: `${scanX}%`,
                  }}
                />
              )}
            </div>

            {/* Ghost card below */}
            <div
              className="z-film__ghostCard is-below"
              style={{
                opacity:
                  (1 - answerMove) * (1 - smoothstep(0.54, 0.62, p)) * 0.7,
              }}
            >
              <span className="z-film__ghostNum">{neighborNext}</span>
              <span className="z-film__ghostBars" />
            </div>
          </div>
        </div>

        {/* Finale Zeroth Mark (Beat 09) */}
        <div
          className="z-film__finaleMarkWrap"
          style={{
            opacity: finaleMarkOpacity,
            transform: `translate3d(-50%, -50%, 0) scale(${lerp(0.82, 1, finaleMarkOpacity)})`,
          }}
          aria-hidden="true"
        >
          <ZerothMark className="z-film__finaleMark" />
        </div>

        {/* Captions */}
        <div className="z-film__captions">
          {SITE_CONFIG.film.captions.map((cap, idx) => {
            const fadeIn = smoothstep(cap.from - 0.015, cap.from + 0.01, p);
            const fadeOut = cap.to >= 1 ? 1 : 1 - smoothstep(cap.to - 0.015, cap.to + 0.01, p);
            const vis = fadeIn * fadeOut;
            const yShift = lerp(24, 0, fadeIn) - lerp(0, 24, 1 - fadeOut);

            return (
              <div
                key={cap.eyebrow}
                className={`z-film__caption ${cap.center ? 'is-center' : ''}`}
                style={{
                  opacity: vis,
                  transform: cap.center
                    ? `translate3d(-50%, ${yShift}px, 0)`
                    : `translate3d(0, ${yShift}px, 0)`,
                  pointerEvents: vis > 0.2 ? 'auto' : 'none',
                }}
              >
                <p className="z-film__capEyebrow">{cap.eyebrow}</p>
                <h3
                  className={
                    cap.display
                      ? 'z-film__capDisplay'
                      : cap.center
                      ? 'z-film__capCenterTitle'
                      : 'z-film__capTitle'
                  }
                >
                  {cap.title}
                </h3>
                <p className="z-film__capSub">{cap.sub}</p>
                {cap.source && <p className="z-film__capSource">{cap.source}</p>}
              </div>
            );
          })}

          {/* 3D Flip Diagnostic Chips (Beat 03 -> Beat 04) */}
          <div
            className="z-film__chipsRow"
            style={{ opacity: chipsOpacity }}
            aria-hidden="true"
          >
            {SITE_CONFIG.film.chips.map((chip, idx) => {
              const flipT = smoothstep(flipTimings[idx], flipTimings[idx] + 0.015, p);
              return (
                <div
                  key={chip.front}
                  className="z-film__chip"
                  style={{ transform: `rotateX(${flipT * 180}deg)` }}
                >
                  <span className="z-film__chipFront">{chip.front}</span>
                  <span className="z-film__chipBack">{chip.back}</span>
                </div>
              );
            })}
            <span className="z-film__chipTag">{SITE_CONFIG.film.tag}</span>
          </div>
        </div>

        {/* 9 Beat Ticks */}
        <div
          className="z-film__ticks"
          style={{ opacity: 1 - smoothstep(0.84, 0.88, p) }}
          aria-hidden="true"
        >
          {SITE_CONFIG.film.captions.map((cap, idx) => (
            <span
              key={cap.eyebrow}
              className={`z-film__tick ${state.activeBeat === idx ? 'is-on' : ''}`}
            />
          ))}
        </div>

        {/* Thin Scrub Progress Rail */}
        <div className="z-film__railTrack" aria-hidden="true">
          <div
            className="z-film__rail"
            style={{ transform: `scaleX(${p.toFixed(4)})` }}
          />
        </div>
      </div>
    </section>
  );
};

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="z-film__searchIcon" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M15.5 15.5 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
