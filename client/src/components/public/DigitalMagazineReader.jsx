import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { apiRequest, getStoredUser } from '../../utils/api';
import DEFAULT_MAGAZINE_CONTENT from '../../utils/defaultMagazine';
import '../../styles/magazine.css';

function mergeMagazineContent(remote) {
  if (!remote || typeof remote !== 'object') return DEFAULT_MAGAZINE_CONTENT;
  const merged = { ...DEFAULT_MAGAZINE_CONTENT };
  Object.keys(DEFAULT_MAGAZINE_CONTENT).forEach((key) => {
    if (key === 'customPages') {
      merged.customPages = Array.isArray(remote.customPages) ? remote.customPages : [];
    } else if (remote[key] && typeof remote[key] === 'object' && !Array.isArray(remote[key])) {
      merged[key] = { ...DEFAULT_MAGAZINE_CONTENT[key], ...remote[key] };
    }
  });
  return merged;
}

function buildDynamicTocItems(content) {
  const baseItems = Array.isArray(content.toc?.items)
    ? content.toc.items.filter((item) => item.page >= 1 && item.page <= 11)
    : DEFAULT_MAGAZINE_CONTENT.toc.items.filter((item) => item.page >= 1 && item.page <= 11);
  const customPages = Array.isArray(content.customPages) ? content.customPages : [];
  const customItems = customPages.map((pg, idx) => {
    const pageNum = 12 + idx;
    return {
      page: pageNum,
      num: String(pageNum).padStart(2, '0'),
      en: pg.title || pg.sectionEn || `Custom Page ${idx + 1}`,
      hi: pg.subtitleHi || pg.sectionHi || `अतिरिक्त पृष्ठ ${idx + 1}`,
    };
  });
  const backCoverNum = 12 + customPages.length;
  const baseBack = (content.toc?.items || DEFAULT_MAGAZINE_CONTENT.toc.items).find((item) => item.page === 12);
  return [
    ...baseItems,
    ...customItems,
    {
      page: backCoverNum,
      num: String(backCoverNum).padStart(2, '0'),
      en: baseBack?.en || 'Back Cover & Credits',
      hi: baseBack?.hi || 'संपर्क व संपादन मंडल',
    },
  ];
}

function CustomMagazinePageView({ pageNumber, page, meta }) {
  const accent = page.accentColor || '#7b1e2b';
  const layout = page.layout || 'editorial';
  const sectionEn = page.sectionEn || 'Student Corner';
  const sectionHi = page.sectionHi || 'छात्र कोना';

  return (
    <PageChrome num={pageNumber} sectionEn={sectionEn} sectionHi={sectionHi} meta={meta}>
      {page.badge && (
        <span className="mag-tag mag-tag-maroon" style={{ color: accent, background: '#f9ebed' }}>
          {page.badge}
        </span>
      )}
      <div>
        <h2 className="mag-title" style={{ color: accent }}>{page.title || 'Untitled Page'}</h2>
        {page.subtitleHi && <p className="mag-subtitle-hi">{page.subtitleHi}</p>}
      </div>

      {layout === 'poetry' && (
        <>
          <div className="mag-poem-box" style={{ borderColor: accent }}>
            {page.photo && (
              <img
                src={page.photo}
                alt={page.title || 'Poetry'}
                className="mag-photo mag-photo-grid"
                style={{ marginBottom: '0.85rem' }}
                loading="eager"
                decoding="sync"
              />
            )}
            <p style={{ margin: 0, fontSize: '0.96rem', lineHeight: 1.9, fontWeight: 500, color: '#241619', whiteSpace: 'pre-line' }}>
              {page.body}
            </p>
            {page.author && <div className="mag-author-pill">{page.author}</div>}
          </div>
          {page.bodyHi && (
            <div className="mag-card" style={{ background: '#f9ebed', fontSize: '0.75rem', lineHeight: 1.5, marginTop: 'auto' }}>
              <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{page.bodyHi}</p>
            </div>
          )}
        </>
      )}

      {layout === 'photo-feature' && (
        <>
          {page.photo && (
            <img
              src={page.photo}
              alt={page.title || 'Feature photo'}
              className="mag-photo mag-photo-tall"
              loading="eager"
              decoding="sync"
            />
          )}
          <div className="mag-card" style={{ borderTop: `4px solid ${accent}`, fontSize: '0.76rem', lineHeight: 1.58 }}>
            {page.body && <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{page.body}</p>}
            {page.bodyHi && <p style={{ margin: page.body ? '0.5rem 0 0' : 0, color: '#5c494d', whiteSpace: 'pre-line' }}>{page.bodyHi}</p>}
          </div>
          {page.author && (
            <div className="mag-quote-bar" style={{ marginTop: 'auto' }}>
              <strong style={{ color: accent }}>{page.author}</strong>
            </div>
          )}
        </>
      )}

      {layout === 'showcase' && (
        <>
          <div className="mag-grid-2">
            {page.photo && (
              <img
                src={page.photo}
                alt={page.title || 'Showcase'}
                className="mag-photo mag-photo-grid"
                loading="eager"
                decoding="sync"
              />
            )}
            <div className="mag-card" style={{ borderLeft: `4px solid ${accent}`, fontSize: '0.75rem', lineHeight: 1.55 }}>
              {page.body && <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{page.body}</p>}
            </div>
          </div>
          {page.bodyHi && (
            <div className="mag-card" style={{ background: '#f9ebed', fontSize: '0.75rem', lineHeight: 1.55 }}>
              <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{page.bodyHi}</p>
            </div>
          )}
          {page.author && (
            <div className="mag-quote-bar" style={{ marginTop: 'auto' }}>
              <strong style={{ color: accent }}>{page.author}</strong>
            </div>
          )}
        </>
      )}

      {layout === 'editorial' && (
        <>
          {page.photo && (
            <img
              src={page.photo}
              alt={page.title || 'Editorial photo'}
              className="mag-photo mag-photo-hero"
              loading="eager"
              decoding="sync"
            />
          )}
          {page.body && (
            <div className="mag-card" style={{ borderTop: `4px solid ${accent}`, fontSize: '0.76rem', lineHeight: 1.6 }}>
              <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{page.body}</p>
            </div>
          )}
          {page.bodyHi && (
            <div className="mag-card" style={{ background: '#f9ebed', borderLeft: `4px solid ${accent}`, fontSize: '0.75rem', lineHeight: 1.6 }}>
              <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{page.bodyHi}</p>
            </div>
          )}
          {page.author && (
            <div className="mag-quote-bar" style={{ marginTop: 'auto' }}>
              <strong style={{ color: accent }}>{page.author}</strong>
            </div>
          )}
        </>
      )}
    </PageChrome>
  );
}

