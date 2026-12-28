import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api';
import { useLanguage } from '../../context/LanguageContext';
import {
  ALL_PERMISSION_KEYS,
  PERMISSION_DEFINITIONS,
  PERMISSION_GROUPS,
  PERMISSION_PRESETS,
  countEnabledPermissions,
  createEmptyPermissions,
  formatRoleLabel,
  normalizePermissions,
} from '../../utils/permissions';
import PasswordInput from '../common/PasswordInput';

function PermissionMatrix({ value, onChange, lang }) {
  const perms = normalizePermissions(value);

  const toggle = (key) => {
    onChange({ ...perms, [key]: !perms[key] });
  };

  return (
    <div>
      <div className="perm-preset-row">
        {PERMISSION_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onChange({ ...preset.permissions })}
          >
            {lang === 'hi' ? preset.labelHi : preset.labelEn}
          </button>
        ))}
      </div>

      {PERMISSION_GROUPS.map((group) => {
        const items = PERMISSION_DEFINITIONS.filter((p) => p.group === group.key);
        return (
          <div key={group.key}>
            <div className="perm-group-title">
              {lang === 'hi' ? group.labelHi : group.labelEn}
            </div>
            <div className="perm-grid">
              {items.map((perm) => {
                const enabled = Boolean(perms[perm.key]);
                return (
                  <label
                    key={perm.key}
                    className={`perm-toggle-card ${enabled ? 'enabled' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={() => toggle(perm.key)}
                    />
                    <span>
                      <span className="perm-toggle-title">
                        {perm.icon} {lang === 'hi' ? perm.labelHi : perm.labelEn}
                      </span>
                      <span className="perm-toggle-desc">
                        {lang === 'hi' ? perm.descHi : perm.descEn}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function UserManager({ currentUser }) {
  const { lang } = useLanguage();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'ADMIN',
    subject: '',
    qualification: '',
    is_epatrika_editor: false,
    is_staff_editor: false,
    admin_permissions: createEmptyPermissions(),
  });
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'TEACHER',
    password: '',
    subject: '',
    qualification: '',
    is_epatrika_editor: false,
    is_staff_editor: false,
    admin_permissions: createEmptyPermissions(),
  });
  const [powerUser, setPowerUser] = useState(null);
  const [powerDraft, setPowerDraft] = useState(createEmptyPermissions());
  const [savingPowers, setSavingPowers] = useState(false);
  const [msg, setMsg] = useState('');
  const [isError, setIsError] = useState(false);

  const loadUsers = () => {
    apiRequest('/api/admin/users')
      .then((res) => setUsers(res.users || []))
      .catch(() => setUsers([]));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const flash = (text, err = false) => {
    setMsg(text);
    setIsError(err);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    flash('');
    try {
      await apiRequest('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        role: 'ADMIN',
        subject: '',
        qualification: '',
        is_epatrika_editor: false,
        is_staff_editor: false,
        admin_permissions: createEmptyPermissions(),
      });
      flash(lang === 'hi' ? 'नया खाता सफलतापूर्वक बन गया।' : 'Account created successfully.');
      loadUsers();
    } catch (err) {
      flash(err.message, true);
    }
  };

  const openEdit = (u) => {
    flash('');
    setEditingUser(u);
    setEditForm({
      name: u.name || '',
      email: u.email || '',
      phone: u.phone || '',
      role: u.role,
      password: '',
      subject: u.subject || '',
      qualification: u.qualification || '',
      is_epatrika_editor: Boolean(u.is_epatrika_editor),
      is_staff_editor: Boolean(u.is_staff_editor),
      admin_permissions: normalizePermissions(u.admin_permissions),
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    flash('');
    try {
      const payload = {
        name: editForm.name,
        email: editForm.email,
        phone: editForm.phone,
        role: editForm.role,
        subject: editForm.subject,
        qualification: editForm.qualification,
        is_epatrika_editor: editForm.is_epatrika_editor,
        is_staff_editor: editForm.is_staff_editor,
        admin_permissions: editForm.admin_permissions,
      };
      if (editForm.password.trim()) {
        payload.password = editForm.password.trim();
      }
      await apiRequest(`/api/admin/users/${editingUser.id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setEditingUser(null);
      flash(lang === 'hi' ? 'खाता विवरण अपडेट हो गया।' : 'Account details updated successfully.');
      loadUsers();
    } catch (err) {
      flash(err.message, true);
    }
  };

  const openPowerModal = (u) => {
    flash('');
    setPowerUser(u);
    setPowerDraft(normalizePermissions(u.admin_permissions));
  };

  const handleSavePowers = async () => {
    if (!powerUser) return;
    setSavingPowers(true);
    try {
      await apiRequest(`/api/admin/users/${powerUser.id}/permissions`, {
        method: 'PATCH',
        body: JSON.stringify({ permissions: powerDraft, replaceAll: true }),
      });
      const count = countEnabledPermissions(powerDraft);
      flash(
        lang === 'hi'
          ? `${powerUser.name} के अधिकार अपडेट हो गए (${count}/${ALL_PERMISSION_KEYS.length} सक्रिय)।`
          : `Updated powers for ${powerUser.name} (${count}/${ALL_PERMISSION_KEYS.length} enabled).`
      );
      setPowerUser(null);
      loadUsers();
    } catch (err) {
      flash(err.message, true);
    } finally {
      setSavingPowers(false);
    }
  };

  const handleToggleActive = async (u) => {
    try {
      await apiRequest(`/api/admin/users/${u.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ active: !u.active }),
      });
      loadUsers();
    } catch (err) {
      flash(err.message, true);
    }
  };

  const handleRoleChange = async (u, role) => {
    try {
      await apiRequest(`/api/admin/users/${u.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      loadUsers();
    } catch (err) {
      flash(err.message, true);
    }
  };

  const handleToggleStaffEditor = async (u) => {
    try {
      await apiRequest(`/api/admin/users/${u.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ is_staff_editor: !u.is_staff_editor }),
      });
      loadUsers();
    } catch (err) {
      flash(err.message, true);
    }
  };

  const handleDelete = async (u) => {
    try {
      await apiRequest(`/api/admin/users/${u.id}`, { method: 'DELETE' });
      loadUsers();
    } catch (err) {
      flash(err.message, true);
    }
  };

  const superAdmins = users.filter((u) => u.role === 'SUPER_ADMIN');
  const normalAdmins = users.filter((u) => u.role === 'ADMIN');

  return (
    <div>
      <h2 className="section-title">
        👑 {lang === 'hi' ? 'सुपर एडमिन — उपयोगकर्ता एवं अधिकार नियंत्रण' : 'Super Admin — Admins & Permissions Control'}
      </h2>
      <p className="section-subtitle">
        {lang === 'hi'
          ? 'सुपर एडमिन पूरी वेबसाइट नियंत्रित करता है और प्रत्येक नॉर्मल एडमिन को अलग-अलग वेबसाइट भाग बदलने की शक्ति दे या वापस ले सकता है।'
          : 'Super Admin controls the entire website and can grant or revoke specific website powers for each Normal Admin individually.'}
      </p>

      {/* Summary Strip */}
      <div className="grid grid-3" style={{ marginBottom: '1.25rem' }}>
        <div className="stat-card" style={{ borderTopColor: '#d97706' }}>
          <div className="stat-value" style={{ color: '#b45309' }}>{superAdmins.length}</div>
          <div className="stat-label">{lang === 'hi' ? 'सुपर एडमिन (पूर्ण शक्ति)' : 'Super Admin (Full Control)'}</div>
        </div>
        <div className="stat-card" style={{ borderTopColor: 'var(--primary)' }}>
          <div className="stat-value">{normalAdmins.length}</div>
          <div className="stat-label">{lang === 'hi' ? 'सामान्य एडमिन (प्रदत्त अधिकार)' : 'Normal Admins (Delegated)'}</div>
        </div>
        <div className="stat-card" style={{ borderTopColor: '#16a34a' }}>
          <div className="stat-value" style={{ color: '#15803d' }}>{users.length}</div>
          <div className="stat-label">{lang === 'hi' ? 'कुल खाते' : 'Total Accounts'}</div>
        </div>
      </div>

      {/* Dedicated Normal Admins Quick Card */}
      {normalAdmins.length > 0 && (
        <div className="card" style={{ marginBottom: '1.25rem', borderLeft: '4px solid var(--primary)' }}>
          <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
            🛡️ {lang === 'hi' ? 'नॉर्मल एडमिन एवं उनकी वेबसाइट शक्तियाँ' : 'Normal Admins & Granted Website Powers'}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {normalAdmins.map((na) => {
              const count = countEnabledPermissions(na.admin_permissions);
              const perms = normalizePermissions(na.admin_permissions);
              const enabledLabels = PERMISSION_DEFINITIONS
                .filter((p) => perms[p.key])
                .map((p) => `${p.icon} ${lang === 'hi' ? p.labelHi : p.labelEn}`);
              return (
                <div
                  key={na.id}
                  style={{
                    padding: '0.85rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border)',
                    background: 'var(--surface-muted)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                  }}
                >
                  <div style={{ flex: 1, minWidth: '240px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <strong>{na.name}</strong>
                      <span className="role-badge-normal">
                        {lang === 'hi' ? 'सामान्य एडमिन' : 'Normal Admin'} ({count}/{ALL_PERMISSION_KEYS.length})
                      </span>
                      {!na.active && <span className="badge badge-urgent">INACTIVE</span>}
                    </div>
                    <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                      {na.email}
                    </div>
                    <div className="power-chip-list" style={{ marginTop: '0.45rem' }}>
                      {enabledLabels.length > 0 ? (
                        enabledLabels.map((label) => (
                          <span key={label} className="power-chip active">✓ {label}</span>
                        ))
                      ) : (
                        <span className="power-chip locked">
                          {lang === 'hi' ? 'अभी कोई अधिकार चालू नहीं है' : 'No website powers enabled yet'}
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => openPowerModal(na)}>
                      ⚡ {lang === 'hi' ? 'अधिकार बदलें' : 'Manage Powers'}
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(na)}>
                      {lang === 'hi' ? 'ईमेल/पासवर्ड बदलें' : 'Edit Account'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {msg && (
        <div
          className="card"
          style={{
            marginBottom: '1rem',
            borderColor: isError ? 'var(--danger)' : '#16a34a',
            color: isError ? 'var(--danger)' : '#15803d',
            fontWeight: 600,
          }}
        >
          {msg}
        </div>
      )}

      {/* Create New User / Admin */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
          {lang === 'hi' ? 'नया एडमिन या स्टाफ़ खाता बनाएं' : 'Create New Admin or Staff Account'}
        </h3>
        <form onSubmit={handleCreate}>
          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">{lang === 'hi' ? 'पूरा नाम *' : 'Full Name *'}</label>
              <input className="form-control" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">{lang === 'hi' ? 'ईमेल *' : 'Email *'}</label>
              <input type="email" className="form-control" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">{lang === 'hi' ? 'पासवर्ड *' : 'Password *'}</label>
              <PasswordInput
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">{lang === 'hi' ? 'भूमिका (Role) *' : 'Role *'}</label>
              <select className="form-control" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="ADMIN">{formatRoleLabel('ADMIN', lang)}</option>
                <option value="SUPER_ADMIN">{formatRoleLabel('SUPER_ADMIN', lang)}</option>
                <option value="PRINCIPAL">{formatRoleLabel('PRINCIPAL', lang)}</option>
                <option value="VICE_PRINCIPAL">{formatRoleLabel('VICE_PRINCIPAL', lang)}</option>
                <option value="TEACHER">{formatRoleLabel('TEACHER', lang)}</option>
                <option value="COMPUTER_OPERATOR">{formatRoleLabel('COMPUTER_OPERATOR', lang)}</option>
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
            {form.role !== 'SUPER_ADMIN' && form.role !== 'ADMIN' && (
              <>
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
              </>
            )}
          </div>

          {form.role === 'ADMIN' && (
            <div style={{ marginTop: '0.5rem', marginBottom: '1rem', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--surface-muted)' }}>
              <strong style={{ display: 'block', marginBottom: '0.3rem', color: 'var(--primary)' }}>
                ⚡ {lang === 'hi'
                  ? 'इस नॉर्मल एडमिन को कौन से वेबसाइट अधिकार देने हैं?'
                  : 'Select Website Powers for this Normal Admin'}
              </strong>
              <p style={{ margin: '0 0 0.75rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {lang === 'hi'
                  ? 'बाद में भी आप कभी भी इन अधिकारों को चालू या बंद कर सकते हैं।'
                  : 'You can grant or revoke any of these powers at any time later.'}
              </p>
              <PermissionMatrix
                value={form.admin_permissions}
                onChange={(next) => setForm({ ...form, admin_permissions: next })}
                lang={lang}
              />
            </div>
          )}

          {form.role === 'SUPER_ADMIN' && (
            <p style={{ fontSize: '0.84rem', color: '#b45309', fontWeight: 600 }}>
              ⚠️ {lang === 'hi'
                ? 'सुपर एडमिन को पूरी वेबसाइट, सभी उपयोगकर्ताओं और अधिकार प्रबंधन पर पूर्ण नियंत्रण मिलेगा।'
                : 'Super Admin receives unrestricted control over the entire website, all users, and permission delegation.'}
            </p>
          )}

          <button type="submit" className="btn btn-primary">
            {lang === 'hi' ? 'खाता बनाएं' : 'Create Account'}
          </button>
        </form>
      </div>

      {/* Manage Normal Admin Powers Modal */}
      {powerUser && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setPowerUser(null)}>
          <div className="modal-box modal-box-wide" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', gap: '0.5rem' }}>
              <div>
                <h3 style={{ margin: 0, color: 'var(--primary)' }}>
                  ⚡ {lang === 'hi' ? 'वेबसाइट अधिकार प्रबंधित करें' : 'Manage Website Powers'} — {powerUser.name}
                </h3>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {powerUser.email} • {countEnabledPermissions(powerDraft)}/{ALL_PERMISSION_KEYS.length}{' '}
                  {lang === 'hi' ? 'अधिकार चयनित' : 'powers selected'}
                </div>
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setPowerUser(null)}>✕</button>
            </div>

            <PermissionMatrix
              value={powerDraft}
              onChange={setPowerDraft}
              lang={lang}
            />

            <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end', marginTop: '1.15rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
              <button type="button" className="btn btn-outline" onClick={() => setPowerUser(null)}>
                {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button type="button" className="btn btn-primary" disabled={savingPowers} onClick={handleSavePowers}>
                {savingPowers
                  ? (lang === 'hi' ? 'सहेजा जा रहा है...' : 'Saving...')
                  : (lang === 'hi' ? 'अधिकार सहेजें' : 'Save Powers')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Email / Password / Profile Modal */}
      {editingUser && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setEditingUser(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <h3 style={{ margin: 0, color: 'var(--primary)' }}>
                Edit Account — {editingUser.name}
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
                <label className="form-label">Role</label>
                <select
                  className="form-control"
                  disabled={editingUser.id === currentUser.id}
                  value={editForm.role}
                  onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                >
                  <option value="SUPER_ADMIN">{formatRoleLabel('SUPER_ADMIN', lang)}</option>
                  <option value="ADMIN">{formatRoleLabel('ADMIN', lang)}</option>
                  <option value="PRINCIPAL">{formatRoleLabel('PRINCIPAL', lang)}</option>
                  <option value="VICE_PRINCIPAL">{formatRoleLabel('VICE_PRINCIPAL', lang)}</option>
                  <option value="TEACHER">{formatRoleLabel('TEACHER', lang)}</option>
                  <option value="COMPUTER_OPERATOR">{formatRoleLabel('COMPUTER_OPERATOR', lang)}</option>
                </select>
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
              {editForm.role !== 'SUPER_ADMIN' && editForm.role !== 'ADMIN' && (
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
              )}
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button type="submit" className="btn btn-primary">Save Changes</button>
                <button type="button" className="btn btn-outline" onClick={() => setEditingUser(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full Users Table */}
      <div className="card">
        <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
          {lang === 'hi' ? 'सभी खाते एवं भूमिकाएं' : 'All Accounts & Roles'}
        </h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Mobile</th>
                <th>Role</th>
                <th>Powers</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isSuper = u.role === 'SUPER_ADMIN';
                const isNormal = u.role === 'ADMIN';
                const count = countEnabledPermissions(u.admin_permissions);
                return (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.name}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {u.subject || '—'}
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td>{u.phone || '—'}</td>
                    <td>
                      <select
                        className="form-control"
                        style={{ minHeight: '36px', fontSize: '0.82rem', minWidth: '150px' }}
                        value={u.role}
                        disabled={u.id === currentUser.id}
                        onChange={(e) => handleRoleChange(u, e.target.value)}
                      >
                        <option value="SUPER_ADMIN">Super Admin</option>
                        <option value="ADMIN">Normal Admin</option>
                        <option value="PRINCIPAL">Principal</option>
                        <option value="VICE_PRINCIPAL">Vice Principal</option>
                        <option value="TEACHER">Teacher</option>
                        <option value="COMPUTER_OPERATOR">Computer Operator</option>
                      </select>
                    </td>
                    <td>
                      {isSuper ? (
                        <span className="role-badge-super">👑 All (Full)</span>
                      ) : isNormal ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => openPowerModal(u)}
                        >
                          ⚡ {count}/{ALL_PERMISSION_KEYS.length} {lang === 'hi' ? 'बदलें' : 'Edit'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className={`btn btn-sm ${u.is_staff_editor ? 'btn-primary' : 'btn-outline'}`}
                          onClick={() => handleToggleStaffEditor(u)}
                          title="Toggle Staff Directory edit right"
                        >
                          {u.is_staff_editor ? 'Staff Dir ✓' : 'Grant Staff Dir'}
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
                        Edit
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
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
