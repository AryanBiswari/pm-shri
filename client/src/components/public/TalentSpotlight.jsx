import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { apiRequest } from '../../utils/api';
import { EPATRIKA_LABELS, getLabel, formatPersonName } from '../../utils/labels';

export default function TalentSpotlight({ toppers = [], epatrika = [], asPageHeading = false, showMagazineLink = false }) {
  const { lang, t, pick } = useLanguage();
  const HeadingTag = asPageHeading ? 'h1' : 'h2';
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (!showModal) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showModal]);
  const [form, setForm] = useState({
    student_name: '',
    class_grade: '10th A',
    entry_type: 'POEM',
    title_en: '',
    title_hi: '',
    content: '',
  });
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback('');

    try {
      const fd = new FormData();
      fd.append('student_name', form.student_name);
      fd.append('class_grade', form.class_grade);
      fd.append('entry_type', form.entry_type);
      fd.append('title_en', form.title_en || form.title_hi);
      fd.append('title_hi', form.title_hi || form.title_en);
      fd.append('content', form.content);
      if (file) fd.append('file', file);

      await apiRequest('/api/public/epatrika', {
        method: 'POST',
        body: fd,
      });

      setFeedback(
        lang === 'hi'
          ? 'आपकी रचना सफलतापूर्वक प्राप्त हो गई है। शिक्षक समीक्षा के बाद यह ई-पत्रिका में प्रकाशित होगी।'
          : 'Your submission was received and queued for teacher review!'
      );
      setForm({
        student_name: '',
        class_grade: '10th A',
        entry_type: 'POEM',
        title_en: '',
        title_hi: '',
        content: '',
      });
      setFile(null);
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container section">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '0.75rem', marginBottom: '0.5rem' }}>
        <div>
          <HeadingTag className="section-title">{t('talentTitle')}</HeadingTag>
          <p className="section-subtitle" style={{ marginBottom: 0 }}>{t('talentSub')}</p>
        </div>
        {showMagazineLink && (
          <Link to="/digital-magazine" className="btn btn-primary btn-sm">
            📖 {lang === 'hi' ? 'पूरी ई-पत्रिका पढ़ें (12 पृष्ठ) →' : 'Read Full E-Patrika (12 Pages) →'}
          </Link>
        )}
      </div>

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        {/* Toppers Wall */}
        <div className="card reveal stagger-1">
          <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
            🏆 {t('toppersHeading')}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {toppers.map((topper) => (
              <div key={topper.id} className="topper-item">
                <div>
                  <strong>{formatPersonName(topper.student_name)}</strong>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    {lang === 'hi' ? `कक्षा ${topper.class_grade}` : `Class ${topper.class_grade}`} • {topper.stream} ({topper.academic_year})
                  </div>
                </div>
                <span className="topper-pct">{topper.percentage}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* E-Patrika Highlights */}
        <div className="card reveal stagger-2">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem',
              marginBottom: '0.85rem',
            }}
          >
            <h3 style={{ margin: 0, color: 'var(--primary)' }}>
              ✍️ {t('epatrikaHeading')}
            </h3>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setFeedback('');
                setShowModal(true);
              }}
            >
              + {t('submitEpatrika')}
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {epatrika.map((entry) => (
              <article key={entry.id} className="notice-item">
                <div className="notice-meta">
                  <span className="badge badge-success">{getLabel(EPATRIKA_LABELS, entry.entry_type, lang)}</span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {formatPersonName(entry.student_name)} ({entry.class_grade})
                  </span>
                </div>
                <strong style={{ color: 'var(--primary)', display: 'block', marginBottom: '0.25rem' }}>
                  {pick(entry, 'title')}
                </strong>
                <p style={{ margin: 0, fontSize: '0.9rem' }}>{entry.content}</p>
                {entry.media_url && (
                  <img
                    src={entry.media_url}
                    alt={pick(entry, 'title')}
                    loading="lazy"
                    style={{ marginTop: '0.5rem', borderRadius: '6px', maxHeight: '160px', objectFit: 'cover' }}
                  />
                )}
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* E-Patrika Student Submission Modal */}
      {showModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, color: 'var(--primary)' }}>{t('submitEpatrika')}</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-2">
                <div className="form-group">
                  <label htmlFor="epatrika-student-name" className="form-label">
                    {lang === 'hi' ? 'छात्रा का नाम *' : 'Student Name *'}
                  </label>
                  <input
                    id="epatrika-student-name"
                    className="form-control"
                    required
                    value={form.student_name}
                    onChange={(e) => setForm({ ...form, student_name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="epatrika-class-grade" className="form-label">
                    {lang === 'hi' ? 'कक्षा *' : 'Class *'}
                  </label>
                  <input
                    id="epatrika-class-grade"
                    className="form-control"
                    required
                    value={form.class_grade}
                    onChange={(e) => setForm({ ...form, class_grade: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="epatrika-entry-type" className="form-label">
                  {lang === 'hi' ? 'प्रविष्टि प्रकार *' : 'Entry Type *'}
                </label>
                <select
                  id="epatrika-entry-type"
                  className="form-control"
                  value={form.entry_type}
                  onChange={(e) => setForm({ ...form, entry_type: e.target.value })}
                >
                  <option value="POEM">{lang === 'hi' ? 'कविता' : 'Poem'}</option>
                  <option value="ESSAY">{lang === 'hi' ? 'निबंध' : 'Essay'}</option>
                  <option value="ART">{lang === 'hi' ? 'चित्रकला' : 'Art & Craft'}</option>
                  <option value="SCIENCE_MODEL">{lang === 'hi' ? 'विज्ञान मॉडल' : 'Science Model'}</option>
                </select>
              </div>

              <div className="grid grid-2">
                <div className="form-group">
                  <label htmlFor="epatrika-title-en" className="form-label">Title (English)</label>
                  <input
                    id="epatrika-title-en"
                    className="form-control"
                    value={form.title_en}
                    onChange={(e) => setForm({ ...form, title_en: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="epatrika-title-hi" className="form-label">शीर्षक (हिंदी)</label>
                  <input
                    id="epatrika-title-hi"
                    className="form-control"
                    value={form.title_hi}
                    onChange={(e) => setForm({ ...form, title_hi: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="epatrika-content" className="form-label">
                  {lang === 'hi' ? 'रचना / विवरण *' : 'Content / Description *'}
                </label>
                <textarea
                  id="epatrika-content"
                  className="form-control"
                  rows={4}
                  required
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="epatrika-file" className="form-label">
                  {lang === 'hi' ? 'चित्र / मॉडल फ़ोटो (वैकल्पिक)' : 'Artwork / Model Photo (Optional)'}
                </label>
                <input
                  id="epatrika-file"
                  type="file"
                  accept="image/*"
                  className="form-control"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </div>

              {feedback && (
                <p style={{ color: 'var(--primary)', fontWeight: 600, marginBottom: '0.75rem' }}>
                  {feedback}
                </p>
              )}

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting
                  ? lang === 'hi'
                    ? 'भेजा जा रहा है...'
                    : 'Submitting...'
                  : lang === 'hi'
                  ? 'समीक्षा हेतु भेजें'
                  : 'Submit for Review'}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