function PageChrome({ num, sectionEn, sectionHi, meta, children }) {
  return (
    <article className="mag-page" aria-label={`Page ${num} — ${sectionEn}`}>
      <div className="mag-top-stripe" />
      <header className="mag-running-head">
        <strong>{meta.titleHi} • {meta.titleEn} {meta.edition}</strong>
        <span>{sectionHi} | {sectionEn}</span>
      </header>
      <div className="mag-body">{children}</div>
      <footer className="mag-running-foot">
        <span>PM SHRI GGHS Dabra (M.P.) • UDISE+ {meta.udise}</span>
        <span className="mag-pg-badge">{String(num).padStart(2, '0')}</span>
      </footer>
    </article>
  );
}

function MagazinePageView({ pageNumber, content, onJump }) {
  const { meta, cover, toc, principal, heritage, ict, stem, safetySports, toppers, poetry, innovation, scholarships, backCover } = content;
  const customPages = Array.isArray(content.customPages) ? content.customPages : [];
  const totalPages = 12 + customPages.length;
  const dynamicTocItems = buildDynamicTocItems(content);

  if (pageNumber >= 12 && pageNumber < totalPages) {
    const customPage = customPages[pageNumber - 12];
    if (customPage) {
      return <CustomMagazinePageView pageNumber={pageNumber} page={customPage} meta={meta} />;
    }
  }

  if (pageNumber === totalPages) {
    const copyrightText = (backCover.copyright || `© 2026–27 PM SHRI GGHS Dabra (M.P.) • Page ${totalPages} of ${totalPages}`)
      .replace(/Page\s+\d+\s+of\s+\d+/i, `Page ${totalPages} of ${totalPages}`);
    return (
      <article className="mag-page mag-page--dark" aria-label={`Page ${totalPages} — Back Cover`}>
        <div className="mag-cover-inner mag-back-cover-inner">
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fef3c7' }}>{meta.titleHi} • {meta.titleEn}</div>
            <div style={{ fontSize: '0.66rem', letterSpacing: '0.12em', color: '#e8d2d5', fontWeight: 700, marginTop: '0.25rem' }}>
              ANNUAL DIGITAL SCHOOL MAGAZINE | {meta.edition}
            </div>
            <div style={{ width: '90px', height: '2px', background: '#f59e0b', margin: '0.65rem auto' }} />
            <div style={{ fontSize: '0.88rem', fontWeight: 700 }}>{meta.schoolNameHi}</div>
            <div style={{ fontFamily: 'Georgia, serif', fontSize: '0.92rem', color: '#fef3c7', marginTop: '0.15rem' }}>{meta.schoolNameEn}</div>
            <div style={{ fontSize: '0.72rem', color: '#e8d2d5' }}>{meta.locationLine}</div>
          </div>

          <div className="mag-grid-2">
            <div className="mag-back-box" style={{ whiteSpace: 'pre-line' }}>
              <strong style={{ color: '#fef3c7', fontSize: '0.68rem', letterSpacing: '0.08em', display: 'block', marginBottom: '0.3rem' }}>{backCover.officialTitle}</strong>
              {backCover.officialDetails}
            </div>
            <div className="mag-back-box" style={{ whiteSpace: 'pre-line' }}>
              <strong style={{ color: '#fef3c7', fontSize: '0.68rem', letterSpacing: '0.08em', display: 'block', marginBottom: '0.3rem' }}>{backCover.safetyTitle}</strong>
              {backCover.safetyDetails}
            </div>
          </div>

          <div className="mag-back-box" style={{ whiteSpace: 'pre-line' }}>
            <strong style={{ color: '#fef3c7', fontSize: '0.68rem', letterSpacing: '0.08em', display: 'block', marginBottom: '0.3rem' }}>{backCover.editorialTitle}</strong>
            {backCover.editorialDetails}
          </div>

          <div style={{ background: 'rgba(217, 119, 6, 0.22)', borderRadius: '10px', padding: '0.65rem', textAlign: 'center' }}>
            <div style={{ fontWeight: 700, color: '#fef3c7', fontSize: '0.92rem' }}>{backCover.mottoHi}</div>
            <div style={{ fontSize: '0.7rem', color: '#fff', marginTop: '0.15rem' }}>{backCover.mottoEn}</div>
          </div>

          <div style={{ textAlign: 'center', fontSize: '0.66rem', color: '#d6bec2' }}>{copyrightText}</div>
        </div>
      </article>
    );
  }

  switch (pageNumber) {
    case 1:
      return (
        <article className="mag-page mag-page--dark" aria-label="Page 1 — Cover">
          <div className="mag-cover-inner">
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span className="mag-cover-badge">
                  {cover.badge}
                </span>
                <span className="mag-cover-top-right">
                  {cover.topRight}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.8rem', marginTop: '0.65rem', flexWrap: 'wrap' }}>
                <span className="mag-cover-title-hi">{meta.titleHi}</span>
                <span className="mag-cover-title-en">{meta.titleEn}</span>
              </div>
              <div style={{ height: '1.5px', background: 'rgba(245, 158, 11, 0.7)', margin: '0.55rem 0' }} />
              <p className="mag-cover-subtitle">
                {meta.subtitle}
              </p>
            </div>

            <div className="mag-cover-photo-wrap">
              <img src={cover.photo || '/assets/featured/faculty-wall.webp'} alt="PM SHRI GGHS Dabra Campus Cover" loading="eager" decoding="sync" />
            </div>

            <div>
              <p style={{ margin: 0, fontSize: '0.88rem', fontWeight: 700, color: '#fef3c7' }}>{meta.schoolNameHi}</p>
              <p style={{ margin: '0.18rem 0 0', fontFamily: 'Georgia, serif', fontSize: '1.05rem', fontWeight: 700, color: '#ffffff' }}>{meta.schoolNameEn}</p>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.72rem', color: '#e8d2d5' }}>{meta.locationLine}</p>
              <div className="mag-cover-pills">
                {(cover.pills || []).slice(0, 4).map((pill, idx) => (
                  <span key={`${pill}-${idx}`} className="mag-cover-pill">{pill}</span>
                ))}
              </div>
              <p style={{ margin: '0.6rem 0 0', textAlign: 'center', fontSize: '0.74rem', color: 'rgba(255,255,255,0.92)' }}>
                {meta.mottoHi}
              </p>
            </div>
          </div>
        </article>
      );

    case 2:
      return (
        <PageChrome num={2} sectionEn="Contents" sectionHi="विषय-सूची" meta={meta}>
          <div>
            <p className="mag-kicker">{toc.kicker}</p>
            <h2 className="mag-title">{toc.title}</h2>
            <p className="mag-subtitle-hi">{toc.subtitleHi}</p>
          </div>
          <div className="mag-grid-2">
            {dynamicTocItems.map((item) => (
              <button
                key={item.page}
                type="button"
                className="mag-toc-item"
                onClick={() => onJump(item.page)}
              >
                <span className="mag-toc-num">{item.num}</span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: '0.08rem', minWidth: 0 }}>
                  <strong style={{ fontSize: '0.74rem', color: '#241619' }}>{item.en}</strong>
                  <span style={{ fontSize: '0.68rem', color: '#5c494d' }}>{item.hi}</span>
                </span>
              </button>
            ))}
          </div>
          <div className="mag-card" style={{ background: '#f9ebed', borderColor: 'rgba(123,30,43,0.18)', marginTop: 'auto' }}>
            <p className="mag-kicker" style={{ color: '#7b1e2b', marginBottom: '0.45rem' }}>
              SCHOOL AT A GLANCE • विद्यालय एक नज़र में
            </p>
            <div className="mag-grid-2" style={{ fontSize: '0.73rem' }}>
              <div><strong style={{ color: '#7b1e2b' }}>School:</strong> PM SHRI GGHS, Dabra</div>
              <div><strong style={{ color: '#7b1e2b' }}>UDISE+ / Code:</strong> {meta.udise} / {meta.sansthaCode}</div>
              <div><strong style={{ color: '#7b1e2b' }}>Established:</strong> {meta.established}</div>
              <div><strong style={{ color: '#7b1e2b' }}>Principal:</strong> {principal.nameLine}</div>
              <div><strong style={{ color: '#7b1e2b' }}>District:</strong> Gwalior, M.P. — 475110</div>
              <div><strong style={{ color: '#7b1e2b' }}>Helplines:</strong> 1098 / 1090</div>
            </div>
          </div>
        </PageChrome>
      );

    case 3:
      return (
        <PageChrome num={3} sectionEn="Principal's Desk" sectionHi="प्राचार्य की कलम से" meta={meta}>
          <div>
            <p className="mag-kicker">{principal.kicker}</p>
            <h2 className="mag-title">{principal.title}</h2>
            <p className="mag-subtitle-hi">{principal.subtitleHi}</p>
          </div>
          <img
            src={principal.heroPhoto || '/assets/featured/principal-desk.webp'}
            alt={principal.nameLine}
            className="mag-photo mag-photo-hero"
            loading="eager"
            decoding="sync"
          />
          <div className="mag-card" style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', padding: '0.5rem 0.7rem' }}>
            <img
              src={principal.avatarPhoto || '/assets/featured/principal-avatar.webp'}
              alt={principal.nameLine}
              style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
              loading="eager"
              decoding="sync"
            />
            <div>
              <strong style={{ display: 'block', fontSize: '0.84rem', color: '#7b1e2b' }}>{principal.nameLine}</strong>
              <span style={{ fontSize: '0.72rem', color: '#5c494d' }}>{principal.roleLine}</span>
            </div>
          </div>
          <div className="mag-grid-2" style={{ fontSize: '0.72rem', lineHeight: 1.48 }}>
            <div>
              <strong style={{ color: '#d97706', fontSize: '0.68rem', letterSpacing: '0.06em' }}>ENGLISH MESSAGE</strong>
              <p style={{ margin: '0.3rem 0 0', whiteSpace: 'pre-line' }}>{principal.messageEn}</p>
            </div>
            <div>
              <strong style={{ color: '#d97706', fontSize: '0.68rem' }}>हिंदी संदेश</strong>
              <p style={{ margin: '0.3rem 0 0', whiteSpace: 'pre-line' }}>{principal.messageHi}</p>
            </div>
          </div>
          <div className="mag-quote-bar" style={{ marginTop: 'auto' }}>
            <em style={{ fontFamily: 'Georgia, serif' }}>{principal.quote}</em>
            <strong>{principal.signature}</strong>
          </div>
        </PageChrome>
      );

    case 4:
      return (
        <PageChrome num={4} sectionEn="Heritage" sectionHi="इतिहास व आंकड़े" meta={meta}>
          <div>
            <p className="mag-kicker">{heritage.kicker}</p>
            <h2 className="mag-title">{heritage.title}</h2>
            <p className="mag-subtitle-hi">{heritage.subtitleHi}</p>
          </div>
          <img
            src={heritage.photo || '/assets/featured/faculty-wall.webp'}
            alt="School Heritage"
            className="mag-photo mag-photo-hero"
            loading="eager"
            decoding="sync"
          />
          <div className="mag-card" style={{ fontSize: '0.74rem', lineHeight: 1.5 }}>
            <p style={{ margin: '0 0 0.35rem', whiteSpace: 'pre-line' }}>{heritage.bodyEn}</p>
            <p style={{ margin: 0, color: '#5c494d', whiteSpace: 'pre-line' }}>{heritage.bodyHi}</p>
          </div>
          <div className="mag-grid-2">
            {(heritage.stats || []).map((st, i) => (
              <div key={`${st.labelEn}-${i}`} className="mag-card" style={{ borderLeft: `4px solid ${st.color || '#7b1e2b'}` }}>
                <div className="mag-stat-val" style={{ color: st.color || '#7b1e2b' }}>{st.value}</div>
                <strong style={{ fontSize: '0.74rem', display: 'block', marginTop: '0.2rem' }}>{st.labelEn}</strong>
                <span style={{ fontSize: '0.68rem', color: '#5c494d' }}>{st.labelHi}</span>
              </div>
            ))}
          </div>
          <div className="mag-card" style={{ background: '#f9ebed', fontSize: '0.72rem', marginTop: 'auto' }}>
            <strong style={{ color: '#7b1e2b' }}>PM SHRI Achievements:</strong> {heritage.achievementsLine}
          </div>
        </PageChrome>
      );

    case 5:
      return (
        <PageChrome num={5} sectionEn="Digital & ICT" sectionHi="डिजिटल व आईसीटी" meta={meta}>
          <span className="mag-tag mag-tag-blue">{ict.tag}</span>
          <div>
            <h2 className="mag-title">{ict.title}</h2>
            <p className="mag-subtitle-hi">{ict.subtitleHi}</p>
          </div>
          <img src={ict.photo || '/assets/featured/pillar-ict.webp'} alt={ict.title} className="mag-photo mag-photo-tall" loading="eager" decoding="sync" />
          <div className="mag-card" style={{ fontSize: '0.75rem', lineHeight: 1.5 }}>
            <p style={{ margin: '0 0 0.35rem', whiteSpace: 'pre-line' }}>{ict.bodyEn}</p>
            <p style={{ margin: 0, color: '#5c494d', whiteSpace: 'pre-line' }}>{ict.bodyHi}</p>
          </div>
          <div className="mag-grid-2">
            {(ict.cards || []).map((card, i) => (
              <div key={`${card.title}-${i}`} className="mag-card" style={{ borderTop: `3px solid ${card.color || '#7b1e2b'}` }}>
                <strong style={{ color: card.color || '#7b1e2b', fontSize: '0.78rem', display: 'block' }}>{card.title}</strong>
                <span style={{ fontSize: '0.7rem', color: '#5c494d' }}>{card.desc}</span>
              </div>
            ))}
          </div>
        </PageChrome>
      );

    case 6:
      return (
        <PageChrome num={6} sectionEn="STEM & Science" sectionHi="विज्ञान व प्रयोगशाला" meta={meta}>
          <span className="mag-tag mag-tag-gold">{stem.tag}</span>
          <div>
            <h2 className="mag-title">{stem.title}</h2>
            <p className="mag-subtitle-hi">{stem.subtitleHi}</p>
          </div>
          <img src={stem.photo || '/assets/featured/pillar-stem.webp'} alt={stem.title} className="mag-photo mag-photo-tall" loading="eager" decoding="sync" />
          {(stem.labs || []).map((lab, i) => (
            <div key={`${lab.titleEn}-${i}`} className="mag-card" style={{ borderLeft: `4px solid ${lab.color || '#7b1e2b'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.25rem' }}>
                <strong style={{ fontFamily: 'Georgia, serif', color: lab.color || '#7b1e2b', fontSize: '0.88rem' }}>{lab.titleEn}</strong>
                <span style={{ fontSize: '0.72rem', color: '#5c494d', fontWeight: 600 }}>{lab.titleHi}</span>
              </div>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.73rem', lineHeight: 1.45 }}>{lab.desc}</p>
            </div>
          ))}
        </PageChrome>
      );

    case 7:
      return (
        <PageChrome num={7} sectionEn="Safety & Sports" sectionHi="सुरक्षा व खेल" meta={meta}>
          <span className="mag-tag mag-tag-green">{safetySports.tag}</span>
          <div>
            <h2 className="mag-title">{safetySports.title}</h2>
            <p className="mag-subtitle-hi">{safetySports.subtitleHi}</p>
          </div>
          <div className="mag-grid-2">
            <img src={safetySports.safetyPhoto || '/assets/featured/pillar-safety.webp'} alt={safetySports.safetyTitle} className="mag-photo mag-photo-grid" loading="eager" decoding="sync" />
            <div className="mag-card" style={{ borderTop: '3px solid #7b1e2b' }}>
              <strong style={{ fontFamily: 'Georgia, serif', color: '#7b1e2b', fontSize: '0.84rem' }}>{safetySports.safetyTitle}</strong>
              <p style={{ margin: '0.25rem 0 0.4rem', fontSize: '0.7rem', lineHeight: 1.42 }}>{safetySports.safetyDesc}</p>
              <span className="mag-tag mag-tag-maroon">{safetySports.safetyBadge}</span>
            </div>
            <div className="mag-card" style={{ borderTop: '3px solid #15803d' }}>
              <strong style={{ fontFamily: 'Georgia, serif', color: '#15803d', fontSize: '0.84rem' }}>{safetySports.sportsTitle}</strong>
              <p style={{ margin: '0.25rem 0 0.4rem', fontSize: '0.7rem', lineHeight: 1.42 }}>{safetySports.sportsDesc}</p>
              <span className="mag-tag mag-tag-green">{safetySports.sportsBadge}</span>
            </div>
            <img src={safetySports.sportsPhoto || '/assets/featured/pillar-sports.webp'} alt={safetySports.sportsTitle} className="mag-photo mag-photo-grid" loading="eager" decoding="sync" />
          </div>
          <div className="mag-card" style={{ background: '#4e111a', color: '#fff', border: 'none', marginTop: 'auto' }}>
            <p className="mag-kicker" style={{ color: '#fef3c7', marginBottom: '0.4rem' }}>{safetySports.vocationalTitle}</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', fontSize: '0.68rem' }}>
              {(safetySports.trades || []).map((tr, i) => (
                <div key={`${tr.title}-${i}`}>
                  <strong>{tr.title}</strong><br />
                  <span style={{ color: '#e8d2d5' }}>{tr.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </PageChrome>
      );

    case 8:
      return (
        <PageChrome num={8} sectionEn="Merit Wall" sectionHi="मेधावी छात्राएं" meta={meta}>
          <div>
            <p className="mag-kicker">{toppers.kicker}</p>
            <h2 className="mag-title">{toppers.title}</h2>
            <p className="mag-subtitle-hi">{toppers.subtitleHi}</p>
          </div>
          <div className="mag-card" style={{ background: '#7b1e2b', color: '#fff', display: 'flex', alignItems: 'center', gap: '1rem', border: 'none' }}>
            <span style={{ fontFamily: 'Georgia, serif', fontSize: '2.1rem', fontWeight: 800, color: '#fef3c7' }}>{toppers.bannerPct}</span>
            <div>
              <strong style={{ display: 'block', fontSize: '0.84rem' }}>{toppers.bannerTitle}</strong>
              <span style={{ fontSize: '0.72rem', color: '#fef3c7' }}>{toppers.bannerSubHi}</span>
            </div>
          </div>
          <div className="mag-grid-2">
            {(toppers.items || []).map((tp, i) => (
              <div key={`${tp.name}-${i}`} className="mag-card" style={{ textAlign: 'center', borderTop: `4px solid ${tp.color || '#7b1e2b'}` }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#f9ebed', color: tp.color || '#7b1e2b', fontWeight: 800, fontFamily: 'Georgia, serif', display: 'grid', placeItems: 'center', margin: '0 auto 0.35rem' }}>
                  {tp.rank}
                </div>
                <strong style={{ fontFamily: 'Georgia, serif', fontSize: '0.84rem', display: 'block' }}>{tp.name}</strong>
                <span style={{ fontSize: '0.68rem', color: '#5c494d', display: 'block', margin: '0.12rem 0 0.4rem' }}>{tp.classLabel}</span>
                <span className="mag-pct-pill" style={{ color: tp.color || '#7b1e2b' }}>
                  {tp.pct}
                </span>
              </div>
            ))}
          </div>
          <div className="mag-card" style={{ background: '#f3ece2', fontSize: '0.74rem', fontStyle: 'italic', marginTop: 'auto' }}>
            <strong style={{ fontStyle: 'normal', color: '#7b1e2b', display: 'block', marginBottom: '0.2rem' }}>{toppers.congratsTitle}</strong>
            {toppers.congratsQuote}
          </div>
        </PageChrome>
      );

    case 9:
      return (
        <PageChrome num={9} sectionEn="E-Patrika Poetry" sectionHi="कविता व सृजन" meta={meta}>
          <span className="mag-tag mag-tag-maroon">{poetry.tag}</span>
          <div>
            <h2 className="mag-title">{poetry.title}</h2>
            <p className="mag-subtitle-hi">{poetry.subtitleHi}</p>
          </div>
          <div className="mag-poem-box">
            <span className="mag-tag mag-tag-gold" style={{ marginBottom: '0.5rem' }}>{poetry.poemBadge}</span>
            <h3 style={{ margin: '0.25rem 0', fontSize: '1.35rem', color: '#7b1e2b' }}>{poetry.poemTitleHi}</h3>
            <p style={{ margin: '0 0 0.75rem', fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: '0.9rem', color: '#5c494d' }}>{poetry.poemTitleEn}</p>
            <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.9, fontWeight: 500, color: '#241619', whiteSpace: 'pre-line' }}>
              {poetry.poemBody}
            </p>
            <div className="mag-author-pill">
              {poetry.author}
            </div>
          </div>
          <div className="mag-card" style={{ background: '#f9ebed', fontSize: '0.75rem', lineHeight: 1.5, marginTop: 'auto' }}>
            <strong style={{ color: '#7b1e2b', display: 'block', marginBottom: '0.2rem', fontSize: '0.68rem', letterSpacing: '0.06em' }}>
              {poetry.translationLabel}
            </strong>
            <em>{poetry.translation}</em>
          </div>
        </PageChrome>
      );

    case 10:
      return (
        <PageChrome num={10} sectionEn="E-Patrika" sectionHi="नवाचार व निबंध" meta={meta}>
          <span className="mag-tag mag-tag-blue">{innovation.tag}</span>
          <div>
            <h2 className="mag-title">{innovation.title}</h2>
            <p className="mag-subtitle-hi">{innovation.subtitleHi}</p>
          </div>
          <div className="mag-card" style={{ borderTop: '4px solid #15803d' }}>
            <span className="mag-tag mag-tag-green" style={{ marginBottom: '0.4rem' }}>{innovation.scienceBadge}</span>
            <h3 style={{ margin: '0.1rem 0', fontFamily: 'Georgia, serif', fontSize: '1rem', color: '#7b1e2b' }}>{innovation.scienceTitleEn}</h3>
            <p style={{ margin: '0.15rem 0 0.45rem', fontSize: '0.76rem', color: '#b45309', fontWeight: 600 }}>{innovation.scienceTitleHi}</p>
            <p style={{ margin: 0, fontSize: '0.75rem', lineHeight: 1.5, whiteSpace: 'pre-line' }}>{innovation.scienceBody}</p>
            <p style={{ margin: '0.5rem 0 0', fontSize: '0.72rem', fontWeight: 700, color: '#15803d' }}>{innovation.scienceAuthor}</p>
          </div>
          <div className="mag-card" style={{ borderTop: '4px solid #1e6091' }}>
            <span className="mag-tag mag-tag-blue" style={{ marginBottom: '0.4rem' }}>{innovation.essayBadge}</span>
            <h3 style={{ margin: '0.1rem 0', fontFamily: 'Georgia, serif', fontSize: '1rem', color: '#7b1e2b' }}>{innovation.essayTitleEn}</h3>
            <p style={{ margin: '0.15rem 0 0.45rem', fontSize: '0.78rem', color: '#b45309', fontWeight: 600 }}>{innovation.essayTitleHi}</p>
            <p style={{ margin: 0, fontSize: '0.8rem', lineHeight: 1.65, whiteSpace: 'pre-line' }}>{innovation.essayBody}</p>
            <p style={{ margin: '0.5rem 0 0', fontSize: '0.72rem', fontWeight: 700, color: '#1e6091' }}>{innovation.essayAuthor}</p>
          </div>
        </PageChrome>
      );

    case 11:
      return (
        <PageChrome num={11} sectionEn="Scholarships" sectionHi="छात्रवृत्ति योजनाएं" meta={meta}>
          <span className="mag-tag mag-tag-gold">{scholarships.tag}</span>
          <div>
            <h2 className="mag-title">{scholarships.title}</h2>
            <p className="mag-subtitle-hi">{scholarships.subtitleHi}</p>
          </div>
          {(scholarships.items || []).map((sc, i) => (
            <div key={`${sc.name}-${i}`} className="mag-card" style={{ borderLeft: `4px solid ${sc.color || '#7b1e2b'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                <strong style={{ fontFamily: 'Georgia, serif', fontSize: '0.84rem', color: sc.color || '#7b1e2b' }}>{sc.name}</strong>
                <span style={{ fontSize: '0.66rem', fontWeight: 700, background: '#f3ece2', padding: '0.14rem 0.5rem', borderRadius: '999px', color: sc.color || '#7b1e2b' }}>{sc.classLabel}</span>
              </div>
              <p style={{ margin: '0.25rem 0 0.2rem', fontSize: '0.73rem' }}>{sc.desc}</p>
              <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#5c494d' }}>Portal: {sc.portal}</span>
            </div>
          ))}
        </PageChrome>
      );

    case 12:
    default:
      return (
        <article className="mag-page mag-page--dark" aria-label="Page 12 — Back Cover">
          <div className="mag-cover-inner mag-back-cover-inner">
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fef3c7' }}>{meta.titleHi} • {meta.titleEn}</div>
              <div style={{ fontSize: '0.66rem', letterSpacing: '0.12em', color: '#e8d2d5', fontWeight: 700, marginTop: '0.25rem' }}>
                ANNUAL DIGITAL SCHOOL MAGAZINE | {meta.edition}
              </div>
              <div style={{ width: '90px', height: '2px', background: '#f59e0b', margin: '0.65rem auto' }} />
              <div style={{ fontSize: '0.88rem', fontWeight: 700 }}>{meta.schoolNameHi}</div>
              <div style={{ fontFamily: 'Georgia, serif', fontSize: '0.92rem', color: '#fef3c7', marginTop: '0.15rem' }}>{meta.schoolNameEn}</div>
              <div style={{ fontSize: '0.72rem', color: '#e8d2d5' }}>{meta.locationLine}</div>
            </div>

            <div className="mag-grid-2">
              <div className="mag-back-box" style={{ whiteSpace: 'pre-line' }}>
                <strong style={{ color: '#fef3c7', fontSize: '0.68rem', letterSpacing: '0.08em', display: 'block', marginBottom: '0.3rem' }}>{backCover.officialTitle}</strong>
                {backCover.officialDetails}
              </div>
              <div className="mag-back-box" style={{ whiteSpace: 'pre-line' }}>
                <strong style={{ color: '#fef3c7', fontSize: '0.68rem', letterSpacing: '0.08em', display: 'block', marginBottom: '0.3rem' }}>{backCover.safetyTitle}</strong>
                {backCover.safetyDetails}
              </div>
            </div>

            <div className="mag-back-box" style={{ whiteSpace: 'pre-line' }}>
              <strong style={{ color: '#fef3c7', fontSize: '0.68rem', letterSpacing: '0.08em', display: 'block', marginBottom: '0.3rem' }}>{backCover.editorialTitle}</strong>
              {backCover.editorialDetails}
            </div>

            <div style={{ background: 'rgba(217, 119, 6, 0.22)', borderRadius: '10px', padding: '0.65rem', textAlign: 'center' }}>
              <div style={{ fontWeight: 700, color: '#fef3c7', fontSize: '0.92rem' }}>{backCover.mottoHi}</div>
              <div style={{ fontSize: '0.7rem', color: '#fff', marginTop: '0.15rem' }}>{backCover.mottoEn}</div>
            </div>

            <div style={{ textAlign: 'center', fontSize: '0.66rem', color: '#d6bec2' }}>{backCover.copyright}</div>
          </div>
        </article>
      );
  }
}

export default function DigitalMagazineReader({ asPageHeading = true }) {
  const { lang } = useLanguage();
  const HeadingTag = asPageHeading ? 'h1' : 'h2';
  const [content, setContent] = useState(DEFAULT_MAGAZINE_CONTENT);
  const [currentPage, setCurrentPage] = useState(1);
  const [spreadMode, setSpreadMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pdfProgress, setPdfProgress] = useState(null);
  const printDeckRef = useRef(null);
  const customPages = Array.isArray(content.customPages) ? content.customPages : [];
  const totalPages = 12 + customPages.length;
  const allPages = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  const currentUser = getStoredUser();
  const canEdit = Boolean(
    currentUser &&
      (currentUser.role === 'SUPER_ADMIN' ||
        currentUser.role === 'ADMIN' ||
        currentUser.is_magazine_editor)
  );

  useEffect(() => {
    document.body.classList.add('has-magazine-reader');
    return () => {
      document.body.classList.remove('has-magazine-reader');
    };
  }, []);

  const handleDownloadPdf = useCallback(async () => {
    const deck = printDeckRef.current;
    if (!deck || pdfProgress !== null) return;

    setPdfProgress(`0 / ${totalPages}`);
    deck.classList.add('is-capturing-pdf');

    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ]);

      // Wait for fonts and all images inside the off-screen A4 deck
      if (document.fonts?.ready) {
        await Promise.race([document.fonts.ready, new Promise((r) => window.setTimeout(r, 2000))]);
      }

      const imgs = Array.from(deck.querySelectorAll('img'));
      await Promise.race([
        Promise.all(
          imgs.map((img) => {
            if (img.complete && img.naturalWidth > 0) return Promise.resolve();
            return new Promise((resolve) => {
              const done = () => resolve();
              img.addEventListener('load', done, { once: true });
              img.addEventListener('error', done, { once: true });
            });
          })
        ),
        new Promise((r) => window.setTimeout(r, 5000)),
      ]);

      // Give layout a moment to paint the off-screen A4 pages
      await new Promise((r) => window.requestAnimationFrame(() => window.requestAnimationFrame(r)));

      const pages = Array.from(deck.querySelectorAll('.mag-page'));
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
      const pdfWidth = 210;
      const pdfHeight = 297;

      for (let i = 0; i < pages.length; i += 1) {
        const pageEl = pages[i];
        setPdfProgress(`${i + 1} / ${pages.length}`);
        const isDark = pageEl.classList.contains('mag-page--dark');
        const canvas = await html2canvas(pageEl, {
          scale: 2,
          useCORS: true,
          allowTaint: false,
          backgroundColor: isDark ? '#4e111a' : '#faf6f0',
          logging: false,
          width: 794,
          height: 1123,
          windowWidth: 794,
        });
        const imgData = canvas.toDataURL('image/jpeg', 0.9);
        if (i > 0) pdf.addPage('a4', 'portrait');
        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
      }

      const rawTitle = (content?.meta?.titleEn || 'UDAAN').replace(/[^a-z0-9]+/gi, '-');
      const rawEdition = (content?.meta?.edition || '2026-27').replace(/[^a-z0-9]+/gi, '-');
      pdf.save(`${rawTitle}-E-Patrika-${rawEdition}.pdf`);
    } catch (err) {
      // Fallback to browser print dialog if PDF capture fails unexpectedly
      // eslint-disable-next-line no-console
      console.error('Failed to generate E-Patrika PDF:', err);
      window.alert(
        lang === 'hi'
          ? 'PDF बनाने में समस्या आई। कृपया Print बटन से "Save as PDF" चुनें।'
          : 'Could not generate PDF automatically. Please use Print → "Save as PDF".'
      );
    } finally {
      deck.classList.remove('is-capturing-pdf');
      setPdfProgress(null);
    }
  }, [content, lang, pdfProgress, totalPages]);

  useEffect(() => {
    let cancelled = false;
    apiRequest('/api/public/magazine')
      .then((res) => {
        if (!cancelled && res?.content) {
          setContent(mergeMagazineContent(res.content));
        }
      })
      .catch(() => {
        // Fallback smoothly to built-in default magazine content
      });
    return () => { cancelled = true; };
  }, []);

  const goPrev = useCallback(() => {
    setCurrentPage((p) => Math.max(1, p - (spreadMode && p > 2 ? 2 : 1)));
  }, [spreadMode]);

  const goNext = useCallback(() => {
    setCurrentPage((p) => {
      if (spreadMode) {
        if (p === 1) return 2;
        return Math.min(totalPages, p + 2);
      }
      return Math.min(totalPages, p + 1);
    });
  }, [spreadMode, totalPages]);

  const jumpToPage = useCallback((num) => {
    const clamped = Math.max(1, Math.min(totalPages, num));
    if (spreadMode && clamped > 1 && clamped % 2 === 1 && clamped < totalPages) {
      setCurrentPage(clamped - 1);
    } else {
      setCurrentPage(clamped);
    }
  }, [spreadMode, totalPages]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'Escape' && isFullscreen) setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goPrev, goNext, isFullscreen]);

  const visiblePages = spreadMode && currentPage > 1 && currentPage < totalPages
    ? [currentPage, currentPage + 1]
    : [currentPage];

  const tocItems = buildDynamicTocItems(content);

  return (
    <section className="container mag-section" aria-label={lang === 'hi' ? 'डिजिटल विद्यालय पत्रिका रीडर' : 'Digital School Magazine Reader'}>
      <div className="mag-header-bar">
        <div>
          <span className="mag-eyebrow">
            📖 {lang === 'hi' ? `वार्षिक ई-पत्रिका • ${content.meta.edition}` : `Annual E-Patrika • ${content.meta.edition}`}
          </span>
          <HeadingTag className="section-title" style={{ marginBottom: '0.2rem' }}>
            {lang === 'hi' ? `${content.meta.titleHi} — डिजिटल विद्यालय पत्रिका` : `${content.meta.titleEn} — Digital School Magazine`}
          </HeadingTag>
          <p className="section-subtitle" style={{ marginBottom: 0 }}>
            {lang === 'hi'
              ? `${totalPages} पृष्ठों की द्विभाषी पत्रिका सीधे वेबसाइट पर पढ़ें — तीर कुंजियों (← / →) से पृष्ठ पलटें।`
              : `Read all ${totalPages} bilingual pages right inside the website — use arrow keys (← / →) to flip pages.`}
          </p>
        </div>

        <div className="mag-header-actions">
          {canEdit && (
            <Link to="/dashboard?tab=magazine" className="mag-btn" style={{ borderColor: 'var(--primary)', color: 'var(--primary)' }}>
              ✏️ {lang === 'hi' ? 'पत्रिका संपादित करें' : 'Edit Magazine'}
            </Link>
          )}
          <button type="button" className="mag-btn mag-btn-primary" onClick={handleDownloadPdf} disabled={pdfProgress !== null}>
            📥 {pdfProgress !== null
              ? (lang === 'hi' ? `PDF बन रहा है (${pdfProgress})` : `Saving PDF (${pdfProgress})`)
              : (lang === 'hi' ? 'PDF डाउनलोड करें' : 'Download PDF')}
          </button>
        </div>
      </div>

      <div className={`mag-shell ${isFullscreen ? 'is-fullscreen' : ''}`}>
        <div className="mag-toolbar">
          <div className="mag-toolbar-group">
            <button type="button" className="mag-btn" onClick={goPrev} disabled={currentPage === 1}>
              ← {lang === 'hi' ? 'पिछला' : 'Prev'}
            </button>
            <span className="mag-page-counter">
              {visiblePages.length === 2
                ? `${String(visiblePages[0]).padStart(2, '0')}–${String(visiblePages[1]).padStart(2, '0')} / ${totalPages}`
                : `${String(currentPage).padStart(2, '0')} / ${totalPages}`}
            </span>
            <button type="button" className="mag-btn" onClick={goNext} disabled={visiblePages[visiblePages.length - 1] >= totalPages}>
              {lang === 'hi' ? 'अगला' : 'Next'} →
            </button>
          </div>

          <div className="mag-toolbar-group">
            <button
              type="button"
              className={`mag-btn ${spreadMode ? 'mag-btn-primary' : ''}`}
              onClick={() => setSpreadMode((s) => !s)}
            >
              {spreadMode
                ? (lang === 'hi' ? '📖 दो-पृष्ठ व्यू' : '📖 2-Page Spread')
                : (lang === 'hi' ? '📄 एकल पृष्ठ' : '📄 Single Page')}
            </button>
            <button type="button" className="mag-btn" onClick={() => setIsFullscreen((f) => !f)}>
              {isFullscreen
                ? (lang === 'hi' ? '✕ बंद करें' : '✕ Exit Fullscreen')
                : (lang === 'hi' ? '⛶ फुलस्क्रीन' : '⛶ Fullscreen')}
            </button>
          </div>
        </div>

        <div className={`mag-stage ${visiblePages.length === 2 ? 'is-spread' : 'is-single'}`}>
          {visiblePages.map((pgNum) => (
            <MagazinePageView key={pgNum} pageNumber={pgNum} content={content} onJump={jumpToPage} />
          ))}
        </div>

        <nav className="mag-thumbs" aria-label={lang === 'hi' ? 'पृष्ठ सूची' : 'Magazine pages'}>
          {tocItems.map((item) => (
            <button
              key={item.page}
              type="button"
              className={`mag-thumb ${visiblePages.includes(item.page) ? 'active' : ''}`}
              onClick={() => jumpToPage(item.page)}
            >
              <strong>{item.num}</strong>
              <span>{lang === 'hi' ? (item.hi || '').split(' ')[0] : (item.en || '').split(' ')[0]}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Dedicated print-only deck containing all E-Patrika pages with images */}
      <div className="mag-print-deck" ref={printDeckRef} aria-hidden="true">
        {allPages.map((pgNum) => (
          <MagazinePageView key={`print-${pgNum}`} pageNumber={pgNum} content={content} onJump={() => {}} />
        ))}
      </div>
    </section>
  );
}
