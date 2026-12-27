import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api';
import { useLanguage } from '../../context/LanguageContext';
import { ROLE_LABELS, getLabel, getDayLabel } from '../../utils/labels';

const QUALIFICATION_MAP = {
  PRINCIPAL: 'Ph.D., M.A., B.Ed. (Principal)',
  VICE_PRINCIPAL: 'M.Sc., B.Ed. (Vice Principal)',
  TEACHER: 'M.Sc. / M.A., B.Ed. (Madhyamik / Uchcha Madhyamik Shikshak)',
  COMPUTER_OPERATOR: 'BCA / PGDCA / B.Sc. (IT) (Computer Operator)',
};

export default function AcademicsStaffTab({ asPageHeading = true }) {
  const { lang } = useLanguage();
  const HeadingTag = asPageHeading ? 'h1' : 'h2';
  const [staff, setStaff] = useState([]);
  const [ttClass, setTtClass] = useState('10th A');
  const [ttDay, setTtDay] = useState('Monday');
  const [timetable, setTimetable] = useState([]);

  useEffect(() => {
    apiRequest('/api/public/staff-academics')
      .then((res) => {
        setStaff(res.staff || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    apiRequest(
      `/api/public/timetable?class_grade=${encodeURIComponent(ttClass)}&day_of_week=${encodeURIComponent(ttDay)}`,
      { signal: controller.signal }
    )
      .then((res) => {
        if (!cancelled) setTimetable(res.timetable || []);
      })
      .catch((err) => {
        if (err?.name !== 'AbortError' && !cancelled) setTimetable([]);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [ttClass, ttDay]);

  return (
    <section className="container section">
      {/* Staff Directory & Qualifications */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <HeadingTag className="section-title">
          {lang === 'hi' ? 'शिक्षक एवं प्रशासनिक स्टाफ़ सूची' : 'Faculty & Staff Directory'}
        </HeadingTag>
        <p className="section-subtitle">
          {lang === 'hi'
            ? 'पीएम श्री शासकीय कन्या उ.मा.वि. डबरा के विषयवार योग्य शिक्षक।'
            : 'Subject-wise qualified faculty and leadership at PM SHRI GGHS Dabra.'}
        </p>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>{lang === 'hi' ? 'नाम' : 'Name'}</th>
                <th>{lang === 'hi' ? 'पद' : 'Role'}</th>
                <th>{lang === 'hi' ? 'विषय' : 'Subject'}</th>
                <th>{lang === 'hi' ? 'योग्यता' : 'Qualification'}</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((member, index) => (
                <tr key={member.id}>
                  <td>{index + 1}</td>
                  <td><strong>{member.name}</strong></td>
                  <td><span className="badge badge-info">{getLabel(ROLE_LABELS, member.role, lang)}</span></td>
                  <td>{member.subject || '—'}</td>
                  <td>{member.qualification?.trim() || QUALIFICATION_MAP[member.role] || 'B.Ed. / Post Graduate'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Class-wise Timetable */}
      <div className="card">
        <h2 style={{ marginTop: 0, color: 'var(--primary)', fontSize: '1.2rem' }}>
          🗓️ {lang === 'hi' ? 'कक्षावार समय-सारणी' : 'Class-Wise Timetable'}
        </h2>
        <div className="grid grid-2" style={{ marginBottom: '1rem' }}>
          <div className="form-group">
            <label htmlFor="acad-tt-class" className="form-label">{lang === 'hi' ? 'कक्षा चुनें' : 'Select Class'}</label>
            <select id="acad-tt-class" className="form-control" value={ttClass} onChange={(e) => setTtClass(e.target.value)}>
              <option value="9th A">9th A</option>
              <option value="10th A">10th A</option>
              <option value="11th Sci">11th Sci</option>
              <option value="12th Bio">12th Bio</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="acad-tt-day" className="form-label">{lang === 'hi' ? 'दिन चुनें' : 'Select Day'}</label>
            <select id="acad-tt-day" className="form-control" value={ttDay} onChange={(e) => setTtDay(e.target.value)}>
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d) => (
                <option key={d} value={d}>{getDayLabel(d, lang)}</option>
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
                    <td><strong>{lang === 'hi' ? `कालखंड ${row.period_number}` : `Period ${row.period_number}`}</strong></td>
                    <td>{row.subject}</td>
                    <td>{row.teacher_name || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
