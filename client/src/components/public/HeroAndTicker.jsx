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
                {t('ctaSchemes')}
              </button>
              <button
                type="button"
                className="btn btn-hero-ghost"
                onClick={scrollToNoticeBoard}
              >
                {t('ctaNotices')}
              </button>
              <button
                type="button"
                className="btn btn-hero-ghost"
                onClick={() => onNavigateTab && onNavigateTab('academics')}
              >
                {lang === 'hi' ? 'स्टाफ़ व समय-सारणी' : 'Staff & Timetable'}
              </button>
            </div>
          </div>

          {/* Interactive 3D Campus Photo Slider */}
          <div>
            <Tilt3D className="hero-visual-card" maxTilt={7} scale={1.02}>
              <span className="hero-float-chip chip-top" aria-hidden="true">
                ✦ UDISE+ 23040120104
              </span>
              <div className="hero-3d-layer">
                <img
                  key={currentSlide.src}
                  className="hero-illustration hero-slide-img"
                  src={currentSlide.src}
                  alt={lang === 'hi' ? currentSlide.caption_hi : currentSlide.caption_en}
                />
              </div>
              <span className="hero-float-chip chip-bottom" aria-hidden="true">
                🎓 {lang === 'hi' ? currentSlide.caption_hi : currentSlide.caption_en}
              </span>
            </Tilt3D>

            <div className="slider-controls">
              <button
                type="button"
                className="slider-arrow"
                aria-label="Previous slide"
                onClick={() => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              >
                ‹
              </button>
              <div className="slider-dots">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.src}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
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
                ›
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
