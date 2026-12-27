import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { downloadNoticeWhatsAppCard } from '../../utils/whatsappCard';
import { NOTICE_LABELS, getLabel } from '../../utils/labels';

const CATEGORIES = [
  { key: 'ALL', labelKey: 'tabAll' },
  { key: 'EXAM', labelKey: 'tabExam' },
  { key: 'SCHOLARSHIP', labelKey: 'tabScholarship' },
  { key: 'HOLIDAY', labelKey: 'tabHoliday' },
];

export default function PrincipalAndNotices({ notices = [], asPageHeading = false }) {
  const { lang, t, pick } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState('ALL');
  const [sharedNoticeId, setSharedNoticeId] = useState(null);
  const NoticeHeadingTag = asPageHeading ? 'h1' : 'h2';

  const handleShareCard = async (notice) => {
    const result = await downloadNoticeWhatsAppCard(notice, lang);
    if (result === 'downloaded' || result === 'shared') {
      setSharedNoticeId(notice.id);
      setTimeout(() => setSharedNoticeId(null), 3500);
    }
  };

  const filteredNotices =
    activeTab === 'ALL'
      ? notices
      : notices.filter((n) => n.category === activeTab);

  return (
    <section id="notice-board" className="container section">
      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        {/* Left: Principal's Desk */}
        <article className="card principal-card reveal stagger-1">
          <h2 className="section-title" style={{ marginBottom: 0 }}>
            {t('principalDeskTitle')}
          </h2>

          <div className="principal-header">
            <div className="principal-avatar" style={{ overflow: 'hidden' }}>
              <img
                src="/assets/featured/principal-avatar.webp"
                alt={t('principalName')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <div>
              <strong style={{ fontSize: '1.05rem', color: 'var(--text)' }}>
                {t('principalName')}
              </strong>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                {t('principalRole')}
              </div>
            </div>
          </div>

          <img
            src="/assets/featured/principal-desk.webp"
            alt={lang === 'hi' ? 'प्राचार्य डॉ. दयानंद भार्गव छात्राओं को संबोधित करते हुए' : 'Principal Dr. Dayanand Bhargava addressing students'}
            loading="lazy"
            style={{
              width: '100%',
              maxHeight: '200px',
              objectFit: 'cover',
              borderRadius: '10px',
              border: '1px solid var(--border)',
            }}
          />

          <p style={{ margin: 0 }}>{t('principalMsgShort')}</p>
          {expanded && (
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>
              {t('principalMsgFull')}
            </p>
          )}

          <div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setExpanded((prev) => !prev)}
            >
              {expanded ? t('readLess') : t('readMore')}
            </button>
          </div>
        </article>

        {/* Right: Tabbed Smart Notice Board */}
        <div className="card reveal stagger-2">
          <NoticeHeadingTag className="section-title">{t('noticeBoardTitle')}</NoticeHeadingTag>
          <p className="section-subtitle">{t('noticeBoardSub')}</p>

          <div className="tab-bar" role="tablist">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={activeTab === cat.key}
                className={`tab-btn ${activeTab === cat.key ? 'active' : ''}`}
                onClick={() => setActiveTab(cat.key)}
              >
                {t(cat.labelKey)}
              </button>
            ))}
          </div>

          {filteredNotices.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>{t('noNotices')}</p>
          ) : (
            <div className="notice-list">
              {filteredNotices.map((notice) => (
                <article key={notice.id} className="notice-item">
                  <div className="notice-meta">
                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                      <span className="badge badge-info">{getLabel(NOTICE_LABELS, notice.category, lang)}</span>
                      {notice.is_urgent && (
                        <span className="badge badge-urgent">{t('urgentLabel')}</span>
                      )}
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {notice.created_at
                        ? new Date(notice.created_at).toLocaleDateString('en-IN')
                        : ''}
                    </span>
                  </div>

                  <strong style={{ display: 'block', marginBottom: '0.3rem', color: 'var(--primary)' }}>
                    {pick(notice, 'title')}
                  </strong>
                  <p style={{ margin: '0 0 0.65rem', fontSize: '0.92rem' }}>
                    {pick(notice, 'body')}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => handleShareCard(notice)}
                    >
                      📲 {t('shareWhatsApp')}
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        `*${t('schoolShort')}*\n${pick(notice, 'title')}\n\n${pick(notice, 'body')}`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline btn-sm"
                    >
                      {lang === 'hi' ? 'व्हाट्सएप टेक्स्ट ↗' : 'WhatsApp Text ↗'}
                    </a>
                    {notice.attachment_url && (
                      <a
                        href={notice.attachment_url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-sm btn-primary"
                      >
                        PDF / File
                      </a>
                    )}
                    {sharedNoticeId === notice.id && (
                      <span className="badge badge-success">
                        {lang === 'hi' ? '✓ कार्ड डाउनलोड हो गया!' : '✓ Card PNG downloaded!'}
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
