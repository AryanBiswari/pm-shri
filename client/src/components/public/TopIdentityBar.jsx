import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { getStoredUser } from '../../utils/api';

const NAV_TABS = [
  { key: 'home', icon: '🏠', en: 'Home', hi: 'होम' },
  { key: 'about', icon: '🏛️', en: 'About Us', hi: 'हमारे बारे में' },
  { key: 'academics', icon: '👩‍🏫', en: 'Academics & Staff', hi: 'शैक्षणिक और स्टाफ़' },
  { key: 'infrastructure', icon: '🔬', en: 'Infrastructure & Activities', hi: 'इंफ्रास्ट्रक्चर और गतिविधियां' },
  { key: 'notices', icon: '📢', en: 'Notice Board & Downloads', hi: 'सूचना पटल और डाउनलोड' },
  { key: 'contact', icon: '📍', en: 'Contact Us', hi: 'संपर्क' },
];

export default function TopIdentityBar({ activeTab, onSelectTab }) {
  const { lang, toggleLanguage, fontScale, setFontScale, theme, toggleTheme, t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const currentUser = getStoredUser();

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
              <h1 className="school-title">{t('schoolName')}</h1>
              <p className="school-meta">{t('stateName')}</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Link to={currentUser ? '/dashboard' : '/login'} className="btn btn-primary btn-sm">
              {currentUser ? t('adminHub') : t('staffLogin')}
            </Link>
          </div>
        </div>
      </header>

      {onSelectTab && (
        <nav className="main-nav-bar" aria-label="Main website navigation">
          <div className="container main-nav-list" role="tablist">
            {NAV_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.key}
                className={`main-nav-tab ${activeTab === tab.key ? 'active' : ''}`}
                onClick={() => onSelectTab(tab.key)}
              >
                <span aria-hidden="true" style={{ marginRight: '0.35rem' }}>{tab.icon}</span>
                {lang === 'hi' ? tab.hi : tab.en}
              </button>
            ))}
          </div>
        </nav>
      )}
    </>
  );
}
