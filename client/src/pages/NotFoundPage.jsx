import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import TopIdentityBar from '../components/public/TopIdentityBar';
import SeoHead from '../components/common/SeoHead';

export default function NotFoundPage() {
  const { lang } = useLanguage();

  return (
    <div>
      <SeoHead
        title={
          lang === 'hi'
            ? 'पृष्ठ नहीं मिला (404) | पीएम श्री कन्या उ.मा.वि. डबरा'
            : 'Page Not Found (404) | PM SHRI GGHS Dabra'
        }
        description={
          lang === 'hi'
            ? 'क्षमा करें, यह पृष्ठ उपलब्ध नहीं है।'
            : 'Sorry, the page you are looking for could not be found.'
        }
        path="/404"
        lang={lang}
        noindex
      />
      <TopIdentityBar />
      <main className="container section" style={{ maxWidth: '640px', textAlign: 'center', padding: '4rem 1rem' }}>
        <div className="card" style={{ padding: '2.5rem 1.5rem' }}>
          <p
            style={{
              margin: '0 0 0.5rem',
              fontSize: 'clamp(2.5rem, 6vw, 4rem)',
              fontWeight: 800,
              fontFamily: 'var(--font-display)',
              color: 'var(--primary)',
              lineHeight: 1.05,
            }}
          >
            404
          </p>
          <h1 className="section-title" style={{ marginBottom: '0.75rem' }}>
            {lang === 'hi' ? 'यह पृष्ठ उपलब्ध नहीं है' : 'Page Not Found'}
          </h1>
          <p className="section-subtitle" style={{ margin: '0 auto 1.75rem' }}>
            {lang === 'hi'
              ? 'आप जिस पृष्ठ को खोज रहे हैं, वह हटा दिया गया है या उसका पता बदल गया है।'
              : 'The page you are looking for may have been moved, renamed, or does not exist.'}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/" className="btn btn-primary">
              {lang === 'hi' ? 'मुख्य पृष्ठ पर जाएं' : 'Back to Home'}
            </Link>
            <Link to="/contact" className="btn btn-outline">
              {lang === 'hi' ? 'संपर्क करें' : 'Contact Us'}
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
