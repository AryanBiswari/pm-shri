import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api';
import { useLanguage } from '../../context/LanguageContext';
import { hasAdminPermission, isNormalAdmin, isSuperAdmin } from '../../utils/permissions';

const PILLARS = ['INFRASTRUCTURE', 'ICT_LAB', 'SAFETY_AUDIT', 'SMC_RECORDS', 'LIBRARY'];

export default function SqafVault({ user }) {
  const { lang, pick } = useLanguage();
  const [docs, setDocs] = useState([]);
  const [filterPillar, setFilterPillar] = useState('ALL');
  const [filterYear, setFilterYear] = useState('ALL');
  const [form, setForm] = useState({
    pillar: 'INFRASTRUCTURE',
    doc_title_en: '',
    doc_title_hi: '',
    academic_year: '2025-26',
  });
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState('');

  const loadDocs = () => {
    apiRequest(`/api/admin/sqaf?pillar=${filterPillar}&academic_year=${filterYear}`)
      .then((res) => setDocs(res.documents || []))
      .catch(() => setDocs([]));
  };

  useEffect(() => {
    loadDocs();
  }, [filterPillar, filterYear]);

  const coveredPillars = new Set(docs.map((d) => d.pillar)).size;
  const readinessPct = Math.round((coveredPillars / PILLARS.length) * 100);
  const isPrincipalOrVP = isSuperAdmin(user)
    || (isNormalAdmin(user)
      ? hasAdminPermission(user, 'manage_sqaf')
      : ['PRINCIPAL', 'VICE_PRINCIPAL'].includes(user.role));

  const handleUpload = async (e) => {
    e.preventDefault();
    setMsg('');
    if (!file) {
      setMsg(lang === 'hi' ? 'कृपया PDF या छवि फ़ाइल चुनें।' : 'Please select a PDF or image file.');
      return;
    }
    try {
      const fd = new FormData();
      fd.append('pillar', form.pillar);
      fd.append('doc_title_en', form.doc_title_en);
      fd.append('doc_title_hi', form.doc_title_hi || form.doc_title_en);
      fd.append('academic_year', form.academic_year);
      fd.append('file', file);

      await apiRequest('/api/admin/sqaf', { method: 'POST', body: fd });
      setForm({ ...form, doc_title_en: '', doc_title_hi: '' });
      setFile(null);
      setMsg(lang === 'hi' ? 'दस्तावेज़ अपलोड हो गया।' : 'SQAF document uploaded.');
      loadDocs();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const handleDelete = async (id) => {
    await apiRequest(`/api/admin/sqaf/${id}`, { method: 'DELETE' });
    loadDocs();
  };

  return (
    <div>
      <h2 className="section-title">
        {lang === 'hi' ? 'पीएम श्री एवं SQAF निरीक्षण वॉल्ट' : 'PM SHRI & SQAF Inspection Vault'}
      </h2>
      <p className="section-subtitle">
        {lang === 'hi'
          ? '5 मुख्य SQAF स्तंभों के अनुसार डिजिटल दस्तावेज़ संग्रह एवं निरीक्षण तैयारी।'
          : 'Organized digital binder across 5 SQAF pillars with inspection-readiness tracking.'}
      </p>

      {/* Readiness Progress Bar */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
          <strong>{lang === 'hi' ? 'निरीक्षण तैयारी स्तर' : 'SQAF Inspection Readiness'}</strong>
          <strong style={{ color: 'var(--primary)' }}>
            {coveredPillars} / {PILLARS.length} Pillars ({readinessPct}%)
          </strong>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${readinessPct}%` }} />
        </div>
      </div>

      {/* Upload Form */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
          {lang === 'hi' ? 'नया SQAF दस्तावेज़ अपलोड करें' : 'Upload SQAF Document'}
        </h3>
        <form onSubmit={handleUpload}>
          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Pillar</label>
              <select
                className="form-control"
                value={form.pillar}
                onChange={(e) => setForm({ ...form, pillar: e.target.value })}
              >
                {PILLARS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Academic Year</label>
              <input
                className="form-control"
                value={form.academic_year}
                onChange={(e) => setForm({ ...form, academic_year: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Title (English) *</label>
              <input
                className="form-control"
                value={form.doc_title_en}
                onChange={(e) => setForm({ ...form, doc_title_en: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">शीर्षक (हिंदी)</label>
              <input
                className="form-control"
                value={form.doc_title_hi}
                onChange={(e) => setForm({ ...form, doc_title_hi: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">PDF / Image File *</label>
            <input
              type="file"
              accept=".pdf,image/*"
              className="form-control"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </div>

          {msg && <p style={{ color: 'var(--primary)', fontWeight: 600 }}>{msg}</p>}

          <button type="submit" className="btn btn-primary">
            Upload to SQAF Vault
          </button>
        </form>
      </div>

      {/* Filter & List */}
      <div className="card">
        <div className="grid grid-2" style={{ marginBottom: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Filter by Pillar</label>
            <select
              className="form-control"
              value={filterPillar}
              onChange={(e) => setFilterPillar(e.target.value)}
            >
              <option value="ALL">All Pillars</option>
              {PILLARS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Filter by Year</label>
            <select
              className="form-control"
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
            >
              <option value="ALL">All Years</option>
              <option value="2025-26">2025-26</option>
              <option value="2024-25">2024-25</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {docs.map((doc) => (
            <div key={doc.id} className="notice-item" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
              <div>
                <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <span className="badge badge-info">{doc.pillar}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{doc.academic_year}</span>
                </div>
                <strong>{pick(doc, 'doc_title')}</strong>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <a href={doc.file_url} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                  View ↗
                </a>
                {isPrincipalOrVP && (
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => handleDelete(doc.id)}>
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
