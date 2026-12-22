import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { apiRequest } from '../../utils/api';

export default function SelfServiceDock({ defaultTool = 'scholarship', asPageHeading = false }) {
  const { lang, t, pick } = useLanguage();
  const [activeTool, setActiveTool] = useState(defaultTool);
  const HeadingTag = asPageHeading ? 'h1' : 'h2';

  useEffect(() => {
    setActiveTool(defaultTool);
  }, [defaultTool]);

  // 1. Scholarship Finder state
  const [schClass, setSchClass] = useState('12th');
  const [schCat, setSchCat] = useState('OBC');
  const [scholarships, setScholarships] = useState([]);
  const [schLoading, setSchLoading] = useState(false);

  // 2. Study Materials state
  const [matClass, setMatClass] = useState('ALL');
  const [matType, setMatType] = useState('ALL');
  const [materials, setMaterials] = useState([]);

  // 3. Timetable state
  const [ttClass, setTtClass] = useState('10th A');
  const [ttDay, setTtDay] = useState('Monday');
  const [timetable, setTimetable] = useState([]);

  // 4. Anonymous Grievance state
  const [grievCat, setGrievCat] = useState('SAFETY');
  const [grievMsg, setGrievMsg] = useState('');
  const [grievStatus, setGrievStatus] = useState('');

  useEffect(() => {
    if (activeTool === 'scholarship') {
      setSchLoading(true);
      apiRequest(`/api/public/scholarships?class_grade=${encodeURIComponent(schClass)}&category=${encodeURIComponent(schCat)}`)
        .then((res) => setScholarships(res.scholarships || []))
        .catch(() => setScholarships([]))
        .finally(() => setSchLoading(false));
    }
  }, [activeTool, schClass, schCat]);

  useEffect(() => {
    if (activeTool === 'materials') {
      apiRequest(`/api/public/study-materials?class_grade=${encodeURIComponent(matClass)}&material_type=${encodeURIComponent(matType)}`)
        .then((res) => setMaterials(res.materials || []))
        .catch(() => setMaterials([]));
    }
  }, [activeTool, matClass, matType]);

  useEffect(() => {
    if (activeTool === 'timetable') {
      apiRequest(`/api/public/timetable?class_grade=${encodeURIComponent(ttClass)}&day_of_week=${encodeURIComponent(ttDay)}`)
        .then((res) => setTimetable(res.timetable || []))
        .catch(() => setTimetable([]));
    }
  }, [activeTool, ttClass, ttDay]);

  const handleGrievanceSubmit = async (e) => {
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
    <section id="self-service-dock" className="container section">
      <HeadingTag className="section-title">{t('toolsTitle')}</HeadingTag>
      <p className="section-subtitle">{t('toolsSub')}</p>

      <div className="dock-tabs" role="tablist">
        <button
          type="button"
          className={`tab-btn ${activeTool === 'scholarship' ? 'active' : ''}`}
          onClick={() => setActiveTool('scholarship')}
        >
          🎓 {lang === 'hi' ? 'छात्रवृत्ति खोजक' : 'MP Scholarship Finder'}
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTool === 'materials' ? 'active' : ''}`}
          onClick={() => setActiveTool('materials')}
        >
          📚 {lang === 'hi' ? 'बोर्ड व करियर कॉर्नर' : 'MP Board & Career Corner'}
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTool === 'timetable' ? 'active' : ''}`}
          onClick={() => setActiveTool('timetable')}
        >
          🗓️ {lang === 'hi' ? 'कक्षा समय-सारणी' : 'Class Timetable'}
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTool === 'grievance' ? 'active' : ''}`}
          onClick={() => setActiveTool('grievance')}
        >
          🔒 {lang === 'hi' ? 'सुरक्षा एवं सुझाव बॉक्स' : 'Suraksha & Sujhav Box'}
        </button>
      </div>

      <div className="dock-panel">
        {/* 1. 3-Click MP Scholarship Finder */}
        {activeTool === 'scholarship' && (
          <div>
            <div className="grid grid-2" style={{ marginBottom: '1rem' }}>
              <div className="form-group">
                <label className="form-label">
                  {lang === 'hi' ? '1. कक्षा चुनें' : '1. Select Class'}
                </label>
                <select
                  className="form-control"
                  value={schClass}
                  onChange={(e) => setSchClass(e.target.value)}
                >
                  <option value="9th">Class 9th</option>
                  <option value="10th">Class 10th</option>
                  <option value="11th">Class 11th</option>
                  <option value="12th">Class 12th</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">
                  {lang === 'hi' ? '2. वर्ग चुनें' : '2. Select Category'}
                </label>
                <select
                  className="form-control"
                  value={schCat}
                  onChange={(e) => setSchCat(e.target.value)}
                >
                  <option value="GENERAL">General / सामान्य</option>
                  <option value="OBC">OBC / पिछड़ा वर्ग</option>
                  <option value="SC">SC / अनुसूचित जाति</option>
                  <option value="ST">ST / अनुसूचित जनजाति</option>
                </select>
              </div>
            </div>

            {schLoading ? (
              <p>{lang === 'hi' ? 'खोजा जा रहा है...' : 'Loading schemes...'}</p>
            ) : scholarships.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>
                {lang === 'hi' ? 'इस चयन के लिए कोई योजना नहीं मिली।' : 'No matching schemes found.'}
              </p>
            ) : (
              <div className="grid grid-2">
                {scholarships.map((sch) => (
                  <div key={sch.id} className="notice-item">
                    <strong style={{ color: 'var(--primary)', fontSize: '1.02rem' }}>
                      {pick(sch, 'name')}
                    </strong>
                    <p style={{ margin: '0.45rem 0', fontSize: '0.9rem' }}>
                      {pick(sch, 'criteria')}
                    </p>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                      <strong>{lang === 'hi' ? 'आवश्यक दस्तावेज़:' : 'Required Documents:'}</strong>{' '}
                      {pick(sch, 'documents')}
                    </div>
                    <a
                      href={sch.portal_link}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline btn-sm"
                    >
                      {lang === 'hi' ? 'आधिकारिक पोर्टल खोलें ↗' : 'Open Official Portal ↗'}
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 2. MP Board & Career Corner */}
        {activeTool === 'materials' && (
          <div>
            <div className="grid grid-2" style={{ marginBottom: '1rem' }}>
              <div className="form-group">
                <label className="form-label">{lang === 'hi' ? 'कक्षा' : 'Class'}</label>
                <select
                  className="form-control"
                  value={matClass}
                  onChange={(e) => setMatClass(e.target.value)}
                >
                  <option value="ALL">{lang === 'hi' ? 'सभी कक्षाएं' : 'All Classes'}</option>
                  <option value="9th">9th</option>
                  <option value="10th">10th</option>
                  <option value="11th">11th</option>
                  <option value="12th">12th</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">{lang === 'hi' ? 'सामग्री प्रकार' : 'Material Type'}</label>
                <select
                  className="form-control"
                  value={matType}
                  onChange={(e) => setMatType(e.target.value)}
                >
                  <option value="ALL">{lang === 'hi' ? 'सभी प्रकार' : 'All Types'}</option>
                  <option value="NCERT_BOOK">NCERT Book</option>
                  <option value="BLUEPRINT">MP Board Blueprint</option>
                  <option value="PYQ">Previous Year Papers (PYQ)</option>
                  <option value="CAREER_GUIDE">CUET / NEET / Nursing Career Guide</option>
                </select>
              </div>
            </div>

            <div className="grid grid-2">
              {materials.map((m) => (
                <div key={m.id} className="notice-item">
                  <div className="notice-meta">
                    <span className="badge badge-info">{m.material_type}</span>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {m.class_grade} • {m.subject}
                    </span>
                  </div>
                  <strong style={{ display: 'block', marginBottom: '0.5rem' }}>
                    {pick(m, 'title')}
                  </strong>
                  <a href={m.file_url} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                    {lang === 'hi' ? 'डाउनलोड / देखें ↗' : 'Download / View ↗'}
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Class-Wise Timetable Viewer */}
        {activeTool === 'timetable' && (
          <div>
            <div className="grid grid-2" style={{ marginBottom: '1rem' }}>
              <div className="form-group">
                <label className="form-label">{lang === 'hi' ? 'कक्षा चुनें' : 'Select Class'}</label>
                <select
                  className="form-control"
                  value={ttClass}
                  onChange={(e) => setTtClass(e.target.value)}
                >
                  <option value="9th A">9th A</option>
                  <option value="10th A">10th A</option>
                  <option value="11th Sci">11th Sci</option>
                  <option value="12th Bio">12th Bio</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">{lang === 'hi' ? 'दिन चुनें' : 'Select Day'}</label>
                <select
                  className="form-control"
                  value={ttDay}
                  onChange={(e) => setTtDay(e.target.value)}
                >
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{lang === 'hi' ? 'कालखंड' : 'Period'}</th>
                    <th>{lang === 'hi' ? 'विषय' : 'Subject'}</th>
                    <th>{lang === 'hi' ? 'शिक्षक' : 'Teacher'}</th>
                  </tr>
                </thead>
                <tbody>
                  {timetable.length === 0 ? (
                    <tr>
                      <td colSpan={3} style={{ color: 'var(--text-muted)' }}>
                        {lang === 'hi' ? 'इस दिन के लिए कोई प्रविष्टि नहीं।' : 'No periods scheduled for this filter.'}
                      </td>
                    </tr>
                  ) : (
                    timetable.map((row) => (
                      <tr key={row.id}>
                        <td><strong>Period {row.period_number}</strong></td>
                        <td>{row.subject}</td>
                        <td>{row.teacher_name || '—'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. Anonymous Suraksha & Sujhav Box */}
        {activeTool === 'grievance' && (
          <form onSubmit={handleGrievanceSubmit} style={{ maxWidth: '640px' }}>
            <p style={{ marginTop: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              {lang === 'hi'
                ? 'यह बॉक्स पूर्णतः गोपनीय है। कोई लॉगिन या पहचान दर्ज नहीं की जाती। आपका संदेश सीधे प्राचार्य महोदया के पास जाता है।'
                : 'This box is 100% anonymous. No login or IP address is stored. Your message goes directly to the Principal.'}
            </p>

            <div className="form-group">
              <label className="form-label">
                {lang === 'hi' ? 'विषय श्रेणी' : 'Category'}
              </label>
              <select
                className="form-control"
                value={grievCat}
                onChange={(e) => setGrievCat(e.target.value)}
              >
                <option value="SAFETY">Safety / सुरक्षा</option>
                <option value="ACADEMIC">Academic / शैक्षणिक</option>
                <option value="FACILITY">Facility / विद्यालय सुविधा</option>
                <option value="SUGGESTION">Suggestion / सुझाव</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">
                {lang === 'hi' ? 'आपका संदेश *' : 'Your Message *'}
              </label>
              <textarea
                className="form-control"
                rows={4}
                required
                placeholder={
                  lang === 'hi'
                    ? 'अपनी समस्या या सुझाव यहाँ लिखें...'
                    : 'Write your concern or suggestion here...'
                }
                value={grievMsg}
                onChange={(e) => setGrievMsg(e.target.value)}
              />
            </div>

            {grievStatus && (
              <p style={{ color: 'var(--success)', fontWeight: 600 }}>{grievStatus}</p>
            )}

            <button type="submit" className="btn btn-primary">
              {lang === 'hi' ? 'गोपनीय रूप से भेजें' : 'Submit Anonymously'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
