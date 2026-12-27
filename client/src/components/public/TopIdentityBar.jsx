import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { getStoredUser } from '../../utils/api';

const ICONS = {
  home: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10.5L12 3l9 7.5" /><path d="M5 10v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10" />
    </svg>
  ),
  about: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 21h18" /><path d="M5 21V9l7-4 7 4v12" /><path d="M9 21v-6h6v6" />
    </svg>
  ),
  academics: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  ),
  'nep-labs': (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 3h6" /><path d="M10 3v6l-5.5 9A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-3L14 9V3" />
    </svg>
  ),
  'digital-magazine': (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  ),
  scholarships: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 10 12 5 2 10l10 5 10-5z" /><path d="M6 12v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" />
    </svg>
  ),
  gallery: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" />
    </svg>
  ),
  admissions: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M9 15h6" /><path d="M9 11h2" />
    </svg>
  ),
  contact: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
    </svg>
  ),
};

const NAV_TABS = [
  { key: 'home', path: '/', en: 'Home', hi: 'होम' },
  { key: 'about', path: '/about', en: 'About Us', hi: 'हमारे बारे में' },
  { key: 'academics', path: '/academics', en: 'Academics & Staff', hi: 'शैक्षणिक और स्टाफ़' },
  { key: 'nep-labs', path: '/nep-labs', en: 'NEP 2020 Labs', hi: 'एनईपी 2020 लैब' },
  { key: 'digital-magazine', path: '/digital-magazine', en: 'E-Magazine', hi: 'ई-पत्रिका' },
  { key: 'scholarships', path: '/scholarships', en: 'Scholarships', hi: 'छात्रवृत्ति' },
  { key: 'gallery', path: '/gallery', en: 'Gallery', hi: 'गैलरी' },
  { key: 'admissions', path: '/admissions', en: 'Admissions', hi: 'प्रवेश' },
  { key: 'contact', path: '/contact', en: 'Contact', hi: 'संपर्क' },
];

export default function TopIdentityBar({ activeTab, onSelectTab }) {
  const { lang, toggleLanguage, fontScale, setFontScale, theme, toggleTheme, t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const currentUser = getStoredUser();

  const handleNavClick = (tab) => {
    setMenuOpen(false);
    if (onSelectTab) {
      onSelectTab(tab.key);
    } else {
      navigate(tab.path);
    }
  };

  const handleCopyUdise = async () => {
    try {
      await navigator.clipboard.writeText('23040120104');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <div className="utility-bar">
        <div className="container utility-inner">
          <div className="utility-left">
            <button
              type="button"
              className="udise-pill"
              onClick={handleCopyUdise}
              title={t('copyUdise')}
            >
              <span>{t('udiseLabel')}: <strong>23040120104</strong></span>
              <span className="udise-copy-icon" aria-hidden="true">
                {copied ? (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                )}
              </span>
              {copied && <span className="udise-copied-text">{t('copied')}</span>}
            </button>
            <span className="helpline-pill" aria-label={t('helpline')}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              {t('helpline')}
            </span>
          </div>

          <div className="utility-right">
            <div className="font-scale-group" role="group" aria-label="Text size">
              <button
                type="button"
                className={`font-scale-btn ${fontScale === 0.9 ? 'active' : ''}`}
                onClick={() => setFontScale(0.9)}
                aria-label="Decrease text size"
                aria-pressed={fontScale === 0.9}
              >
                A-
              </button>
              <button
                type="button"
                className={`font-scale-btn ${fontScale === 1 ? 'active' : ''}`}
                onClick={() => setFontScale(1)}
                aria-label="Default text size"
                aria-pressed={fontScale === 1}
              >
                A
              </button>
              <button
                type="button"
                className={`font-scale-btn ${fontScale === 1.12 ? 'active' : ''}`}
                onClick={() => setFontScale(1.12)}
                aria-label="Increase text size"
                aria-pressed={fontScale === 1.12}
              >
                A+
              </button>
            </div>
            <button
              type="button"
              className="util-btn util-btn-lang"
              onClick={toggleLanguage}
              aria-label={lang === 'hi' ? 'Switch language to English' : 'Switch language to Hindi'}
            >
              {lang === 'hi' ? 'English' : 'हिंदी'}
            </button>
            <button
              type="button"
              className="util-btn"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {theme === 'light' ? (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              ) : (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
                </svg>
              )}
              <span>{theme === 'light' ? t('darkMode') : t('lightMode')}</span>
            </button>
            <Link to={currentUser ? '/dashboard' : '/login'} className="util-admin-link">
              {currentUser ? t('adminHub') : t('staffLogin')}
            </Link>
          </div>
        </div>
      </div>

      <header className="identity-header">
        <div className="container identity-inner">
          <div className="emblem-group">
            <svg className="emblem-svg" viewBox="0 0 64 64" aria-hidden="true">
              <circle cx="32" cy="32" r="30" fill="#7b1e2b" />
              <circle cx="32" cy="32" r="25" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="3 2" />
              <path d="M20 38 L32 18 L44 38 Z" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinejoin="round" />
              <circle cx="32" cy="32" r="4" fill="#fde68a" />
              <text x="32" y="51" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="700">PM SHRI</text>
            </svg>
            <div>
              <p className="school-title" style={{ margin: 0 }}>{t('schoolName')}</p>
              <p className="school-meta">{t('stateName')}</p>
            </div>
          </div>

          <div className="identity-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm desktop-login-btn"
              onClick={() => handleNavClick({ key: 'admissions', path: '/admissions' })}
            >
              {lang === 'hi' ? 'प्रवेश 2026–27' : 'Admissions 2026–27'}
            </button>
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      <nav className={`main-nav-bar ${menuOpen ? 'open' : ''}`} aria-label="Main website navigation">
        <div className="container main-nav-list" role="tablist">
          {NAV_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              className={`main-nav-tab ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => handleNavClick(tab)}
            >
              <span className="nav-tab-icon" aria-hidden="true">{ICONS[tab.key]}</span>
              <span>{lang === 'hi' ? tab.hi : tab.en}</span>
            </button>
          ))}
          <Link
            to={currentUser ? '/dashboard' : '/login'}
            className="btn btn-primary btn-sm mobile-login-link"
            onClick={() => setMenuOpen(false)}
          >
            {currentUser ? t('adminHub') : t('staffLogin')}
          </Link>
        </div>
      </nav>
    </>
  );
}
