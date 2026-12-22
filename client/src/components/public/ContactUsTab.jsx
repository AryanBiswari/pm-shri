import React, { useState } from 'react';
import { apiRequest } from '../../utils/api';
import { useLanguage } from '../../context/LanguageContext';

export default function ContactUsTab({ asPageHeading = true }) {
  const { lang, t } = useLanguage();
  const HeadingTag = asPageHeading ? 'h1' : 'h2';
  const [grievCat, setGrievCat] = useState('SAFETY');
  const [grievMsg, setGrievMsg] = useState('');
  const [grievStatus, setGrievStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGrievStatus('');
    try {
      await apiRequest('/api/public/grievances', {
        method: 'POST',
        body: JSON.stringify({ category: grievCat, message: grievMsg }),
      });
      setGrievMsg('');
      setGrievStatus(
        lang === 'hi'
          ? 'आपका संदेश गोपनीय रूप से प्राचार्य डेस्क को भेज दिया गया है।'
          : 'Your feedback was submitted anonymously to the Principal desk.'
      );
    } catch (err) {
      setGrievStatus(err.message);
    }
  };

  return (
    <section className="container section">
      <div className="grid grid-2" style={{ marginBottom: '1.5rem' }}>
        {/* Official Contact Details */}
        <div className="card">
          <HeadingTag className="section-title">
            {lang === 'hi' ? 'विद्यालय संपर्क एवं पता' : 'School Address & Official Contact'}
          </HeadingTag>
          <p style={{ marginBottom: '0.6rem' }}>
            <strong>{t('schoolName')}</strong>
          </p>
          <p style={{ color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
            {lang === 'hi'
              ? 'पता: डबरा, जिला ग्वालियर, मध्य प्रदेश — 475110'
              : 'Address: Dabra, District Gwalior, Madhya Pradesh — 475110'}
          </p>
          <p style={{ marginBottom: '0.5rem' }}>
            <strong>UDISE+ Code:</strong> 23040120104 &nbsp;|&nbsp; <strong>Sanstha Code:</strong> 141010
          </p>
          <p style={{ marginBottom: '0.5rem' }}>
            <strong>{lang === 'hi' ? 'प्राचार्य:' : 'Principal:'}</strong> {t('principalName')}
          </p>
          <p style={{ marginBottom: '0.5rem' }}>
            <strong>{lang === 'hi' ? 'आधिकारिक ईमेल:' : 'Official Email:'}</strong>{' '}
            <a href="mailto:principal@pmshridabra.edu.in">principal@pmshridabra.edu.in</a>
          </p>
          <p style={{ marginBottom: '0.5rem' }}>
            <strong>{lang === 'hi' ? 'कार्यालयीन समय:' : 'School Office Hours:'}</strong>{' '}
            {lang === 'hi' ? 'सोमवार – शनिवार, प्रातः 10:30 से सायं 4:30 तक' : 'Mon – Sat, 10:30 AM – 4:30 PM'}
          </p>
          <p style={{ margin: 0 }}>
            <strong>{lang === 'hi' ? 'सुरक्षा हेल्पलाइन:' : 'Safety Helplines:'}</strong>{' '}
            <span className="badge badge-urgent">1098 (Childline) / 1090 (Women Helpline)</span>
          </p>
        </div>

        {/* Google Map */}
        <div className="card">
          <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
            📍 {t('footerLocation')}
          </h3>
          <iframe
            title="PM SHRI GGHS Dabra Location Map"
            src="https://www.google.com/maps?q=Dabra,Gwalior,Madhya+Pradesh&output=embed"
            width="100%"
            height="270"
            style={{ border: 0, borderRadius: '10px' }}
            loading="lazy"
          />
        </div>
      </div>

      {/* Anonymous Suraksha & Sujhav Box */}
      <div className="card">
        <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
          🔒 {lang === 'hi' ? 'गोपनीय सुरक्षा एवं सुझाव बॉक्स (प्राचार्य डेस्क)' : 'Anonymous Suraksha & Sujhav Box (Direct to Principal)'}
        </h3>
        <form onSubmit={handleSubmit} style={{ maxWidth: '680px' }}>
          <div className="form-group">
            <label className="form-label">{lang === 'hi' ? 'विषय श्रेणी' : 'Category'}</label>
            <select className="form-control" value={grievCat} onChange={(e) => setGrievCat(e.target.value)}>
              <option value="SAFETY">Safety / सुरक्षा</option>
              <option value="ACADEMIC">Academic / शैक्षणिक</option>
              <option value="FACILITY">Facility / विद्यालय सुविधा</option>
              <option value="SUGGESTION">Suggestion / सुझाव</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">{lang === 'hi' ? 'आपका संदेश *' : 'Your Message *'}</label>
            <textarea
              className="form-control"
              rows={3}
              required
              value={grievMsg}
              onChange={(e) => setGrievMsg(e.target.value)}
            />
          </div>
          {grievStatus && <p style={{ color: 'var(--success)', fontWeight: 600 }}>{grievStatus}</p>}
          <button type="submit" className="btn btn-primary">
            {lang === 'hi' ? 'गोपनीय रूप से भेजें' : 'Submit Anonymously'}
          </button>
        </form>
      </div>
    </section>
  );
}
