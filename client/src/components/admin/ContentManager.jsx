import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api';
import { useLanguage } from '../../context/LanguageContext';
import { downloadNoticeWhatsAppCard } from '../../utils/whatsappCard';
import { hasAdminPermission, isNormalAdmin, isSuperAdmin } from '../../utils/permissions';

export default function ContentManager({ user }) {
  const { lang, pick } = useLanguage();
  const superAdmin = isSuperAdmin(user);
  const normalAdmin = isNormalAdmin(user);
  const isSchoolLead = ['PRINCIPAL', 'VICE_PRINCIPAL'].includes(user.role);

  const canNotices = superAdmin || (normalAdmin ? hasAdminPermission(user, 'manage_notices') : true);
  const canFullNotices = superAdmin || (normalAdmin ? hasAdminPermission(user, 'manage_notices') : isSchoolLead);
  const canToppers = superAdmin || (normalAdmin ? hasAdminPermission(user, 'manage_toppers') : isSchoolLead);
  const canStats = superAdmin || (normalAdmin ? hasAdminPermission(user, 'manage_stats') : isSchoolLead);
  const canMaterials = superAdmin || (normalAdmin ? hasAdminPermission(user, 'manage_study_materials') : true);
  const canDeleteMaterials = superAdmin || (normalAdmin ? hasAdminPermission(user, 'manage_study_materials') : isSchoolLead);
  const canGallery = superAdmin || (normalAdmin ? hasAdminPermission(user, 'manage_gallery') : true);
  const canDeleteGallery = superAdmin || (normalAdmin ? hasAdminPermission(user, 'manage_gallery') : isSchoolLead);

  const allowedSubTabs = [
    canNotices ? 'notices' : null,
    canToppers ? 'toppers' : null,
    canStats ? 'stats' : null,
    canMaterials ? 'materials' : null,
    canGallery ? 'gallery' : null,
  ].filter(Boolean);

  const [subTab, setSubTab] = useState(() => allowedSubTabs[0] || 'notices');

  useEffect(() => {
    if (allowedSubTabs.length > 0 && !allowedSubTabs.includes(subTab)) {
      setSubTab(allowedSubTabs[0]);
    }
  }, [subTab, canNotices, canToppers, canStats, canMaterials, canGallery]);

  // Notices
  const [notices, setNotices] = useState([]);
  const [noticeForm, setNoticeForm] = useState({
    category: 'GENERAL',
    title_en: '',
    title_hi: '',
    body_en: '',
    body_hi: '',
    is_urgent: false,
  });
  const [noticeFile, setNoticeFile] = useState(null);

  // Toppers
  const [toppers, setToppers] = useState([]);
  const [topperForm, setTopperForm] = useState({
    student_name: '',
    class_grade: '12th',
    stream: 'Science (Bio)',
    percentage: '',
    academic_year: '2025-26',
  });

  // Stats
  const [stats, setStats] = useState([]);

  // Study Materials
  const [materials, setMaterials] = useState([]);
  const [matForm, setMatForm] = useState({
    class_grade: '10th',
    subject: '',
    material_type: 'BLUEPRINT',
    title_en: '',
    title_hi: '',
    file_url: '',
  });
  const [matFile, setMatFile] = useState(null);

  // Gallery
  const [gallery, setGallery] = useState([]);
  const [galForm, setGalForm] = useState({
    event_title_en: '',
    event_title_hi: '',
    category: 'CULTURAL',
  });
  const [galFile, setGalFile] = useState(null);
  const [galInputKey, setGalInputKey] = useState(0);

  const [msg, setMsg] = useState('');

  const refreshAll = () => {
    if (canNotices) apiRequest('/api/admin/notices').then((r) => setNotices(r.notices || [])).catch(() => {});
    if (canToppers) apiRequest('/api/admin/toppers').then((r) => setToppers(r.toppers || [])).catch(() => {});
    if (canStats) apiRequest('/api/admin/stats').then((r) => setStats(r.stats || [])).catch(() => {});
    if (canMaterials) apiRequest('/api/admin/study-materials').then((r) => setMaterials(r.materials || [])).catch(() => {});
    if (canGallery) apiRequest('/api/admin/gallery').then((r) => setGallery(r.gallery || [])).catch(() => {});
  };

  useEffect(() => {
    refreshAll();
  }, [canNotices, canToppers, canStats, canMaterials, canGallery]);

  const handlePublishNotice = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const fd = new FormData();
      Object.entries(noticeForm).forEach(([k, v]) => fd.append(k, String(v)));
      if (noticeFile) fd.append('file', noticeFile);
      await apiRequest('/api/admin/notices', { method: 'POST', body: fd });
      setNoticeForm({ category: 'GENERAL', title_en: '', title_hi: '', body_en: '', body_hi: '', is_urgent: false });
      setNoticeFile(null);
      setMsg(lang === 'hi' ? 'सूचना प्रकाशित हो गई।' : 'Notice published.');
      refreshAll();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const handleAddTopper = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await apiRequest('/api/admin/toppers', {
        method: 'POST',
        body: JSON.stringify(topperForm),
      });
      setTopperForm({ ...topperForm, student_name: '', percentage: '' });
      setMsg(lang === 'hi' ? 'मेधावी छात्रा जोड़ी गई।' : 'Topper added.');
      refreshAll();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const handleStatSave = async (stat, newValue) => {
    await apiRequest(`/api/admin/stats/${stat.id}`, {
      method: 'PUT',
      body: JSON.stringify({ value: newValue }),
    });
    refreshAll();
  };

  const handleAddMaterial = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const fd = new FormData();
      Object.entries(matForm).forEach(([k, v]) => fd.append(k, v));
      if (matFile) fd.append('file', matFile);
      await apiRequest('/api/admin/study-materials', { method: 'POST', body: fd });
      setMatForm({ class_grade: '10th', subject: '', material_type: 'BLUEPRINT', title_en: '', title_hi: '', file_url: '' });
      setMatFile(null);
      setMsg(lang === 'hi' ? 'अध्ययन सामग्री जोड़ी गई।' : 'Study material added.');
      refreshAll();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const handleAddGallery = async (e) => {
    e.preventDefault();
    setMsg('');
    if (!galFile) {
      setMsg('Please choose an image to compress & upload.');
      return;
    }
    try {
      const fd = new FormData();
      fd.append('event_title_en', galForm.event_title_en);
      fd.append('event_title_hi', galForm.event_title_hi || galForm.event_title_en);
      fd.append('category', galForm.category);
      fd.append('file', galFile);
      await apiRequest('/api/admin/gallery', { method: 'POST', body: fd });
      setGalForm({ event_title_en: '', event_title_hi: '', category: 'CULTURAL' });
      setGalFile(null);
      setGalInputKey((k) => k + 1);
      setMsg(lang === 'hi' ? 'फ़ोटो संपीड़ित कर गैलरी में जोड़ा गया।' : 'Compressed photo uploaded to gallery.');
      refreshAll();
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <div>
      <h2 className="section-title">
        {lang === 'hi' ? 'सामग्री एवं सूचना प्रबंधक' : 'Content & Notice Manager'}
      </h2>
      <p className="section-subtitle">
        {lang === 'hi'
          ? 'सूचनाएं, मेधावी छात्राएं, अध्ययन सामग्री एवं संपीड़ित गैलरी फ़ोटो प्रबंधित करें।'
          : 'Publish bilingual notices (with WhatsApp card preview), toppers, stats, study materials, and gallery photos.'}
      </p>

      <div className="tab-bar">
        {canNotices && (
          <button type="button" className={`tab-btn ${subTab === 'notices' ? 'active' : ''}`} onClick={() => setSubTab('notices')}>Notices</button>
        )}
        {canToppers && (
          <button type="button" className={`tab-btn ${subTab === 'toppers' ? 'active' : ''}`} onClick={() => setSubTab('toppers')}>Toppers</button>
        )}
        {canStats && (
          <button type="button" className={`tab-btn ${subTab === 'stats' ? 'active' : ''}`} onClick={() => setSubTab('stats')}>School Stats</button>
        )}
        {canMaterials && (
          <button type="button" className={`tab-btn ${subTab === 'materials' ? 'active' : ''}`} onClick={() => setSubTab('materials')}>Study Materials</button>
        )}
        {canGallery && (
          <button type="button" className={`tab-btn ${subTab === 'gallery' ? 'active' : ''}`} onClick={() => setSubTab('gallery')}>Gallery</button>
        )}
      </div>

      {msg && <p style={{ color: 'var(--primary)', fontWeight: 600 }}>{msg}</p>}

      {/* Notices Tab */}
      {subTab === 'notices' && canNotices && (
        <div>
          <div className="card" style={{ marginBottom: '1.25rem' }}>
            <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>Publish Bilingual Notice</h3>
            <form onSubmit={handlePublishNotice}>
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-control" value={noticeForm.category} onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value })}>
                    <option value="GENERAL">GENERAL</option>
                    <option value="EXAM">EXAM</option>
                    <option value="SCHOLARSHIP">SCHOLARSHIP</option>
                    <option value="HOLIDAY">HOLIDAY</option>
                  </select>
                </div>
                {canFullNotices && (
                  <div className="form-group">
                    <label className="form-label">Urgent Ticker?</label>
                    <select className="form-control" value={String(noticeForm.is_urgent)} onChange={(e) => setNoticeForm({ ...noticeForm, is_urgent: e.target.value === 'true' })}>
                      <option value="false">Normal Notice</option>
                      <option value="true">Urgent (Show in Top Ticker)</option>
                    </select>
                  </div>
                )}
              </div>
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Title (English) *</label>
                  <input className="form-control" required value={noticeForm.title_en} onChange={(e) => setNoticeForm({ ...noticeForm, title_en: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">शीर्षक (हिंदी)</label>
                  <input className="form-control" value={noticeForm.title_hi} onChange={(e) => setNoticeForm({ ...noticeForm, title_hi: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Body (English) *</label>
                  <textarea className="form-control" rows={3} required value={noticeForm.body_en} onChange={(e) => setNoticeForm({ ...noticeForm, body_en: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">विवरण (हिंदी)</label>
                  <textarea className="form-control" rows={3} value={noticeForm.body_hi} onChange={(e) => setNoticeForm({ ...noticeForm, body_hi: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Optional PDF/Image Attachment</label>
                <input type="file" accept=".pdf,image/*" className="form-control" onChange={(e) => setNoticeFile(e.target.files?.[0] || null)} />
              </div>
              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn-primary">Publish Notice</button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => downloadNoticeWhatsAppCard({ ...noticeForm, created_at: new Date().toISOString() }, lang)}
                >
                  📲 Preview WhatsApp Card
                </button>
              </div>
            </form>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            {notices.map((n) => (
              <div key={n.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
                <div>
                  <span className="badge badge-info" style={{ marginRight: '0.4rem' }}>{n.category}</span>
                  <strong>{pick(n, 'title')}</strong>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => downloadNoticeWhatsAppCard(n, lang)}>
                    WhatsApp Card
                  </button>
                  {(canFullNotices || Number(n.created_by) === Number(user.id)) && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={async () => {
                        await apiRequest(`/api/admin/notices/${n.id}`, { method: 'DELETE' });
                        refreshAll();
                      }}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Toppers Tab */}
      {subTab === 'toppers' && canToppers && (
        <div className="card">
          <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>Add MP Board Topper</h3>
          <form onSubmit={handleAddTopper} style={{ marginBottom: '1.25rem' }}>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Student Name *</label>
                <input className="form-control" required value={topperForm.student_name} onChange={(e) => setTopperForm({ ...topperForm, student_name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Class *</label>
                <select className="form-control" value={topperForm.class_grade} onChange={(e) => setTopperForm({ ...topperForm, class_grade: e.target.value })}>
                  <option value="10th">10th</option>
                  <option value="12th">12th</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Stream</label>
                <input className="form-control" value={topperForm.stream} onChange={(e) => setTopperForm({ ...topperForm, stream: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Percentage *</label>
                <input type="number" step="0.01" className="form-control" required value={topperForm.percentage} onChange={(e) => setTopperForm({ ...topperForm, percentage: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">Add Topper</button>
          </form>

          {toppers.map((t) => (
            <div key={t.id} className="topper-item" style={{ marginBottom: '0.5rem' }}>
              <span><strong>{t.student_name}</strong> — Class {t.class_grade} ({t.percentage}%)</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={async () => { await apiRequest(`/api/admin/toppers/${t.id}`, { method: 'DELETE' }); refreshAll(); }}>Delete</button>
            </div>
          ))}
        </div>
      )}

      {/* Stats Tab */}
      {subTab === 'stats' && canStats && (
        <div className="card">
          <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>Update PM SHRI Live Stats</h3>
          <div className="grid grid-2">
            {stats.map((st) => (
              <div key={st.id} className="notice-item">
                <strong>{pick(st, 'label')}</strong>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <input
                    className="form-control"
                    defaultValue={st.value}
                    onBlur={(e) => {
                      if (e.target.value !== st.value) handleStatSave(st, e.target.value);
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Study Materials Tab */}
      {subTab === 'materials' && canMaterials && (
        <div className="card">
          <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>Add Study Material</h3>
          <form onSubmit={handleAddMaterial} style={{ marginBottom: '1.25rem' }}>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Class</label>
                <select className="form-control" value={matForm.class_grade} onChange={(e) => setMatForm({ ...matForm, class_grade: e.target.value })}>
                  <option value="9th">9th</option>
                  <option value="10th">10th</option>
                  <option value="11th">11th</option>
                  <option value="12th">12th</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-control" value={matForm.material_type} onChange={(e) => setMatForm({ ...matForm, material_type: e.target.value })}>
                  <option value="BLUEPRINT">BLUEPRINT</option>
                  <option value="PYQ">PYQ</option>
                  <option value="NCERT_BOOK">NCERT_BOOK</option>
                  <option value="CAREER_GUIDE">CAREER_GUIDE</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Subject *</label>
                <input className="form-control" required value={matForm.subject} onChange={(e) => setMatForm({ ...matForm, subject: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Title (English) *</label>
                <input className="form-control" required value={matForm.title_en} onChange={(e) => setMatForm({ ...matForm, title_en: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">External URL (or upload PDF below)</label>
                <input className="form-control" value={matForm.file_url} onChange={(e) => setMatForm({ ...matForm, file_url: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Upload PDF</label>
                <input type="file" accept=".pdf" className="form-control" onChange={(e) => setMatFile(e.target.files?.[0] || null)} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">Add Study Material</button>
          </form>

          {materials.map((m) => (
            <div key={m.id} className="topper-item" style={{ marginBottom: '0.5rem' }}>
              <span><strong>{pick(m, 'title')}</strong> ({m.class_grade} • {m.material_type})</span>
              {canDeleteMaterials && (
                <button type="button" className="btn btn-outline btn-sm" onClick={async () => { await apiRequest(`/api/admin/study-materials/${m.id}`, { method: 'DELETE' }); refreshAll(); }}>Delete</button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Gallery Tab */}
      {subTab === 'gallery' && canGallery && (
        <div className="card">
          <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>Upload Compressed Campus Photo (WebP &lt;150KB)</h3>
          <form onSubmit={handleAddGallery} style={{ marginBottom: '1.25rem' }}>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Event Title (English) *</label>
                <input className="form-control" required value={galForm.event_title_en} onChange={(e) => setGalForm({ ...galForm, event_title_en: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">कार्यक्रम शीर्षक (हिंदी)</label>
                <input className="form-control" value={galForm.event_title_hi} onChange={(e) => setGalForm({ ...galForm, event_title_hi: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-control" value={galForm.category} onChange={(e) => setGalForm({ ...galForm, category: e.target.value })}>
                  <option value="NATIONAL">NATIONAL (National Days)</option>
                  <option value="CULTURAL">CULTURAL (Cultural &amp; Events)</option>
                  <option value="STEM">STEM (Labs &amp; STEM)</option>
                  <option value="ECO_VISITS">ECO_VISITS (Green &amp; Visits)</option>
                  <option value="WELFARE">WELFARE (Campus &amp; Welfare)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Photo File *</label>
                <input key={galInputKey} type="file" accept="image/*" className="form-control" onChange={(e) => setGalFile(e.target.files?.[0] || null)} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">Compress &amp; Upload</button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {gallery.map((g) => (
              <div key={g.id} className="topper-item" style={{ gap: '0.75rem', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                  <img
                    src={g.image_url}
                    alt={pick(g, 'event_title')}
                    style={{ width: '64px', height: '44px', objectFit: 'cover', borderRadius: '6px', flexShrink: 0, border: '1px solid var(--border)' }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div><strong>{pick(g, 'event_title')}</strong></div>
                    <span className="badge badge-info">{g.category}</span>
                  </div>
                </div>
                {canDeleteGallery && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={async () => {
                      setMsg('');
                      try {
                        await apiRequest(`/api/admin/gallery/${g.id}`, { method: 'DELETE' });
                        setMsg(lang === 'hi' ? 'फ़ोटो गैलरी से हटाया गया।' : 'Photo deleted from gallery.');
                        refreshAll();
                      } catch (err) {
                        setMsg(err.message);
                      }
                    }}
                  >
                    Delete
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
