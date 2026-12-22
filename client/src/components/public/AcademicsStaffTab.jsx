import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api';
import { useLanguage } from '../../context/LanguageContext';

const QUALIFICATION_MAP = {
  PRINCIPAL: 'Ph.D., M.A., B.Ed. (Principal)',
  VICE_PRINCIPAL: 'M.Sc., B.Ed. (Vice Principal)',
  TEACHER: 'M.Sc. / M.A., B.Ed. (Madhyamik / Uchcha Madhyamik Shikshak)',
  COMPUTER_OPERATOR: 'BCA / PGDCA / B.Sc. (IT) (Computer Operator)',
};

export default function AcademicsStaffTab({ toppers = [], asPageHeading = true }) {
  const { lang } = useLanguage();
  const HeadingTag = asPageHeading ? 'h1' : 'h2';
  const [staff, setStaff] = useState([]);
  const [enrolment, setEnrolment] = useState([]);
  const [ttClass, setTtClass] = useState('10th A');
  const [ttDay, setTtDay] = useState('Monday');
  const [timetable, setTimetable] = useState([]);

  useEffect(() => {
    apiRequest('/api/public/staff-academics')
      .then((res) => {
        setStaff(res.staff || []);
        setEnrolment(res.enrolment || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    apiRequest(`/api/public/timetable?class_grade=${encodeURIComponent(ttClass)}&day_of_week=${encodeURIComponent(ttDay)}`)
      .then((res) => setTimetable(res.timetable || []))
      .catch(() => setTimetable([]));
  }, [ttClass, ttDay]);

  const totalEnrolled = enrolment.reduce((sum, row) => sum + Number(row.girls_count || 0), 0);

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
                  <td><span className="badge badge-info">{member.role}</span></td>
                  <td>{member.subject || '—'}</td>
                  <td>{member.qualification?.trim() || QUALIFICATION_MAP[member.role] || 'B.Ed. / Post Graduate'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Class-wise Enrolment & Toppers */}
      <div className="grid grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
            📊 {lang === 'hi' ? 'कक्षावार छात्रा नामांकन' : 'Class-Wise Enrolment'}
          </h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{lang === 'hi' ? 'कक्षा' : 'Class'}</th>
                  <th>{lang === 'hi' ? 'संकाय / वर्ग' : 'Streams / Sections'}</th>
                  <th>{lang === 'hi' ? 'नामांकित छात्राएं' : 'Girls Enrolled'}</th>
                </tr>
              </thead>
              <tbody>
                {enrolment.map((row) => (
                  <tr key={row.class_grade}>
                    <td><strong>{row.class_grade}</strong></td>
                    <td>{row.streams}</td>
                    <td><strong>{row.girls_count}</strong></td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={2}><strong>{lang === 'hi' ? 'कुल नामांकन' : 'Total Enrolled'}</strong></td>
                  <td><strong style={{ color: 'var(--primary)' }}>{totalEnrolled}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
            🏆 {lang === 'hi' ? 'एमपी बोर्ड मेधावी छात्राएं' : 'MP Board Toppers'}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {toppers.map((topper) => (
              <div key={topper.id} className="topper-item">
                <div>
                  <strong>{topper.student_name}</strong>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    Class {topper.class_grade} • {topper.stream} ({topper.academic_year})
                  </div>
                </div>
                <span className="topper-pct">{topper.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Class-wise Timetable */}
      <div className="card">
        <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
          🗓️ {lang === 'hi' ? 'कक्षावार समय-सारणी' : 'Class-Wise Timetable'}
        </h3>
        <div className="grid grid-2" style={{ marginBottom: '1rem' }}>
          <div className="form-group">
            <label className="form-label">{lang === 'hi' ? 'कक्षा चुनें' : 'Select Class'}</label>
            <select className="form-control" value={ttClass} onChange={(e) => setTtClass(e.target.value)}>
              <option value="9th A">9th A</option>
              <option value="10th A">10th A</option>
              <option value="11th Sci">11th Sci</option>
              <option value="12th Bio">12th Bio</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">{lang === 'hi' ? 'दिन चुनें' : 'Select Day'}</label>
            <select className="form-control" value={ttDay} onChange={(e) => setTtDay(e.target.value)}>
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
    </section>
  );
}
