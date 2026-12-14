import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api';
import { useLanguage } from '../../context/LanguageContext';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function ProxyManager() {
  const { lang } = useLanguage();
  const [teachers, setTeachers] = useState([]);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [absentId, setAbsentId] = useState('');
  const [period, setPeriod] = useState(1);
  const [classGrade, setClassGrade] = useState('10th A');
  const [availableTeachers, setAvailableTeachers] = useState([]);
  const [absentSchedule, setAbsentSchedule] = useState([]);
  const [substituteId, setSubstituteId] = useState('');
  const [logs, setLogs] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [alertInfo, setAlertInfo] = useState(null);
  const [sentConfirmed, setSentConfirmed] = useState(false);

  const selectedDay = (() => {
    const d = new Date(`${date}T00:00:00`);
    const dayName = DAYS[d.getDay()];
    return dayName === 'Sunday' ? 'Monday' : dayName;
  })();

  const loadLogs = () => {
    apiRequest(`/api/admin/proxy/logs?date=${encodeURIComponent(date)}`)
      .then((res) => setLogs(res.logs || []))
      .catch(() => setLogs([]));
  };

  useEffect(() => {
    apiRequest('/api/admin/teachers')
      .then((res) => {
        const list = (res.teachers || []).filter((t) => ['TEACHER', 'VICE_PRINCIPAL'].includes(t.role));
        setTeachers(list);
        if (list.length > 0) setAbsentId(String(list[0].id));
      })
      .catch(() => setTeachers([]));
  }, []);

  useEffect(() => {
    loadLogs();
  }, [date]);

  useEffect(() => {
    if (!absentId) return;
    apiRequest(
      `/api/admin/proxy/available?day=${encodeURIComponent(selectedDay)}&period=${period}&date=${encodeURIComponent(
        date
      )}&absent_teacher_id=${encodeURIComponent(absentId)}`
    )
      .then((res) => {
        const avail = (res.availableTeachers || []).filter((t) => String(t.id) !== String(absentId));
        setAvailableTeachers(avail);
        setAbsentSchedule(res.absentSchedule || []);
        if (avail.length > 0) setSubstituteId(String(avail[0].id));
        else setSubstituteId('');

        const matchingSlot = (res.absentSchedule || []).find((s) => Number(s.period_number) === Number(period));
        if (matchingSlot) setClassGrade(matchingSlot.class_grade);
      })
      .catch(() => setAvailableTeachers([]));
  }, [absentId, period, date, selectedDay]);

  const handleAssign = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setAlertInfo(null);
    setSentConfirmed(false);
    try {
      const res = await apiRequest('/api/admin/proxy/assign', {
        method: 'POST',
        body: JSON.stringify({
          date,
          period_number: Number(period),
          class_grade: classGrade,
          absent_teacher_id: Number(absentId),
          substitute_teacher_id: Number(substituteId),
          lang,
        }),
      });
      const autoSent = res.notification?.smsStatus === 'SENT_VIA_SMS_GATEWAY';
      setSentConfirmed(autoSent);
      setStatusMsg(
        autoSent
          ? lang === 'hi'
            ? 'प्रॉक्सी आवंटित हो गई और एसएमएस सफलतापूर्वक भेजा गया।'
            : 'Proxy assigned and SMS sent successfully.'
          : lang === 'hi'
          ? 'प्रॉक्सी आवंटित हो गई। शिक्षक को संदेश भेजने के लिए नीचे क्लिक करें।'
          : 'Proxy assigned. Click a send button below to message the teacher.'
      );
      if (res.notification) setAlertInfo(res.notification);
      loadLogs();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  const handleDelete = async (id) => {
    await apiRequest(`/api/admin/proxy/${id}`, { method: 'DELETE' });
    loadLogs();
  };

  return (
    <div>
      <div className="no-print" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
        <div>
          <h2 className="section-title" style={{ marginBottom: 0 }}>
            {lang === 'hi' ? '1-क्लिक स्मार्ट प्रॉक्सी / वैकल्पिक व्यवस्था' : '1-Click Smart Proxy Manager'}
          </h2>
          <p className="section-subtitle" style={{ marginBottom: 0 }}>
            {lang === 'hi'
              ? `दिनांक ${date} (${selectedDay}) के लिए खाली कालखंड वाले शिक्षक स्वतः सूचीबद्ध हैं।`
              : `Auto-lists free teachers from the timetable for ${date} (${selectedDay}).`}
          </p>
        </div>
        <button type="button" className="btn btn-outline" onClick={() => window.print()}>
          🖨️ {lang === 'hi' ? 'दैनिक प्रॉक्सी शीट प्रिंट करें' : 'Print Daily Proxy Sheet'}
        </button>
      </div>

      <div className="card no-print" style={{ marginBottom: '1.25rem' }}>
        <form onSubmit={handleAssign}>
          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">{lang === 'hi' ? 'दिनांक' : 'Date'}</label>
              <input
                type="date"
                className="form-control"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">{lang === 'hi' ? 'अनुपस्थित शिक्षक' : 'Absent Teacher'}</label>
              <select
                className="form-control"
                value={absentId}
                onChange={(e) => setAbsentId(e.target.value)}
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.subject})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {absentSchedule.length > 0 && (
            <div style={{ marginBottom: '0.9rem', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              <strong>{lang === 'hi' ? `${selectedDay} की समय-सारणी:` : `${selectedDay} Schedule:`}</strong>{' '}
              {absentSchedule.map((s) => `P${s.period_number}: ${s.class_grade} (${s.subject})`).join(' | ')}
            </div>
          )}

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">{lang === 'hi' ? 'कालखंड (Period)' : 'Period'}</label>
              <select
                className="form-control"
                value={period}
                onChange={(e) => setPeriod(Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((p) => (
                  <option key={p} value={p}>Period {p}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">{lang === 'hi' ? 'कक्षा' : 'Class'}</label>
              <input
                className="form-control"
                value={classGrade}
                onChange={(e) => setClassGrade(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              {lang === 'hi' ? 'उपलब्ध (खाली) वैकल्पिक शिक्षक' : 'Available (Free) Substitute Teacher'}
            </label>
            <select
              className="form-control"
              value={substituteId}
              onChange={(e) => setSubstituteId(e.target.value)}
              required
            >
              {availableTeachers.length === 0 ? (
                <option value="">No free teachers in Period {period}</option>
              ) : (
                availableTeachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.subject})
                  </option>
                ))
              )}
            </select>
          </div>

          {statusMsg && <p style={{ color: 'var(--primary)', fontWeight: 600 }}>{statusMsg}</p>}

          {alertInfo && (
            <div className="notice-item" style={{ marginBottom: '0.9rem', borderLeftColor: sentConfirmed ? 'var(--success)' : 'var(--accent)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.4rem' }}>
                <strong>📱 {lang === 'hi' ? 'शिक्षक मोबाइल संदेश अलर्ट' : 'Teacher Mobile Alert'}</strong>
                <span className={`badge ${sentConfirmed ? 'badge-success' : 'badge-info'}`}>
                  {sentConfirmed
                    ? lang === 'hi'
                      ? '✓ संदेश भेजा गया'
                      : '✓ Message Sent'
                    : lang === 'hi'
                    ? 'भेजना शेष'
                    : 'Pending Send'}
                </span>
              </div>
              <p style={{ margin: '0 0 0.6rem', fontSize: '0.9rem' }}>{alertInfo.message}</p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <a
                  href={alertInfo.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setSentConfirmed(true);
                    setStatusMsg(lang === 'hi' ? 'प्रॉक्सी संदेश सफलतापूर्वक भेजा गया!' : 'Proxy message sent successfully!');
                  }}
                >
                  📲 {lang === 'hi' ? 'व्हाट्सएप संदेश भेजें ↗' : 'Send WhatsApp Alert ↗'}
                </a>
                <a
                  href={alertInfo.smsUrl}
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setSentConfirmed(true);
                    setStatusMsg(lang === 'hi' ? 'प्रॉक्सी एसएमएस सफलतापूर्वक भेजा गया!' : 'Proxy SMS sent successfully!');
                  }}
                >
                  💬 {lang === 'hi' ? 'मोबाइल एसएमएस भेजें' : 'Send Mobile SMS'}
                </a>
              </div>
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={!substituteId}>
            ✓ {lang === 'hi' ? '1-क्लिक प्रॉक्सी आवंटित करें' : 'Assign Proxy'}
          </button>
        </form>
      </div>

      {/* Printable Daily Proxy Table */}
      <div className="card">
        <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
          PM SHRI GGHS Dabra — {lang === 'hi' ? `दैनिक प्रॉक्सी शीट (${date})` : `Daily Proxy Sheet (${date})`}
        </h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Period</th>
                <th>Class</th>
                <th>Absent Teacher</th>
                <th>Substitute Teacher</th>
                <th className="no-print">Action</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ color: 'var(--text-muted)' }}>
                    {lang === 'hi' ? 'इस तिथि के लिए कोई प्रॉक्सी दर्ज नहीं है।' : 'No proxy logs for this date.'}
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td><strong>P{log.period_number}</strong></td>
                    <td>{log.class_grade}</td>
                    <td>{log.absent_teacher_name}</td>
                    <td><strong>{log.substitute_teacher_name}</strong> ({log.substitute_subject})</td>
                    <td className="no-print" style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      {(() => {
                        const dateStr = String(log.date).slice(0, 10);
                        const msgText =
                          lang === 'hi'
                            ? `पीएम श्री शा.क.उ.मा.वि. डबरा — प्रॉक्सी सूचना: आदरणीय ${log.substitute_teacher_name}, कृपया दिनांक ${dateStr} को कालखंड ${log.period_number} में कक्षा ${log.class_grade} का अध्यापन करें, क्योंकि ${log.absent_teacher_name} आज अनुपलब्ध हैं।`
                            : `PM SHRI GGHS Dabra — Proxy Alert: Dear ${log.substitute_teacher_name}, please teach Class ${log.class_grade} in Period ${log.period_number} on ${dateStr} because ${log.absent_teacher_name} is unavailable today.`;
                        const digits = (log.substitute_phone || '').replace(/\D/g, '');
                        const waDigits = digits.length === 10 ? `91${digits}` : digits;
                        return (
                          <>
                            <a
                              href={waDigits ? `https://wa.me/${waDigits}?text=${encodeURIComponent(msgText)}` : `https://wa.me/?text=${encodeURIComponent(msgText)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-outline btn-sm"
                            >
                              WhatsApp ↗
                            </a>
                            <a
                              href={digits ? `sms:${digits}?body=${encodeURIComponent(msgText)}` : `sms:?body=${encodeURIComponent(msgText)}`}
                              className="btn btn-outline btn-sm"
                            >
                              SMS
                            </a>
                          </>
                        );
                      })()}
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleDelete(log.id)}
                      >
                        Remove
                      </button>
                    </td>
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
