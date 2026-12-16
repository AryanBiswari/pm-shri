import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api';
import { useLanguage } from '../../context/LanguageContext';
import PasswordInput from '../common/PasswordInput';

export default function UserManager({ currentUser }) {
  const { lang } = useLanguage();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'TEACHER',
    subject: '',
    qualification: '',
    is_epatrika_editor: false,
    is_staff_editor: false,
  });
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    subject: '',
    qualification: '',
    is_epatrika_editor: false,
    is_staff_editor: false,
  });
  const [msg, setMsg] = useState('');

  const loadUsers = () => {
    apiRequest('/api/admin/users')
      .then((res) => setUsers(res.users || []))
      .catch(() => setUsers([]));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await apiRequest('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setForm({ name: '', email: '', phone: '', password: '', role: 'TEACHER', subject: '', qualification: '', is_epatrika_editor: false, is_staff_editor: false });
      setMsg(lang === 'hi' ? 'नया उपयोगकर्ता जोड़ा गया।' : 'User created successfully.');
      loadUsers();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const openEdit = (u) => {
    setMsg('');
    setEditingUser(u);
    setEditForm({
      name: u.name || '',
      email: u.email || '',
      phone: u.phone || '',
      password: '',
      subject: u.subject || '',
      qualification: u.qualification || '',
      is_epatrika_editor: Boolean(u.is_epatrika_editor),
      is_staff_editor: Boolean(u.is_staff_editor),
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const payload = {
        name: editForm.name,
        email: editForm.email,
        phone: editForm.phone,
        subject: editForm.subject,
        qualification: editForm.qualification,
        is_epatrika_editor: editForm.is_epatrika_editor,
        is_staff_editor: editForm.is_staff_editor,
      };
      if (editForm.password.trim()) {
        payload.password = editForm.password.trim();
      }
      await apiRequest(`/api/admin/users/${editingUser.id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setEditingUser(null);
      setMsg(lang === 'hi' ? 'उपयोगकर्ता विवरण अपडेट हो गया।' : 'User details updated successfully.');
      loadUsers();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const handleToggleActive = async (u) => {
    await apiRequest(`/api/admin/users/${u.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ active: !u.active }),
    });
    loadUsers();
  };

  const handleRoleChange = async (u, role) => {
    await apiRequest(`/api/admin/users/${u.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
    loadUsers();
  };

  const handleToggleStaffEditor = async (u) => {
    await apiRequest(`/api/admin/users/${u.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ is_staff_editor: !u.is_staff_editor }),
    });
    loadUsers();
  };

  const handleDelete = async (u) => {
    try {
      await apiRequest(`/api/admin/users/${u.id}`, { method: 'DELETE' });
      loadUsers();
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <div>
      <h2 className="section-title">
        {lang === 'hi' ? 'उपयोगकर्ता एवं भूमिका प्रबंधन (Admin)' : 'User & Role Management (Admin)'}
      </h2>
      <p className="section-subtitle">
        {lang === 'hi'
          ? 'सभी स्टाफ व एडमिन खातों के ईमेल, पासवर्ड, भूमिका और स्थिति को प्रबंधित करें।'
          : 'Create accounts, change emails & passwords for any user, update roles, or disable/remove accounts.'}
      </p>

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>Add New User</h3>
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
              <PasswordInput
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Role *</label>
              <select className="form-control" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="ADMIN">ADMIN</option>
                <option value="PRINCIPAL">PRINCIPAL</option>
                <option value="VICE_PRINCIPAL">VICE_PRINCIPAL</option>
                <option value="TEACHER">TEACHER</option>
                <option value="COMPUTER_OPERATOR">COMPUTER_OPERATOR</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Mobile / WhatsApp No.</label>
              <input className="form-control" placeholder="9876543210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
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
              <label className="form-label">E-Patrika Editor?</label>
              <select className="form-control" value={String(form.is_epatrika_editor)} onChange={(e) => setForm({ ...form, is_epatrika_editor: e.target.value === 'true' })}>
                <option value="false">No</option>
                <option value="true">Yes</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Staff Directory Editor?</label>
              <select className="form-control" value={String(form.is_staff_editor)} onChange={(e) => setForm({ ...form, is_staff_editor: e.target.value === 'true' })}>
                <option value="false">No</option>
                <option value="true">Yes</option>
              </select>
            </div>
          </div>
          {msg && <p style={{ color: 'var(--primary)', fontWeight: 600 }}>{msg}</p>}
          <button type="submit" className="btn btn-primary">Create User</button>
        </form>
      </div>

      {/* Edit Email / Password / Profile Modal */}
      {editingUser && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setEditingUser(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <h3 style={{ margin: 0, color: 'var(--primary)' }}>
                Edit Account — {editingUser.name} ({editingUser.role})
              </h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditingUser(null)}>✕</button>
            </div>
            <form onSubmit={handleSaveEdit}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-control" required value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input type="email" className="form-control" required value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Mobile / WhatsApp Number</label>
                <input className="form-control" placeholder="10-digit mobile number" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">New Password (leave blank to keep current password)</label>
                <PasswordInput
                  placeholder="Enter new password..."
                  value={editForm.password}
                  onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                />
              </div>
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Subject / Department</label>
                  <input className="form-control" value={editForm.subject} onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Qualification (योग्यता)</label>
                  <input className="form-control" placeholder="e.g. Ph.D., M.A., B.Ed." value={editForm.qualification} onChange={(e) => setEditForm({ ...editForm, qualification: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">E-Patrika Editor?</label>
                  <select className="form-control" value={String(editForm.is_epatrika_editor)} onChange={(e) => setEditForm({ ...editForm, is_epatrika_editor: e.target.value === 'true' })}>
                    <option value="false">No</option>
                    <option value="true">Yes</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Staff Directory Editor?</label>
                  <select className="form-control" value={String(editForm.is_staff_editor)} onChange={(e) => setEditForm({ ...editForm, is_staff_editor: e.target.value === 'true' })}>
                    <option value="false">No</option>
                    <option value="true">Yes</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button type="submit" className="btn btn-primary">Save Changes</button>
                <button type="button" className="btn btn-outline" onClick={() => setEditingUser(null)}>Cancel</button>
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
                <th>Name</th>
                <th>Email</th>
                <th>Mobile</th>
                <th>Role</th>
                <th>Subject</th>
                <th>Qualification</th>
                <th>Staff Directory</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
                  <td>{u.phone || '—'}</td>
                  <td>
                    <select
                      className="form-control"
                      style={{ minHeight: '36px', fontSize: '0.85rem' }}
                      value={u.role}
                      disabled={u.id === currentUser.id}
                      onChange={(e) => handleRoleChange(u, e.target.value)}
                    >
                      <option value="ADMIN">ADMIN</option>
                      <option value="PRINCIPAL">PRINCIPAL</option>
                      <option value="VICE_PRINCIPAL">VICE_PRINCIPAL</option>
                      <option value="TEACHER">TEACHER</option>
                      <option value="COMPUTER_OPERATOR">COMPUTER_OPERATOR</option>
                    </select>
                  </td>
                  <td>{u.subject || '—'}</td>
                  <td>{u.qualification || <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Default</span>}</td>
                  <td>
                    {u.role === 'ADMIN' ? (
                      <span className="badge badge-info">Always</span>
                    ) : (
                      <button
                        type="button"
                        className={`btn btn-sm ${u.is_staff_editor ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => handleToggleStaffEditor(u)}
                        title={u.is_staff_editor ? 'Click to revoke Staff Directory edit right' : 'Click to grant Staff Directory edit right'}
                      >
                        {u.is_staff_editor ? 'Allowed ✓' : 'Grant Right'}
                      </button>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${u.active ? 'badge-success' : 'badge-urgent'}`}>
                      {u.active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(u)}>
                      Edit Details
                    </button>
                    {u.id !== currentUser.id && (
                      <>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => handleToggleActive(u)}>
                          {u.active ? 'Disable' : 'Enable'}
                        </button>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => handleDelete(u)}>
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
