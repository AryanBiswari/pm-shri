import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api';
import { useLanguage } from '../../context/LanguageContext';
import PasswordInput from '../common/PasswordInput';

const STAFF_ROLES = ['PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'COMPUTER_OPERATOR'];

export default function StaffDirectoryManager({ currentUser }) {
  const { lang } = useLanguage();
  const [staff, setStaff] = useState([]);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'TEACHER',
    subject: '',
    qualification: '',
  });
  const [editingMember, setEditingMember] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    phone: '',
    role: 'TEACHER',
    subject: '',
    qualification: '',
  });

  const loadStaff = () => {
    apiRequest('/api/admin/staff-directory')
      .then((res) => setStaff(res.staff || []))
      .catch(() => setStaff([]));
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await apiRequest('/api/admin/staff-directory', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        role: 'TEACHER',
        subject: '',
        qualification: '',
      });
      setMsg(lang === 'hi' ? 'स्टाफ़ सदस्य सफलतापूर्वक जोड़ा गया।' : 'Staff member added successfully.');
      loadStaff();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const openEdit = (member) => {
    setMsg('');
    setEditingMember(member);
    setEditForm({
      name: member.name || '',
      phone: member.phone || '',
      role: member.role || 'TEACHER',
      subject: member.subject || '',
      qualification: member.qualification || '',
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await apiRequest(`/api/admin/staff-directory/${editingMember.id}`, {
        method: 'PATCH',
        body: JSON.stringify(editForm),
      });
      setEditingMember(null);
      setMsg(lang === 'hi' ? 'स्टाफ़ विवरण अपडेट हो गया।' : 'Staff details updated successfully.');
      loadStaff();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const handleToggleActive = async (member) => {
    setMsg('');
    try {
      await apiRequest(`/api/admin/staff-directory/${member.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ active: !member.active }),
      });
      loadStaff();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const handleDelete = async (member) => {
    setMsg('');
    try {
      await apiRequest(`/api/admin/staff-directory/${member.id}`, {
        method: 'DELETE',
      });
      loadStaff();
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <div>
      <h2 className="section-title">
        {lang === 'hi' ? 'शिक्षक एवं प्रशासनिक स्टाफ़ सूची प्रबंधन' : 'Faculty & Staff Directory Management'}
      </h2>
      <p className="section-subtitle">
        {lang === 'hi'
          ? 'सार्वजनिक "शिक्षक एवं प्रशासनिक स्टाफ़ सूची" अनुभाग में दिखने वाले स्टाफ़ का नाम, पद, विषय और योग्यता यहाँ से जोड़ें या बदलें।'
          : 'Add, update, or hide faculty and staff entries shown on the public Faculty & Staff Directory.'}
      </p>

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
          {lang === 'hi' ? 'नया स्टाफ़ सदस्य जोड़ें' : 'Add Faculty / Staff Member'}
        </h3>
        <form onSubmit={handleCreate}>
          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-control" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input type="email" className="form-control" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Password *</label>
              <PasswordInput required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Role *</label>
              <select className="form-control" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {STAFF_ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Subject / Department</label>
              <input className="form-control" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Qualification (योग्यता)</label>
              <input className="form-control" placeholder="e.g. M.Sc., B.Ed." value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Mobile / WhatsApp No.</label>
              <input className="form-control" placeholder="9876543210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          {msg && <p style={{ color: 'var(--primary)', fontWeight: 600 }}>{msg}</p>}
          <button type="submit" className="btn btn-primary">
            {lang === 'hi' ? 'स्टाफ़ जोड़ें' : 'Add Staff Member'}
          </button>
        </form>
      </div>

      {editingMember && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setEditingMember(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <h3 style={{ margin: 0, color: 'var(--primary)' }}>
                {lang === 'hi' ? 'स्टाफ़ विवरण संपादित करें' : 'Edit Staff Details'} — {editingMember.name}
              </h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditingMember(null)}>✕</button>
            </div>
            <form onSubmit={handleSaveEdit}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-control" required value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
              </div>
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Role *</label>
                  <select className="form-control" value={editForm.role} onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}>
                    {STAFF_ROLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Mobile / WhatsApp No.</label>
                  <input className="form-control" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Subject / Department</label>
                  <input className="form-control" value={editForm.subject} onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Qualification (योग्यता)</label>
                  <input className="form-control" value={editForm.qualification} onChange={(e) => setEditForm({ ...editForm, qualification: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button type="submit" className="btn btn-primary">Save Changes</button>
                <button type="button" className="btn btn-outline" onClick={() => setEditingMember(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>{lang === 'hi' ? 'नाम' : 'Name'}</th>
                <th>{lang === 'hi' ? 'पद' : 'Role'}</th>
                <th>{lang === 'hi' ? 'विषय' : 'Subject'}</th>
                <th>{lang === 'hi' ? 'योग्यता' : 'Qualification'}</th>
                <th>{lang === 'hi' ? 'स्थिति' : 'Status'}</th>
                <th>{lang === 'hi' ? 'कार्रवाई' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((m, idx) => (
                <tr key={m.id}>
                  <td>{idx + 1}</td>
                  <td><strong>{m.name}</strong></td>
                  <td><span className="badge badge-info">{m.role}</span></td>
                  <td>{m.subject || '—'}</td>
                  <td>{m.qualification || <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Default</span>}</td>
                  <td>
                    <span className={`badge ${m.active ? 'badge-success' : 'badge-urgent'}`}>
                      {m.active ? 'VISIBLE' : 'HIDDEN'}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(m)}>
                      Edit
                    </button>
                    {m.id !== currentUser.id && (
                      <>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => handleToggleActive(m)}>
                          {m.active ? 'Hide' : 'Show'}
                        </button>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => handleDelete(m)}>
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
