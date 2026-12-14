import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api';
import { useLanguage } from '../../context/LanguageContext';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8];
const CLASS_SUGGESTIONS = [
  '9th A',
  '9th B',
  '10th A',
  '10th B',
  '11th Sci',
  '11th Science',
  '11th Bio',
  '11th Arts',
  '12th Sci',
  '12th Science',
  '12th Bio',
  '12th Arts',
];

export default function TimetableManager() {
  const { lang } = useLanguage();
  const [teachers, setTeachers] = useState([]);
  const [slots, setSlots] = useState([]);
  const [filterTeacher, setFilterTeacher] = useState('ALL');
  const [filterDay, setFilterDay] = useState('ALL');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    teacher_id: '',
    day_of_week: 'Monday',
    period_number: 1,
    class_grade: '',
    subject: '',
  });
  const [msg, setMsg] = useState({ text: '', isError: false });
  const [saving, setSaving] = useState(false);

  const loadTeachers = () => {
    apiRequest('/api/admin/teachers')
      .then((res) => {
        const list = (res.teachers || []).filter((t) =>
          ['TEACHER', 'VICE_PRINCIPAL'].includes(t.role)
        );
        setTeachers(list);
        if (list.length > 0) {
          setForm((prev) =>
            prev.teacher_id
              ? prev
              : {
                  ...prev,
                  teacher_id: String(list[0].id),
                  subject: list[0].subject || '',
                }
          );
        }
      })
      .catch(() => setTeachers([]));
  };

  const loadSlots = (teacherVal = filterTeacher, dayVal = filterDay) => {
    const params = new URLSearchParams();
    if (teacherVal && teacherVal !== 'ALL') params.set('teacher_id', teacherVal);
    if (dayVal && dayVal !== 'ALL') params.set('day_of_week', dayVal);
    const qs = params.toString();
    apiRequest(`/api/admin/timetable${qs ? `?${qs}` : ''}`)
      .then((res) => setSlots(res.timetable || []))
      .catch(() => setSlots([]));
  };

  useEffect(() => {
    loadTeachers();
  }, []);

  useEffect(() => {
    loadSlots(filterTeacher, filterDay);
  }, [filterTeacher, filterDay]);

  const handleTeacherChange = (newTeacherId) => {
    const selected = teachers.find((t) => String(t.id) === String(newTeacherId));
    const prevSelected = teachers.find((t) => String(t.id) === String(form.teacher_id));
    setForm((prev) => {
      const shouldAutoFillSubject =
        !prev.subject.trim() || (prevSelected && prev.subject === (prevSelected.subject || ''));
      return {
        ...prev,
        teacher_id: newTeacherId,
        subject: shouldAutoFillSubject ? selected?.subject || '' : prev.subject,
      };
    });
  };

  const resetForm = () => {
    setEditingId(null);
    const defaultTeacher = teachers[0];
    setForm({
      teacher_id: defaultTeacher ? String(defaultTeacher.id) : '',
      day_of_week: 'Monday',
      period_number: 1,
      class_grade: '',
      subject: defaultTeacher?.subject || '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg({ text: '', isError: false });
    setSaving(true);
    try {
      const payload = {
        teacher_id: Number(form.teacher_id),
        day_of_week: form.day_of_week,
        period_number: Number(form.period_number),
        class_grade: form.class_grade.trim(),
        subject: form.subject.trim(),
      };

      if (editingId) {
        await apiRequest(`/api/admin/timetable/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setMsg({
          text: lang === 'hi' ? 'समय-सारणी स्लॉट अपडेट हो गया।' : 'Timetable slot updated successfully.',
          isError: false,
        });
      } else {
        await apiRequest('/api/admin/timetable', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setMsg({
          text: lang === 'hi' ? 'नया समय-सारणी स्लॉट जोड़ा गया।' : 'Timetable slot added successfully.',
          isError: false,
        });
      }
      resetForm();
      loadSlots();
    } catch (err) {
      setMsg({ text: err.message, isError: true });
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (slot) => {
    setMsg({ text: '', isError: false });
    setEditingId(slot.id);
    setForm({
      teacher_id: String(slot.teacher_id),
      day_of_week: slot.day_of_week,
      period_number: slot.period_number,
      class_grade: slot.class_grade,
      subject: slot.subject,
    });
  };

  const handleDelete = async (id) => {
    setMsg({ text: '', isError: false });
    try {
      await apiRequest(`/api/admin/timetable/${id}`, { method: 'DELETE' });
      if (editingId === id) resetForm();
      setMsg({
        text: lang === 'hi' ? 'समय-सारणी स्लॉट हटाया गया।' : 'Timetable slot deleted.',
        isError: false,
      });
      loadSlots();
    } catch (err) {
      setMsg({ text: err.message, isError: true });
    }
  };

  return (
    <div>
      <h2 className="section-title">
        {lang === 'hi' ? 'शिक्षक समय-सारणी प्रबंधन' : 'Teacher Timetable Manager'}
      </h2>
      <p className="section-subtitle">
        {lang === 'hi'
          ? 'सभी शिक्षकों के लिए दिन, कालखंड, कक्षा और विषय के अनुसार समय-सारणी बनाएं या संशोधित करें।'
          : 'Create, edit, and manage weekly class schedules for teachers. Updates sync with Smart Proxy & Public Timetable.'}
      </p>

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
          {editingId
            ? lang === 'hi' ? 'समय-सारणी स्लॉट संपादित करें' : 'Edit Timetable Slot'
            : lang === 'hi' ? 'नया समय-सारणी स्लॉट जोड़ें' : 'Assign Timetable Slot'}
        </h3>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">{lang === 'hi' ? 'शिक्षक चुनें *' : 'Teacher *'}</label>
              <select
                className="form-control"
                required
                value={form.teacher_id}
                onChange={(e) => handleTeacherChange(e.target.value)}
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} {t.subject ? `(${t.subject})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">{lang === 'hi' ? 'दिन *' : 'Day of Week *'}</label>
              <select
                className="form-control"
                value={form.day_of_week}
                onChange={(e) => setForm({ ...form, day_of_week: e.target.value })}
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">{lang === 'hi' ? 'कालखंड (Period) *' : 'Period *'}</label>
              <select
                className="form-control"
                value={form.period_number}
                onChange={(e) => setForm({ ...form, period_number: Number(e.target.value) })}
              >
                {PERIODS.map((p) => (
                  <option key={p} value={p}>
                    {lang === 'hi' ? `कालखंड ${p}` : `Period ${p}`}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">{lang === 'hi' ? 'कक्षा *' : 'Class / Grade *'}</label>
              <input
                className="form-control"
                list="timetable-class-list"
                required
                placeholder="e.g. 10th A, 12th Bio"
                value={form.class_grade}
                onChange={(e) => setForm({ ...form, class_grade: e.target.value })}
              />
              <datalist id="timetable-class-list">
                {CLASS_SUGGESTIONS.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div className="form-group">
              <label className="form-label">{lang === 'hi' ? 'विषय *' : 'Subject *'}</label>
              <input
                className="form-control"
                required
                placeholder="e.g. Mathematics, Physics"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
            </div>
          </div>

          {msg.text && (
            <p style={{ color: msg.isError ? 'var(--danger)' : 'var(--primary)', fontWeight: 600 }}>
              {msg.text}
            </p>
          )}

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button type="submit" className="btn btn-primary" disabled={saving || teachers.length === 0}>
              {saving
                ? lang === 'hi' ? 'सहेजा जा रहा है...' : 'Saving...'
                : editingId
                ? lang === 'hi' ? 'स्लॉट अपडेट करें' : 'Update Slot'
                : lang === 'hi' ? 'स्लॉट जोड़ें' : 'Add to Timetable'}
            </button>
            {editingId && (
              <button type="button" className="btn btn-outline" onClick={resetForm}>
                {lang === 'hi' ? 'रद्द करें' : 'Cancel Edit'}
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1rem',
          }}
        >
          <h3 style={{ margin: 0, color: 'var(--primary)' }}>
            {lang === 'hi' ? 'मौजूदा समय-सारणी' : 'Scheduled Classes'} ({slots.length})
          </h3>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <select
              className="form-control"
              style={{ minWidth: '180px' }}
              value={filterTeacher}
              onChange={(e) => setFilterTeacher(e.target.value)}
            >
              <option value="ALL">{lang === 'hi' ? 'सभी शिक्षक' : 'All Teachers'}</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <select
              className="form-control"
              style={{ minWidth: '150px' }}
              value={filterDay}
              onChange={(e) => setFilterDay(e.target.value)}
            >
              <option value="ALL">{lang === 'hi' ? 'सभी दिन' : 'All Days'}</option>
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{lang === 'hi' ? 'दिन' : 'Day'}</th>
                <th>{lang === 'hi' ? 'कालखंड' : 'Period'}</th>
                <th>{lang === 'hi' ? 'कक्षा' : 'Class'}</th>
                <th>{lang === 'hi' ? 'विषय' : 'Subject'}</th>
                <th>{lang === 'hi' ? 'शिक्षक' : 'Teacher'}</th>
                <th>{lang === 'hi' ? 'कार्रवाई' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {slots.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    {lang === 'hi' ? 'कोई समय-सारणी स्लॉट नहीं मिला।' : 'No timetable slots found.'}
                  </td>
                </tr>
              ) : (
                slots.map((slot) => (
                  <tr key={slot.id}>
                    <td><strong>{slot.day_of_week}</strong></td>
                    <td>Period {slot.period_number}</td>
                    <td>{slot.class_grade}</td>
                    <td>{slot.subject}</td>
                    <td>{slot.teacher_name}</td>
                    <td style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => startEdit(slot)}
                      >
                        {lang === 'hi' ? 'संपादित करें' : 'Edit'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleDelete(slot.id)}
                      >
                        {lang === 'hi' ? 'हटाएं' : 'Delete'}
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
