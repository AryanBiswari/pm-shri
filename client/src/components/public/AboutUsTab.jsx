import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

const ACHIEVEMENTS = [
  {
    icon: '🏆',
    en: '96.4% MP Board Pass Rate with District Merit Holders',
    hi: '96.4% एमपी बोर्ड परीक्षा परिणाम एवं जिला स्तरीय मेधावी छात्राएं',
  },
  {
    icon: '💻',
    en: 'PM SHRI Smart Interactive Classrooms & 24-Unit ICT Computer Lab',
    hi: 'पीएम श्री स्मार्ट इंटरैक्टिव क्लासरूम एवं 24 कंप्यूटर युक्त आईसीटी लैब',
  },
  {
    icon: '🌿',
    en: '92/100 Green Campus Score — Ek Ped Maa Ke Naam & Eco Club',
    hi: '92/100 हरित परिसर स्कोर — एक पेड़ माँ के नाम एवं इको क्लब',
  },
  {
    icon: '🛠️',
    en: 'Vocational Education Trades: IT/ITES & Beauty and Wellness',
    hi: 'व्यावसायिक शिक्षा ट्रेड: आईटी/आईटीईएस एवं ब्यूटी एंड वेलनेस',
  },
];

export default function AboutUsTab({ asPageHeading = true }) {
  const { lang, t } = useLanguage();
  const HeadingTag = asPageHeading ? 'h1' : 'h2';

  return (
    <section className="container section">
      {/* Principal's Message */}
      <article className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="grid grid-2" style={{ alignItems: 'center', gap: '1.5rem' }}>
          <div>
            <HeadingTag className="section-title">{t('principalDeskTitle')}</HeadingTag>
            <div className="principal-header" style={{ marginBottom: '0.85rem' }}>
              <div className="principal-avatar" style={{ overflow: 'hidden' }}>
                <img
                  src="/assets/featured/principal-avatar.webp"
                  alt={t('principalName')}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div>
                <strong style={{ fontSize: '1.1rem', color: 'var(--text)' }}>
                  {t('principalName')}
                </strong>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  {t('principalRole')}
                </div>
              </div>
            </div>
            <p style={{ marginBottom: '0.75rem' }}>{t('principalMsgShort')}</p>
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>{t('principalMsgFull')}</p>
          </div>

          <img
            src="/assets/featured/principal-desk.webp"
            alt={t('principalName')}
            loading="lazy"
            style={{
              width: '100%',
              maxHeight: '280px',
              objectFit: 'cover',
              borderRadius: '12px',
              border: '1px solid var(--border)',
            }}
          />
        </div>
      </article>

      {/* School History */}
      <article className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="grid grid-2" style={{ alignItems: 'center', gap: '1.5rem' }}>
          <img
            src="/assets/featured/faculty-wall.webp"
            alt="PM SHRI GGHS Dabra Heritage Wall Est. 1962"
            loading="lazy"
            style={{
              width: '100%',
              maxHeight: '260px',
              objectFit: 'cover',
              borderRadius: '12px',
              border: '1px solid var(--border)',
            }}
          />
          <div>
            <span className="badge badge-info" style={{ marginBottom: '0.5rem' }}>
              {lang === 'hi' ? 'स्थापना वर्ष: 1962 • संस्था कोड: 141010' : 'Established: 1962 • Institution Code: 141010'}
            </span>
            <h2 className="section-title">
              {lang === 'hi' ? 'विद्यालय का गौरवशाली इतिहास' : 'Our Heritage & School History'}
            </h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
              {lang === 'hi'
                ? 'वर्ष 1962 में स्थापित शासकीय कन्या उच्चतर माध्यमिक विद्यालय, डबरा (जिला ग्वालियर) ने पिछले 6 दशकों से डबरा एवं आसपास के ग्रामीण अंचलों की हजारों बालिकाओं को गुणवत्तापूर्ण शिक्षा प्रदान की है।'
                : 'Established in 1962, Government Girls Higher Secondary School, Dabra (Dist. Gwalior) has empowered thousands of young women across Dabra and surrounding rural blocks for over six decades.'}
            </p>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>
              {lang === 'hi'
                ? 'भारत सरकार की महत्वाकांक्षी पीएम श्री (PM SHRI) योजना में चयनित होकर अब यह विद्यालय एनईपी 2020 के अंतर्गत आधुनिक विज्ञान प्रयोगशालाओं, स्मार्ट क्लासरूम एवं व्यावसायिक शिक्षा का आदर्श केंद्र बन चुका है।'
                : 'Selected under the Government of India’s flagship PM SHRI scheme, the school now serves as a model NEP 2020 exemplar campus with modern STEM labs, smart classrooms, and vocational skill training.'}
            </p>
          </div>
        </div>
      </article>

      {/* PM SHRI Achievements */}
      <h2 className="section-title">
        {lang === 'hi' ? 'पीएम श्री योजना के तहत प्रमुख उपलब्धियां' : 'Key Achievements Under PM SHRI'}
      </h2>
      <div className="grid grid-2" style={{ marginTop: '0.75rem' }}>
        {ACHIEVEMENTS.map((item) => (
          <div key={item.en} className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <span style={{ fontSize: '1.75rem' }} aria-hidden="true">{item.icon}</span>
            <strong>{lang === 'hi' ? item.hi : item.en}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
