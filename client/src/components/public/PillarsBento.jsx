import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import Tilt3D from '../common/Tilt3D';

const PILLARS = [
  {
    id: 'ict',
    icon: '💻',
    image: '/assets/featured/pillar-ict.webp',
    title_en: 'Digital & Computer Lab',
    title_hi: 'डिजिटल एवं कंप्यूटर लैब',
    summary_en: 'Smart interactive boards, high-speed ICT lab & coding modules.',
    summary_hi: 'स्मार्ट इंटरैक्टिव बोर्ड, आईसीटी कंप्यूटर लैब एवं कोडिंग प्रशिक्षण।',
    details_en:
      'Equipped with 24+ computing units, interactive flat panels, MP Vimarsh e-content, and hands-on Python & office productivity workshops for Classes 9th to 12th.',
    details_hi:
      'कक्षा 9वीं से 12वीं की छात्राओं के लिए 24+ कंप्यूटर इकाइयां, इंटरैक्टिव पैनल, एमपी विमर्श ई-सामग्री तथा पायथन व डिजिटल साक्षरता अभ्यास।',
  },
  {
    id: 'stem',
    icon: '🔬',
    image: '/assets/featured/pillar-stem.webp',
    title_en: 'STEM & Science Labs',
    title_hi: 'एसटीईएम एवं विज्ञान प्रयोगशालाएं',
    summary_en: 'Physics, Chemistry, Biology & Atal Tinkering practical labs.',
    summary_hi: 'भौतिकी, रसायन, जीवविज्ञान एवं विज्ञान नवाचार प्रयोगशालाएं।',
    details_en:
      'Dedicated apparatus for MP Board practicals, solar energy models, science exhibition mentoring, and conceptual Olympiad preparation.',
    details_hi:
      'एमपी बोर्ड प्रायोगिक परीक्षाओं, सौर ऊर्जा मॉडल, विज्ञान प्रदर्शनी मार्गदर्शन तथा ओलंपियाड तैयारी हेतु सुसज्जित प्रयोगशालाएं।',
  },
  {
    id: 'safety',
    icon: '🛡️',
    image: '/assets/featured/pillar-safety.webp',
    title_en: "Girls' Safety & Health",
    title_hi: 'बालिका सुरक्षा एवं स्वास्थ्य',
    summary_en: 'Surakshit Bachpan Abhiyan, POCSO awareness, Helpline 1098 & CCTV.',
    summary_hi: 'सुरक्षित बचपन अभियान, पॉक्सो जागरूकता, हेल्पलाइन 1098 एवं सीसीटीवी।',
    details_en:
      'Campus-wide CCTV monitoring, Surakshit Bachpan & POCSO Act awareness workshops, Rani Lakshmibai self-defense sessions, sanitary pad vending machine & incinerator, and Girls Safety Committee.',
    details_hi:
      'संपूर्ण परिसर में सीसीटीवी कैमरे, सुरक्षित बचपन एवं पॉक्सो जागरूकता कार्यशाला, रानी लक्ष्मीबाई आत्मरक्षा प्रशिक्षण, सेनेटरी पैड वेंडिंग मशीन व बालिका सुरक्षा समिति।',
  },
  {
    id: 'sports',
    icon: '🏅',
    image: '/assets/featured/pillar-sports.webp',
    title_en: 'Sports, NCC & Scout/Red Cross',
    title_hi: 'खेलकूद, एनसीसी एवं रेड क्रॉस',
    summary_en: 'Athletics, Kho-Kho, Kabaddi, Red Cross & NCC/NSS leadership.',
    summary_hi: 'एथलेटिक्स, खो-खो, कबड्डी, रेड क्रॉस एवं एनसीसी/एनएसएस नेतृत्व।',
    details_en:
      'District & division-level sports coaching, Red Cross & Scout/Guide honors, Ek Ped Maa Ke Naam eco-club drives, and morning Yoga.',
    details_hi:
      'जिला व संभाग स्तरीय खेल प्रशिक्षण, रेड क्रॉस व स्काउट-गाइड सम्मान, एक पेड़ माँ के नाम हरित अभियान तथा प्रातःकालीन योग।',
  },
];

export default function PillarsBento({ asPageHeading = false }) {
  const { t, pick } = useLanguage();
  const [openId, setOpenId] = useState('ict');
  const HeadingTag = asPageHeading ? 'h1' : 'h2';

  return (
    <section className="container section">
      <HeadingTag className="section-title">{t('pillarsTitle')}</HeadingTag>
      <p className="section-subtitle">{t('pillarsSub')}</p>

      <div className="bento-grid">
        {PILLARS.map((pillar) => {
          const isOpen = openId === pillar.id;
          return (
            <Tilt3D
              key={pillar.id}
              className={`card bento-card ${isOpen ? 'is-open' : ''}`}
              maxTilt={5}
              scale={1.015}
              role="button"
              tabIndex={0}
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : pillar.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setOpenId(isOpen ? null : pillar.id);
                }
              }}
            >
              <div className="bento-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span className="bento-icon-wrap" aria-hidden="true">
                    {pillar.icon}
                  </span>
                  <div>
                    <strong style={{ color: 'var(--primary)', fontSize: '1.05rem', fontFamily: 'var(--font-display)' }}>
                      {pick(pillar, 'title')}
                    </strong>
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                      {pick(pillar, 'summary')}
                    </div>
                  </div>
                </div>
                <span className="bento-toggle" aria-hidden="true">
                  {isOpen ? '−' : '+'}
                </span>
              </div>

              {isOpen && (
                <div className="bento-details">
                  {pillar.image && (
                    <img
                      src={pillar.image}
                      alt={pick(pillar, 'title')}
                      loading="lazy"
                      style={{
                        width: '100%',
                        maxHeight: '170px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        marginBottom: '0.65rem',
                      }}
                    />
                  )}
                  {pick(pillar, 'details')}
                </div>
              )}
            </Tilt3D>
          );
        })}
      </div>
    </section>
  );
}
