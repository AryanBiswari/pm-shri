import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import Tilt3D from '../common/Tilt3D';

const HERO_SLIDES = [
  {
    src: '/assets/hero-campus.jpg',
    caption_en: 'PM SHRI GGHS Dabra Campus',
    caption_hi: 'पीएम श्री कन्या उ.मा.वि. डबरा परिसर',
  },
  {
    src: '/assets/featured/faculty-wall.webp',
    caption_en: 'Our Dedicated Faculty (Est. 1962)',
    caption_hi: 'हमारा समर्पित शिक्षक परिवार (स्थापना 1962)',
  },
  {
    src: '/assets/album/tiranga-assembly.webp',
    caption_en: 'Har Ghar Tiranga Assembly',
    caption_hi: 'हर घर तिरंगा देशभक्ति सभा',
  },
  {
    src: '/assets/featured/pillar-ict.webp',
    caption_en: 'Smart Interactive Classroom',
    caption_hi: 'स्मार्ट इंटरैक्टिव क्लासरूम',
  },
  {
    src: '/assets/featured/pillar-stem.webp',
    caption_en: 'Chemistry & Science Practicals',
    caption_hi: 'विज्ञान प्रयोगशाला प्रायोगिक सत्र',
  },
];

export default function HeroAndTicker({ urgentNotices = [], onNavigateTab }) {
  const { lang, t, pick } = useLanguage();
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[slideIdx];

  const scrollToNoticeBoard = () => {
    const el = document.getElementById('notice-board');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else if (onNavigateTab) {
      onNavigateTab('home');
    }
  };

  return (
    <>
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <span className="hero-badge">✦ {t('heroBadge')}</span>
            <h1 className="hero-title">{t('heroTitle')}</h1>
            <p className="hero-subtitle">{t('heroSubtitle')}</p>
            <div className="hero-actions">
              <button
                type="button"
                className="btn btn-hero-light"
                onClick={() => onNavigateTab && onNavigateTab('admissions')}
              >
                <span>{t('ctaSchemes')}</span>
                <span className="cta-pill-tag">{lang === 'hi' ? '2026–27' : '2026–27 Open'}</span>
              </button>
              <button
                type="button"
                className="btn btn-hero-ghost"
                onClick={scrollToNoticeBoard}
              >
                <span>{t('ctaNotices')}</span>
                {urgentNotices.length > 0 && (
                  <span className="cta-live-count">{urgentNotices.length}</span>
                )}
              </button>
              <button
                type="button"
                className="btn btn-hero-link"
                onClick={() => onNavigateTab && onNavigateTab('academics')}
              >
                <span>{lang === 'hi' ? 'स्टाफ़ व समय-सारणी' : 'Staff & Timetable'}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          {/* Interactive 3D Campus Photo Slider */}
          <div className="hero-slider-wrap">
            <Tilt3D className="hero-visual-card" maxTilt={6} scale={1.015}>
              <div className="hero-3d-layer">
                <img
                  key={currentSlide.src}
                  className="hero-illustration hero-slide-img"
                  src={currentSlide.src}
                  alt={lang === 'hi' ? currentSlide.caption_hi : currentSlide.caption_en}
                />
                <div className="hero-caption-pill">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M22 10 12 5 2 10l10 5 10-5z" /><path d="M6 12v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" />
                  </svg>
                  <span>{lang === 'hi' ? currentSlide.caption_hi : currentSlide.caption_en}</span>
                </div>
              </div>
            </Tilt3D>

            <div className="slider-controls">
              <button
                type="button"
                className="slider-arrow"
                aria-label="Previous slide"
                onClick={() => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <div className="slider-dots">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.src}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    aria-current={idx === slideIdx ? 'true' : undefined}
                    className={`slider-dot ${idx === slideIdx ? 'active' : ''}`}
                    onClick={() => setSlideIdx(idx)}
                  />
                ))}
              </div>
              <button
                type="button"
                className="slider-arrow"
                aria-label="Next slide"
                onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </section>

      {urgentNotices.length > 0 && (
        <div className="ticker-strip" role="region" aria-label="Urgent announcements">
          <div className="container ticker-inner">
            <span className="badge badge-urgent">{t('urgentLabel')}</span>
            <div className="ticker-items">
              {urgentNotices.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={scrollToNoticeBoard}
                  className="ticker-link"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                >
                  • {pick(item, 'title')}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
