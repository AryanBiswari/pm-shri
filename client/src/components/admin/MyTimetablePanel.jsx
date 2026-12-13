import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api';
import { useLanguage } from '../../context/LanguageContext';

export default function MyTimetablePanel({ user }) {
  const { lang } = useLanguage();
  const [timetable, setTimetable] = useState([]);
  const [proxyAlerts, setProxyAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/api/admin/my-schedule')
      .then((res) => {
        setTimetable(res.timetable || []);
        setProxyAlerts(res.proxyAlerts || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="card">{lang === 'hi' ? 'लोड हो रहा है...' : 'Loading your schedule...'}</div>;
  }

  return (
    <div>
      <h2 className="section-title">
        {lang === 'hi' ? 'मेरी समय-सारणी एवं प्रॉक्सी सूचना' : 'My Timetable & Proxy Alerts'}
      </h2>
      <p className="section-subtitle">
        {lang === 'hi'
          ? `${user.name} (${user.subject || 'Teacher'}) की साप्ताहिक कक्षा समय-सारणी और आज की वैकल्पिक कक्षाएं।`
          : `Read-only weekly teaching schedule and assigned substitution alerts for ${user.name}.`}
      </p>

      {/* Proxy Alerts */}
      <div className="card" style={{ marginBottom: '1.25rem', borderLeft: '4px solid var(--accent)' }}>
        <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
          🔔 {lang === 'hi' ? 'आज / आगामी प्रॉक्सी ड्यूटी' : 'Assigned Proxy / Substitution Alerts'}
        </h3>
        {proxyAlerts.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>
            {lang === 'hi'
              ? 'वर्तमान में आपके लिए कोई प्रॉक्सी कक्षा निर्धारित नहीं है।'
              : 'You have no upcoming proxy substitutions assigned.'}
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {proxyAlerts.map((p) => (
              <div key={p.id} className="notice-item" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.5rem' }}>
                <div>
                  <span className="badge badge-urgent" style={{ marginRight: '0.5rem' }}>
                    {new Date(p.date).toLocaleDateString('en-IN')}
                  </span>
                  <strong>Period {p.period_number} — {p.class_grade}</strong>
                </div>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  {lang === 'hi' ? 'अनुपस्थित शिक्षक:' : 'Covering for:'} {p.absent_teacher_name}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Weekly Timetable */}
      <div className="card">
        <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
          🗓️ {lang === 'hi' ? 'मेरी साप्ताहिक समय-सारणी' : 'My Weekly Timetable'}
        </h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{lang === 'hi' ? 'दिन' : 'Day'}</th>
                <th>{lang === 'hi' ? 'कालखंड' : 'Period'}</th>
                <th>{lang === 'hi' ? 'कक्षा' : 'Class'}</th>
                <th>{lang === 'hi' ? 'विषय' : 'Subject'}</th>
              </tr>
            </thead>
            <tbody>
              {timetable.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ color: 'var(--text-muted)' }}>
                    {lang === 'hi' ? 'कोई कक्षा आवंटित नहीं है।' : 'No classes scheduled in the timetable.'}
                  </td>
                </tr>
              ) : (
                timetable.map((row) => (
                  <tr key={row.id}>
                    <td><strong>{row.day_of_week}</strong></td>
                    <td>Period {row.period_number}</td>
                    <td>{row.class_grade}</td>
                    <td>{row.subject}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
