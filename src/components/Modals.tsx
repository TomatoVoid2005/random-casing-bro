import React, { useEffect, useRef, useState } from 'react';
import { ASSET_IDS, SITE_CONFIG } from '../config/siteConfig';
import './Modals.css';

interface AuditModalProps {
  open: boolean;
  prefillCity?: string;
  onClose: () => void;
}

export const AuditModal: React.FC<AuditModalProps> = ({ open, prefillCity, onClose }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [submitted, setSubmitted] = useState(false);
  const [company, setCompany] = useState('');
  const [website, setWebsite] = useState('');
  const [city, setCity] = useState(prefillCity || '');
  const [query, setQuery] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const firstInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (prefillCity) {
      setCity(prefillCity);
    }
  }, [prefillCity]);

  useEffect(() => {
    if (!open) return;
    setError(null);
    const id = window.setTimeout(() => firstInputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !query.trim()) {
      setError('Please enter your company name and a target search query.');
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please provide a valid work email address.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    setStep(1);
    setError(null);
  };

  return (
    <div className="z-modalBackdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="z-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="audit-modal-title"
      >
        <div className="z-modal__head">
          <div>
            <p className="mono-label z-modal__eyebrow">{SITE_CONFIG.auditForm.eyebrow}</p>
            <h2 id="audit-modal-title" className="z-modal__title">
              {SITE_CONFIG.auditForm.title}
            </h2>
          </div>
          <button
            type="button"
            className="z-modal__close"
            onClick={onClose}
            aria-label="Close audit dialog"
          >
            ✕
          </button>
        </div>

        <p className="z-modal__sub">{SITE_CONFIG.auditForm.sub}</p>

        {submitted ? (
          <div className="z-modal__confirm">
            <h3>{SITE_CONFIG.auditForm.confirmation.title}</h3>
            <p>{SITE_CONFIG.auditForm.confirmation.body}</p>
            <div className="z-modal__summary">
              <span>
                <strong>Business:</strong> {company}
              </span>
              {website && (
                <span>
                  <strong>Site:</strong> {website}
                </span>
              )}
              <span>
                <strong>Market:</strong> {city || 'DACH'} · “{query}”
              </span>
            </div>
            <ul>
              {SITE_CONFIG.auditForm.confirmation.checklist.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="z-modal__actions">
              <button type="button" className="z-modal__secondary" onClick={handleReset}>
                {SITE_CONFIG.auditForm.confirmation.resetLabel}
              </button>
              <button type="button" className="z-modal__primary" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="z-modal__steps" aria-label="Form progress">
              <span className={step === 1 ? 'is-active' : 'is-done'}>
                {SITE_CONFIG.auditForm.steps[0]}
              </span>
              <span className={step === 2 ? 'is-active' : ''}>
                {SITE_CONFIG.auditForm.steps[1]}
              </span>
            </div>

            {step === 1 ? (
              <form onSubmit={handleNext} className="z-modal__form" noValidate>
                <div className="z-modal__field">
                  <label htmlFor="audit-company">{SITE_CONFIG.auditForm.fields.company.label}</label>
                  <input
                    ref={firstInputRef}
                    id="audit-company"
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder={SITE_CONFIG.auditForm.fields.company.placeholder}
                  />
                </div>

                <div className="z-modal__row">
                  <div className="z-modal__field">
                    <label htmlFor="audit-website">{SITE_CONFIG.auditForm.fields.website.label}</label>
                    <input
                      id="audit-website"
                      type="url"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder={SITE_CONFIG.auditForm.fields.website.placeholder}
                    />
                  </div>
                  <div className="z-modal__field">
                    <label htmlFor="audit-city">{SITE_CONFIG.auditForm.fields.city.label}</label>
                    <input
                      id="audit-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder={SITE_CONFIG.auditForm.fields.city.placeholder}
                    />
                  </div>
                </div>

                <div className="z-modal__field">
                  <label htmlFor="audit-query">{SITE_CONFIG.auditForm.fields.query.label}</label>
                  <input
                    id="audit-query"
                    type="text"
                    required
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={SITE_CONFIG.auditForm.fields.query.placeholder}
                  />
                </div>

                {error && (
                  <p className="z-modal__error" role="alert">
                    {error}
                  </p>
                )}

                <div className="z-modal__actions">
                  <span className="z-modal__disclaimer">{SITE_CONFIG.auditForm.disclaimer}</span>
                  <button type="submit" className="z-modal__primary">
                    {SITE_CONFIG.auditForm.nextLabel} →
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="z-modal__form" noValidate>
                <div className="z-modal__field">
                  <label htmlFor="audit-email">{SITE_CONFIG.auditForm.fields.email.label}</label>
                  <input
                    id="audit-email"
                    type="email"
                    required
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={SITE_CONFIG.auditForm.fields.email.placeholder}
                  />
                </div>

                <div className="z-modal__field">
                  <label htmlFor="audit-notes">{SITE_CONFIG.auditForm.fields.notes.label}</label>
                  <textarea
                    id="audit-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={SITE_CONFIG.auditForm.fields.notes.placeholder}
                  />
                </div>

                {error && (
                  <p className="z-modal__error" role="alert">
                    {error}
                  </p>
                )}

                <div className="z-modal__actions">
                  <button
                    type="button"
                    className="z-modal__secondary"
                    onClick={() => {
                      setError(null);
                      setStep(1);
                    }}
                  >
                    ← {SITE_CONFIG.auditForm.backLabel}
                  </button>
                  <button type="submit" className="z-modal__primary">
                    {SITE_CONFIG.auditForm.submitLabel}
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
};

interface LegalModalProps {
  kind: 'impressum' | 'datenschutz' | null;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ kind, onClose }) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!kind) return;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [kind, onClose]);

  if (!kind) return null;
  const doc = SITE_CONFIG.legalDialogs[kind];

  return (
    <div className="z-modalBackdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="z-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-modal-title"
        data-asset-id={ASSET_IDS.legalMark}
      >
        <div className="z-modal__head">
          <div>
            <p className="mono-label z-modal__eyebrow">{doc.eyebrow}</p>
            <h2 id="legal-modal-title" className="z-modal__title">
              {doc.title}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="z-modal__close"
            onClick={onClose}
            aria-label="Close legal dialog"
          >
            ✕
          </button>
        </div>

        <div className="z-modal__legalBody">
          {doc.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>

        <div className="z-modal__actions">
          <button type="button" className="z-modal__primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
