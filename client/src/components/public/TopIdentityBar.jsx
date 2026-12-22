import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { getStoredUser } from '../../utils/api';

const NAV_TABS = [
  { key: 'home', path: '/', icon: '🏠', en: 'Home', hi: 'होम' },
  { key: 'about', path: '/about', icon: '🏛️', en: 'About Us', hi: 'हमारे बारे में' },
  { key: 'academics', path: '/academics', icon: '👩‍🏫', en: 'Academics & Staff', hi: 'शैक्षणिक और स्टाफ़' },
  { key: 'nep-labs', path: '/nep-labs', icon: '🔬', en: 'NEP 2020 Labs', hi: 'एनईपी 2020 लैब' },
  { key: 'digital-magazine', path: '/digital-magazine', icon: '✍️', en: 'Digital Magazine', hi: 'ई-पत्रिका' },
  { key: 'scholarships', path: '/scholarships', icon: '🎓', en: 'Scholarships', hi: 'छात्रवृत्ति' },
  { key: 'notices', path: '/notices', icon: '📢', en: 'Notices', hi: 'सूचना पटल' },
  { key: 'gallery', path: '/gallery', icon: '🖼️', en: 'Gallery', hi: 'गैलरी' },
  { key: 'admissions', path: '/admissions', icon: '📝', en: 'Admissions', hi: 'प्रवेश' },
  { key: 'contact', path: '/contact', icon: '📍', en: 'Contact', hi: 'संपर्क' },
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
              <span>{copied ? `✓ ${t('copied')}` : '📋'}</span>
            </button>
            <span className="helpline-pill" aria-label={t('helpline')}>
              ☎ {t('helpline')}
            </span>
          </div>

          <div className="utility-right">
            <button
              type="button"
              className={`util-btn ${fontScale === 0.9 ? 'active' : ''}`}
              onClick={() => setFontScale(0.9)}
              aria-label="Decrease font size"
            >
              A-
            </button>
            <button
              type="button"
              className={`util-btn ${fontScale === 1 ? 'active' : ''}`}
              onClick={() => setFontScale(1)}
              aria-label="Default font size"
            >
              A
            </button>
            <button
              type="button"
              className={`util-btn ${fontScale === 1.12 ? 'active' : ''}`}
              onClick={() => setFontScale(1.12)}
              aria-label="Increase font size"
            >
              A+
            </button>
            <button type="button" className="util-btn active" onClick={toggleLanguage}>
              {lang === 'hi' ? 'English' : 'हिंदी'}
            </button>
            <button type="button" className="util-btn" onClick={toggleTheme}>
              {theme === 'light' ? t('darkMode') : t('lightMode')}
            </button>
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
            <Link to={currentUser ? '/dashboard' : '/login'} className="btn btn-primary btn-sm desktop-login-btn">
              {currentUser ? t('adminHub') : t('staffLogin')}
            </Link>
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
              <span aria-hidden="true" style={{ marginRight: '0.35rem' }}>{tab.icon}</span>
              {lang === 'hi' ? tab.hi : tab.en}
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
