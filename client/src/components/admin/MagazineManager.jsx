import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest, clearAuthSession } from '../../utils/api';
import { useLanguage } from '../../context/LanguageContext';
import DEFAULT_MAGAZINE_CONTENT from '../../utils/defaultMagazine';
import PasswordInput from '../common/PasswordInput';

const SECTION_TABS = [
  { key: 'meta', labelEn: 'Cover & Meta', labelHi: 'कवर व परिचय' },
  { key: 'toc', labelEn: 'Contents (P2)', labelHi: 'विषय-सूची' },
  { key: 'principal', labelEn: 'Principal (P3)', labelHi: 'प्राचार्य संदेश' },
  { key: 'heritage', labelEn: 'Heritage & Stats (P4)', labelHi: 'इतिहास व आंकड़े' },
  { key: 'ict', labelEn: 'ICT Lab (P5)', labelHi: 'आईसीटी लैब' },
  { key: 'stem', labelEn: 'STEM Labs (P6)', labelHi: 'विज्ञान लैब' },
  { key: 'safetySports', labelEn: 'Safety & Sports (P7)', labelHi: 'सुरक्षा व खेल' },
  { key: 'toppers', labelEn: 'Toppers (P8)', labelHi: 'मेधावी छात्राएं' },
  { key: 'poetry', labelEn: 'Poetry (P9)', labelHi: 'काव्य कोना' },
  { key: 'innovation', labelEn: 'Science & Essay (P10)', labelHi: 'नवाचार व निबंध' },
  { key: 'scholarships', labelEn: 'Scholarships (P11)', labelHi: 'छात्रवृत्ति' },
  { key: 'customPages', labelEn: '➕ Pages & E-Patrika', labelHi: '➕ पृष्ठ व ई-पत्रिका' },
  { key: 'backCover', labelEn: 'Back Cover', labelHi: 'बैक कवर' },
  { key: 'powers', labelEn: '🔐 Powers & Transfer', labelHi: '🔐 अधिकार हस्तांतरण' },
];

function Field({ label, value, onChange, multiline = false, rows = 3 }) {
  return (
    <div className="form-group" style={{ marginBottom: '0.7rem' }}>
      <label className="form-label" style={{ fontSize: '0.82rem' }}>{label}</label>
      {multiline ? (
        <textarea
          className="form-control"
          rows={rows}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          type="text"
          className="form-control"
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}

function ImageField({ label, value, onChange, onUpload, uploading }) {
  return (
    <div className="form-group" style={{ marginBottom: '0.8rem' }}>
      <label className="form-label" style={{ fontSize: '0.82rem' }}>{label}</label>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
        <input
          type="text"
          className="form-control"
          style={{ flex: 1, minWidth: '220px' }}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
        <label className="btn btn-outline btn-sm" style={{ cursor: uploading ? 'wait' : 'pointer', margin: 0 }}>
          {uploading ? 'Uploading...' : 'Upload Photo'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onUpload(f);
              e.target.value = '';
            }}
          />
        </label>
      </div>
      {value && (
        <img
          src={value}
          alt={label}
          style={{ marginTop: '0.45rem', maxHeight: '90px', borderRadius: '8px', border: '1px solid var(--border)', objectFit: 'cover' }}
        />
      )}
    </div>
  );
}

export default function MagazineManager({ currentUser }) {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN';

  const [activeTab, setActiveTab] = useState('meta');
  const [content, setContent] = useState(DEFAULT_MAGAZINE_CONTENT);
  const [staff, setStaff] = useState([]);
  const [epatrikaEntries, setEpatrikaEntries] = useState([]);
  const [transferringEntryId, setTransferringEntryId] = useState(null);
  const [updatedMeta, setUpdatedMeta] = useState({ updatedAt: null, updatedBy: null });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState('');
  const [statusMsg, setStatusMsg] = useState({ text: '', isError: false });

  // Power Transfer states
  const [editorTargetId, setEditorTargetId] = useState('');
  const [revokeSelf, setRevokeSelf] = useState(false);
  const [superTargetId, setSuperTargetId] = useState('');
  const [superFallbackRole, setSuperFallbackRole] = useState('PRINCIPAL');
  const [superPassword, setSuperPassword] = useState('');
  const [superConfirmText, setSuperConfirmText] = useState('');
  const [transferring, setTransferring] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/admin/magazine');
      if (res?.content) {
        const merged = { ...DEFAULT_MAGAZINE_CONTENT };
        Object.keys(DEFAULT_MAGAZINE_CONTENT).forEach((k) => {
          if (k === 'customPages') {
            merged.customPages = Array.isArray(res.content.customPages) ? res.content.customPages : [];
          } else if (res.content[k] && typeof res.content[k] === 'object' && !Array.isArray(res.content[k])) {
            merged[k] = { ...DEFAULT_MAGAZINE_CONTENT[k], ...res.content[k] };
          }
        });
        setContent(merged);
      }
      setStaff(res?.staff || []);
      setEpatrikaEntries(res?.epatrikaEntries || []);
      setUpdatedMeta({ updatedAt: res?.updatedAt || null, updatedBy: res?.updatedBy || null });
    } catch (err) {
      setStatusMsg({ text: err.message, isError: true });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateField = (section, field, value) => {
    setContent((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const updateArrayItem = (section, arrayKey, index, field, value) => {
    setContent((prev) => {
      const arr = [...(prev[section][arrayKey] || [])];
      if (field === null) {
        arr[index] = value;
      } else {
        arr[index] = { ...arr[index], [field]: value };
      }
      return {
        ...prev,
        [section]: { ...prev[section], [arrayKey]: arr },
      };
    });
  };

  const handleUploadImage = async (section, field, file) => {
    const slotKey = `${section}.${field}`;
    setUploadingSlot(slotKey);
    setStatusMsg({ text: '', isError: false });
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await apiRequest('/api/admin/magazine/upload-image', { method: 'POST', body: fd });
      if (res?.url) {
        updateField(section, field, res.url);
        setStatusMsg({
          text: lang === 'hi' ? 'फ़ोटो अपलोड हो गई — अब "Save All Changes" पर क्लिक करें।' : 'Photo uploaded — click "Save All Changes" to publish.',
          isError: false,
        });
      }
    } catch (err) {
      setStatusMsg({ text: err.message, isError: true });
    } finally {
      setUploadingSlot('');
    }
  };

  const handleAddCustomPage = () => {
    const existing = Array.isArray(content.customPages) ? content.customPages : [];
    const nextNum = existing.length + 1;
    const blank = {
      id: `pg-${Date.now()}`,
      sectionEn: 'Student Feature',
      sectionHi: 'छात्रा रचना',
      badge: 'E-PATRIKA • SPECIAL',
      title: `New Magazine Page ${nextNum}`,
      subtitleHi: 'नई अतिरिक्त पृष्ठ सामग्री',
      layout: 'editorial',
      photo: '',
      body: '',
      bodyHi: '',
      author: '',
      accentColor: '#7b1e2b',
    };
    setContent((prev) => ({ ...prev, customPages: [...existing, blank] }));
    setStatusMsg({
      text: lang === 'hi'
        ? `नया पृष्ठ P${11 + nextNum} जोड़ा गया — सामग्री भरकर "Save All Changes" पर क्लिक करें।`
        : `Added Page P${11 + nextNum} — customize it below and click "Save All Changes" to publish.`,
      isError: false,
    });
  };

  const handleUpdateCustomPage = (index, field, value) => {
    setContent((prev) => {
      const arr = Array.isArray(prev.customPages) ? [...prev.customPages] : [];
      arr[index] = { ...arr[index], [field]: value };
      return { ...prev, customPages: arr };
    });
  };

  const handleMoveCustomPage = (index, direction) => {
    setContent((prev) => {
      const arr = Array.isArray(prev.customPages) ? [...prev.customPages] : [];
      const target = index + direction;
      if (target < 0 || target >= arr.length) return prev;
      [arr[index], arr[target]] = [arr[target], arr[index]];
      return { ...prev, customPages: arr };
    });
  };

  const handleRemoveCustomPage = (index) => {
    const pg = (content.customPages || [])[index];
    const ok = window.confirm(
      lang === 'hi'
        ? `क्या आप पृष्ठ "${pg?.title || index + 1}" हटाना चाहते हैं?`
        : `Remove custom page "${pg?.title || index + 1}" from the magazine?`
    );
    if (!ok) return;
    setContent((prev) => {
      const arr = Array.isArray(prev.customPages) ? [...prev.customPages] : [];
      arr.splice(index, 1);
      return { ...prev, customPages: arr };
    });
    setStatusMsg({
      text: lang === 'hi' ? 'पृष्ठ हटाया गया — बदलाव लागू करने हेतु "Save All Changes" दबाएं।' : 'Page removed — click "Save All Changes" to publish.',
      isError: false,
    });
  };

  const handleUploadCustomPageImage = async (index, file) => {
    const slotKey = `customPages.${index}.photo`;
    setUploadingSlot(slotKey);
    setStatusMsg({ text: '', isError: false });
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await apiRequest('/api/admin/magazine/upload-image', { method: 'POST', body: fd });
      if (res?.url) {
        handleUpdateCustomPage(index, 'photo', res.url);
        setStatusMsg({
          text: lang === 'hi' ? 'फ़ोटो अपलोड हो गई — अब "Save All Changes" पर क्लिक करें।' : 'Photo uploaded — click "Save All Changes" to publish.',
          isError: false,
        });
      }
    } catch (err) {
      setStatusMsg({ text: err.message, isError: true });
    } finally {
      setUploadingSlot('');
    }
  };

  const handleTransferEpatrikaEntry = async (entryId) => {
    setTransferringEntryId(entryId);
    setStatusMsg({ text: '', isError: false });
    try {
      const res = await apiRequest('/api/admin/magazine/transfer-epatrika', {
        method: 'POST',
        body: JSON.stringify({ entryId }),
      });
      if (res?.content) {
        const merged = { ...DEFAULT_MAGAZINE_CONTENT };
        Object.keys(DEFAULT_MAGAZINE_CONTENT).forEach((k) => {
          if (k === 'customPages') {
            merged.customPages = Array.isArray(res.content.customPages) ? res.content.customPages : [];
          } else if (res.content[k] && typeof res.content[k] === 'object' && !Array.isArray(res.content[k])) {
            merged[k] = { ...DEFAULT_MAGAZINE_CONTENT[k], ...res.content[k] };
          }
        });
        setContent(merged);
      }
      setUpdatedMeta((m) => ({ ...m, updatedAt: res?.updatedAt || new Date().toISOString() }));
      setStatusMsg({
        text: lang === 'hi'
          ? `✓ ई-पत्रिका रचना पृष्ठ P${res.pageNumber} के रूप में जुड़ गई! (कुल ${res.totalPages} पृष्ठ)`
          : `✓ Transferred E-Patrika entry as Page P${res.pageNumber}! (Total ${res.totalPages} pages)`,
        isError: false,
      });
    } catch (err) {
      setStatusMsg({ text: err.message, isError: true });
    } finally {
      setTransferringEntryId(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setStatusMsg({ text: '', isError: false });
    try {
      const res = await apiRequest('/api/admin/magazine', {
        method: 'PUT',
        body: JSON.stringify({ content }),
      });
      setUpdatedMeta((m) => ({ ...m, updatedAt: res?.updatedAt || new Date().toISOString() }));
      setStatusMsg({
        text: lang === 'hi' ? '✓ डिजिटल पत्रिका की सभी सामग्री सफलतापूर्वक सेव व लाइव हो गई!' : '✓ All magazine content saved and live on /digital-magazine!',
        isError: false,
      });
    } catch (err) {
      setStatusMsg({ text: err.message, isError: true });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    const ok = window.confirm(
      lang === 'hi'
        ? 'क्या आप पूरी पत्रिका को मूल डिफ़ॉल्ट सामग्री पर रीसेट करना चाहते हैं?'
        : 'Reset all 12 magazine pages back to the original default content?'
    );
    if (!ok) return;
    setSaving(true);
    try {
      const res = await apiRequest('/api/admin/magazine/reset', { method: 'POST' });
      if (res?.content) setContent(res.content);
      setStatusMsg({ text: lang === 'hi' ? 'पत्रिका डिफ़ॉल्ट सामग्री पर रीसेट हो गई।' : 'Magazine reset to default content.', isError: false });
    } catch (err) {
      setStatusMsg({ text: err.message, isError: true });
    } finally {
      setSaving(false);
    }
  };

  const handleTransferEditor = async (e) => {
    e.preventDefault();
    if (!editorTargetId) return;
    setTransferring(true);
    setStatusMsg({ text: '', isError: false });
    try {
      const res = await apiRequest('/api/admin/magazine/transfer-editor', {
        method: 'POST',
        body: JSON.stringify({ targetUserId: Number(editorTargetId), revokeSelf }),
      });
      setEditorTargetId('');
      setRevokeSelf(false);
      if (res?.revokedSelf) {
        alert(
          lang === 'hi'
            ? `पत्रिका संपादन अधिकार ${res.targetUser?.name} को हस्तांतरित हो गए। अब आप पुनः डैशबोर्ड लोड करेंगे।`
            : `Magazine Editor power transferred to ${res.targetUser?.name}. Refreshing dashboard.`
        );
        window.location.href = '/dashboard';
        return;
      }
      setStatusMsg({
        text: lang === 'hi'
          ? `✓ पत्रिका संपादन अधिकार ${res.targetUser?.name} को प्रदान किए गए।`
          : `✓ Magazine Editor access granted to ${res.targetUser?.name} (${res.targetUser?.email}).`,
        isError: false,
      });
      loadData();
    } catch (err) {
      setStatusMsg({ text: err.message, isError: true });
    } finally {
      setTransferring(false);
    }
  };

  const handleRevokeEditor = async (userId, name) => {
    try {
      await apiRequest('/api/admin/magazine/revoke-editor', {
        method: 'POST',
        body: JSON.stringify({ targetUserId: userId }),
      });
      setStatusMsg({
        text: lang === 'hi' ? `${name} से पत्रिका संपादन अधिकार वापस ले लिए गए।` : `Revoked Magazine Editor access from ${name}.`,
        isError: false,
      });
      loadData();
    } catch (err) {
      setStatusMsg({ text: err.message, isError: true });
    }
  };

  const handleTransferSuperAdmin = async (e) => {
    e.preventDefault();
    if (!superTargetId || !superPassword) return;
    if (superConfirmText.trim().toUpperCase() !== 'TRANSFER') {
      setStatusMsg({ text: 'Please type TRANSFER in capital letters to confirm full Super Admin handover.', isError: true });
      return;
    }
    const target = staff.find((s) => Number(s.id) === Number(superTargetId));
    const confirmed = window.confirm(
      lang === 'hi'
        ? `अंतिम पुष्टि: क्या आप अपना संपूर्ण SUPER ADMIN अधिकार ${target?.name} (${target?.email}) को स्थायी रूप से सौंपना चाहते हैं? आपका पद ${superFallbackRole} कर दिया जाएगा।`
        : `FINAL CONFIRMATION: Transfer ALL Super Admin powers to ${target?.name} (${target?.email})? Your account will be changed to ${superFallbackRole} and signed out.`
    );
    if (!confirmed) return;

    setTransferring(true);
    setStatusMsg({ text: '', isError: false });
    try {
      const res = await apiRequest('/api/admin/transfer-super-admin', {
        method: 'POST',
        body: JSON.stringify({
          targetUserId: Number(superTargetId),
          currentPassword: superPassword,
          demoteToRole: superFallbackRole,
        }),
      });
      clearAuthSession();
      alert(
        lang === 'hi'
          ? `संपूर्ण Super Admin अधिकार ${res.newSuperAdmin?.name} (${res.newSuperAdmin?.email}) को सौंप दिए गए। आपका नया पद: ${res.demoteToRole}।`
          : `All Super Admin powers transferred to ${res.newSuperAdmin?.name} (${res.newSuperAdmin?.email}). Your new role: ${res.demoteToRole}. Please sign in again.`
      );
      navigate('/login', { replace: true });
    } catch (err) {
      setStatusMsg({ text: err.message, isError: true });
    } finally {
      setTransferring(false);
    }
  };

  const eligibleStaff = staff.filter((s) => Number(s.id) !== Number(currentUser?.id));
  const currentEditors = staff.filter((s) => s.is_magazine_editor || s.role === 'SUPER_ADMIN');

  if (loading) {
    return <div className="card">{lang === 'hi' ? 'पत्रिका एडिटर लोड हो रहा है...' : 'Loading Magazine Editor...'}</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Header Card */}
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
        <div>
          <h2 style={{ margin: 0, color: 'var(--primary)' }}>
            📖 {lang === 'hi' ? 'डिजिटल पत्रिका एडिटर व अधिकार प्रबंधन' : 'Digital Magazine Editor & Authority Hub'}
          </h2>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            {isSuperAdmin
              ? (lang === 'hi' ? 'Super Admin पूर्ण नियंत्रण — सभी 12 पृष्ठ संपादित करें व अधिकार सौंपें।' : 'Super Admin full control — edit all 12 pages and transfer authority.')
              : (lang === 'hi' ? 'डिजिटल पत्रिका संपादन अधिकार — आप सभी 12 पृष्ठ संपादित कर सकते हैं।' : 'Digital Magazine editor access — edit all 12 pages and upload images.')}
            {updatedMeta.updatedAt && (
              <> • {lang === 'hi' ? 'अंतिम अपडेट:' : 'Last saved:'} {new Date(updatedMeta.updatedAt).toLocaleString('en-IN')}</>
            )}
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <Link to="/digital-magazine" className="btn btn-outline btn-sm" target="_blank" rel="noreferrer">
            {lang === 'hi' ? 'लाइव पत्रिका देखें ↗' : 'View Live Magazine ↗'}
          </Link>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleReset} disabled={saving}>
            {lang === 'hi' ? 'डिफ़ॉल्ट रीसेट' : 'Reset Default'}
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
            {saving ? (lang === 'hi' ? 'सेव हो रहा है...' : 'Saving...') : (lang === 'hi' ? '💾 सभी बदलाव सेव करें' : '💾 Save All Changes')}
          </button>
        </div>
      </div>

      {statusMsg.text && (
        <div
          className="card"
          style={{
            padding: '0.75rem 1rem',
            borderColor: statusMsg.isError ? 'var(--danger)' : 'var(--success)',
            color: statusMsg.isError ? 'var(--danger)' : 'var(--success)',
            fontWeight: 600,
          }}
        >
          {statusMsg.text}
        </div>
      )}

      {/* Sub-navigation Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
        {SECTION_TABS.filter((t) => t.key !== 'powers' || isSuperAdmin).map((t) => (
          <button
            key={t.key}
            type="button"
            className={`btn btn-sm ${activeTab === t.key ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab(t.key)}
          >
            {lang === 'hi' ? t.labelHi : t.labelEn}
          </button>
        ))}
      </div>

      {/* Editor Body */}
      <div className="card">
        {activeTab === 'meta' && (
          <div>
            <h3 style={{ marginTop: 0 }}>Cover &amp; Magazine Identity (Page 01)</h3>
            <div className="grid grid-2">
              <Field label="Title (Hindi)" value={content.meta.titleHi} onChange={(v) => updateField('meta', 'titleHi', v)} />
              <Field label="Title (English)" value={content.meta.titleEn} onChange={(v) => updateField('meta', 'titleEn', v)} />
              <Field label="Edition Year" value={content.meta.edition} onChange={(v) => updateField('meta', 'edition', v)} />
              <Field label="Cover Top Badge" value={content.cover.badge} onChange={(v) => updateField('cover', 'badge', v)} />
              <Field label="Cover Top Right Tag" value={content.cover.topRight} onChange={(v) => updateField('cover', 'topRight', v)} />
              <Field label="Figma Design URL" value={content.meta.figmaUrl} onChange={(v) => updateField('meta', 'figmaUrl', v)} />
              <Field label="School Name (Hindi)" value={content.meta.schoolNameHi} onChange={(v) => updateField('meta', 'schoolNameHi', v)} />
              <Field label="School Name (English)" value={content.meta.schoolNameEn} onChange={(v) => updateField('meta', 'schoolNameEn', v)} />
              <Field label="Subtitle (Bilingual)" value={content.meta.subtitle} onChange={(v) => updateField('meta', 'subtitle', v)} />
              <Field label="Location Line" value={content.meta.locationLine} onChange={(v) => updateField('meta', 'locationLine', v)} />
              <Field label="UDISE+ Code" value={content.meta.udise} onChange={(v) => updateField('meta', 'udise', v)} />
              <Field label="Sanstha Code" value={content.meta.sansthaCode} onChange={(v) => updateField('meta', 'sansthaCode', v)} />
              <Field label="Established Year" value={content.meta.established} onChange={(v) => updateField('meta', 'established', v)} />
              <Field label="Cover Motto (Hindi)" value={content.meta.mottoHi} onChange={(v) => updateField('meta', 'mottoHi', v)} />
            </div>
            <ImageField
              label="Cover Hero Photo"
              value={content.cover.photo}
              onChange={(v) => updateField('cover', 'photo', v)}
              onUpload={(f) => handleUploadImage('cover', 'photo', f)}
              uploading={uploadingSlot === 'cover.photo'}
            />
            <h4>Cover Highlight Pills</h4>
            <div className="grid grid-2">
              {(content.cover.pills || []).map((pill, i) => (
                <Field key={i} label={`Pill #${i + 1}`} value={pill} onChange={(v) => updateArrayItem('cover', 'pills', i, null, v)} />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'toc' && (
          <div>
            <h3 style={{ marginTop: 0 }}>Table of Contents (Page 02)</h3>
            <div className="grid grid-2">
              <Field label="Kicker" value={content.toc.kicker} onChange={(v) => updateField('toc', 'kicker', v)} />
              <Field label="Title" value={content.toc.title} onChange={(v) => updateField('toc', 'title', v)} />
              <Field label="Subtitle (Hindi)" value={content.toc.subtitleHi} onChange={(v) => updateField('toc', 'subtitleHi', v)} />
            </div>
            <div className="grid grid-2" style={{ marginTop: '0.5rem' }}>
              {(content.toc.items || []).map((item, i) => (
                <div key={item.page} style={{ padding: '0.6rem', border: '1px solid var(--border)', borderRadius: '8px' }}>
                  <strong style={{ fontSize: '0.82rem', color: 'var(--primary)' }}>Page {item.num}</strong>
                  <Field label="English Label" value={item.en} onChange={(v) => updateArrayItem('toc', 'items', i, 'en', v)} />
                  <Field label="Hindi Label" value={item.hi} onChange={(v) => updateArrayItem('toc', 'items', i, 'hi', v)} />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'principal' && (
          <div>
            <h3 style={{ marginTop: 0 }}>Principal&apos;s Desk (Page 03)</h3>
            <div className="grid grid-2">
              <Field label="Kicker" value={content.principal.kicker} onChange={(v) => updateField('principal', 'kicker', v)} />
              <Field label="Title" value={content.principal.title} onChange={(v) => updateField('principal', 'title', v)} />
              <Field label="Subtitle (Hindi)" value={content.principal.subtitleHi} onChange={(v) => updateField('principal', 'subtitleHi', v)} />
              <Field label="Principal Name Line" value={content.principal.nameLine} onChange={(v) => updateField('principal', 'nameLine', v)} />
              <Field label="Principal Role Line" value={content.principal.roleLine} onChange={(v) => updateField('principal', 'roleLine', v)} />
              <Field label="Signature" value={content.principal.signature} onChange={(v) => updateField('principal', 'signature', v)} />
            </div>
            <ImageField label="Principal Banner Photo" value={content.principal.heroPhoto} onChange={(v) => updateField('principal', 'heroPhoto', v)} onUpload={(f) => handleUploadImage('principal', 'heroPhoto', f)} uploading={uploadingSlot === 'principal.heroPhoto'} />
            <ImageField label="Principal Avatar Photo" value={content.principal.avatarPhoto} onChange={(v) => updateField('principal', 'avatarPhoto', v)} onUpload={(f) => handleUploadImage('principal', 'avatarPhoto', f)} uploading={uploadingSlot === 'principal.avatarPhoto'} />
            <Field label="English Message" value={content.principal.messageEn} onChange={(v) => updateField('principal', 'messageEn', v)} multiline rows={5} />
            <Field label="Hindi Message" value={content.principal.messageHi} onChange={(v) => updateField('principal', 'messageHi', v)} multiline rows={5} />
            <Field label="Pull Quote" value={content.principal.quote} onChange={(v) => updateField('principal', 'quote', v)} />
          </div>
        )}

        {activeTab === 'heritage' && (
          <div>
            <h3 style={{ marginTop: 0 }}>Heritage &amp; Live Stats (Page 04)</h3>
            <div className="grid grid-2">
              <Field label="Kicker" value={content.heritage.kicker} onChange={(v) => updateField('heritage', 'kicker', v)} />
              <Field label="Title" value={content.heritage.title} onChange={(v) => updateField('heritage', 'title', v)} />
              <Field label="Subtitle (Hindi)" value={content.heritage.subtitleHi} onChange={(v) => updateField('heritage', 'subtitleHi', v)} />
            </div>
            <ImageField label="Heritage Photo" value={content.heritage.photo} onChange={(v) => updateField('heritage', 'photo', v)} onUpload={(f) => handleUploadImage('heritage', 'photo', f)} uploading={uploadingSlot === 'heritage.photo'} />
            <Field label="Heritage Story (English)" value={content.heritage.bodyEn} onChange={(v) => updateField('heritage', 'bodyEn', v)} multiline rows={3} />
            <Field label="Heritage Story (Hindi)" value={content.heritage.bodyHi} onChange={(v) => updateField('heritage', 'bodyHi', v)} multiline rows={3} />
            <h4>4 KPI Stat Cards</h4>
            <div className="grid grid-2">
              {(content.heritage.stats || []).map((st, i) => (
                <div key={i} style={{ padding: '0.6rem', border: '1px solid var(--border)', borderRadius: '8px' }}>
                  <Field label="Value" value={st.value} onChange={(v) => updateArrayItem('heritage', 'stats', i, 'value', v)} />
                  <Field label="Label (English)" value={st.labelEn} onChange={(v) => updateArrayItem('heritage', 'stats', i, 'labelEn', v)} />
                  <Field label="Label (Hindi)" value={st.labelHi} onChange={(v) => updateArrayItem('heritage', 'stats', i, 'labelHi', v)} />
                </div>
              ))}
            </div>
            <Field label="Achievements Line" value={content.heritage.achievementsLine} onChange={(v) => updateField('heritage', 'achievementsLine', v)} />
          </div>
        )}

        {activeTab === 'ict' && (
          <div>
            <h3 style={{ marginTop: 0 }}>Digital &amp; ICT Lab (Page 05)</h3>
            <div className="grid grid-2">
              <Field label="Badge Tag" value={content.ict.tag} onChange={(v) => updateField('ict', 'tag', v)} />
              <Field label="Title" value={content.ict.title} onChange={(v) => updateField('ict', 'title', v)} />
              <Field label="Subtitle (Hindi)" value={content.ict.subtitleHi} onChange={(v) => updateField('ict', 'subtitleHi', v)} />
            </div>
            <ImageField label="ICT Lab Photo" value={content.ict.photo} onChange={(v) => updateField('ict', 'photo', v)} onUpload={(f) => handleUploadImage('ict', 'photo', f)} uploading={uploadingSlot === 'ict.photo'} />
            <Field label="Description (English)" value={content.ict.bodyEn} onChange={(v) => updateField('ict', 'bodyEn', v)} multiline rows={3} />
            <Field label="Description (Hindi)" value={content.ict.bodyHi} onChange={(v) => updateField('ict', 'bodyHi', v)} multiline rows={3} />
            <div className="grid grid-2">
              {(content.ict.cards || []).map((card, i) => (
                <div key={i} style={{ padding: '0.6rem', border: '1px solid var(--border)', borderRadius: '8px' }}>
                  <Field label={`Card #${i + 1} Title`} value={card.title} onChange={(v) => updateArrayItem('ict', 'cards', i, 'title', v)} />
                  <Field label="Description" value={card.desc} onChange={(v) => updateArrayItem('ict', 'cards', i, 'desc', v)} />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'stem' && (
          <div>
            <h3 style={{ marginTop: 0 }}>STEM &amp; Science Labs (Page 06)</h3>
            <div className="grid grid-2">
              <Field label="Badge Tag" value={content.stem.tag} onChange={(v) => updateField('stem', 'tag', v)} />
              <Field label="Title" value={content.stem.title} onChange={(v) => updateField('stem', 'title', v)} />
              <Field label="Subtitle (Hindi)" value={content.stem.subtitleHi} onChange={(v) => updateField('stem', 'subtitleHi', v)} />
            </div>
            <ImageField label="STEM Lab Photo" value={content.stem.photo} onChange={(v) => updateField('stem', 'photo', v)} onUpload={(f) => handleUploadImage('stem', 'photo', f)} uploading={uploadingSlot === 'stem.photo'} />
            {(content.stem.labs || []).map((lab, i) => (
              <div key={i} style={{ padding: '0.65rem', border: '1px solid var(--border)', borderRadius: '8px', marginBottom: '0.65rem' }}>
                <div className="grid grid-2">
                  <Field label="Lab Title (English)" value={lab.titleEn} onChange={(v) => updateArrayItem('stem', 'labs', i, 'titleEn', v)} />
                  <Field label="Lab Title (Hindi)" value={lab.titleHi} onChange={(v) => updateArrayItem('stem', 'labs', i, 'titleHi', v)} />
                </div>
                <Field label="Description" value={lab.desc} onChange={(v) => updateArrayItem('stem', 'labs', i, 'desc', v)} multiline rows={2} />
              </div>
            ))}
          </div>
        )}

        {activeTab === 'safetySports' && (
          <div>
            <h3 style={{ marginTop: 0 }}>Safety, Suraksha &amp; Sports (Page 07)</h3>
            <div className="grid grid-2">
              <Field label="Badge Tag" value={content.safetySports.tag} onChange={(v) => updateField('safetySports', 'tag', v)} />
              <Field label="Title" value={content.safetySports.title} onChange={(v) => updateField('safetySports', 'title', v)} />
              <Field label="Subtitle (Hindi)" value={content.safetySports.subtitleHi} onChange={(v) => updateField('safetySports', 'subtitleHi', v)} />
            </div>
            <div className="grid grid-2">
              <div>
                <ImageField label="Safety Photo" value={content.safetySports.safetyPhoto} onChange={(v) => updateField('safetySports', 'safetyPhoto', v)} onUpload={(f) => handleUploadImage('safetySports', 'safetyPhoto', f)} uploading={uploadingSlot === 'safetySports.safetyPhoto'} />
                <Field label="Safety Title" value={content.safetySports.safetyTitle} onChange={(v) => updateField('safetySports', 'safetyTitle', v)} />
                <Field label="Safety Description" value={content.safetySports.safetyDesc} onChange={(v) => updateField('safetySports', 'safetyDesc', v)} multiline rows={3} />
                <Field label="Safety Badge" value={content.safetySports.safetyBadge} onChange={(v) => updateField('safetySports', 'safetyBadge', v)} />
              </div>
              <div>
                <ImageField label="Sports Photo" value={content.safetySports.sportsPhoto} onChange={(v) => updateField('safetySports', 'sportsPhoto', v)} onUpload={(f) => handleUploadImage('safetySports', 'sportsPhoto', f)} uploading={uploadingSlot === 'safetySports.sportsPhoto'} />
                <Field label="Sports Title" value={content.safetySports.sportsTitle} onChange={(v) => updateField('safetySports', 'sportsTitle', v)} />
                <Field label="Sports Description" value={content.safetySports.sportsDesc} onChange={(v) => updateField('safetySports', 'sportsDesc', v)} multiline rows={3} />
                <Field label="Sports Badge" value={content.safetySports.sportsBadge} onChange={(v) => updateField('safetySports', 'sportsBadge', v)} />
              </div>
            </div>
            <Field label="Vocational Banner Heading" value={content.safetySports.vocationalTitle} onChange={(v) => updateField('safetySports', 'vocationalTitle', v)} />
            <div className="grid grid-2">
              {(content.safetySports.trades || []).map((tr, i) => (
                <div key={i} style={{ padding: '0.6rem', border: '1px solid var(--border)', borderRadius: '8px' }}>
                  <Field label="Trade Title" value={tr.title} onChange={(v) => updateArrayItem('safetySports', 'trades', i, 'title', v)} />
                  <Field label="Trade Description" value={tr.desc} onChange={(v) => updateArrayItem('safetySports', 'trades', i, 'desc', v)} />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'toppers' && (
          <div>
            <h3 style={{ marginTop: 0 }}>MP Board Toppers Wall (Page 08)</h3>
            <div className="grid grid-2">
              <Field label="Kicker" value={content.toppers.kicker} onChange={(v) => updateField('toppers', 'kicker', v)} />
              <Field label="Title" value={content.toppers.title} onChange={(v) => updateField('toppers', 'title', v)} />
              <Field label="Subtitle (Hindi)" value={content.toppers.subtitleHi} onChange={(v) => updateField('toppers', 'subtitleHi', v)} />
              <Field label="Banner Percentage" value={content.toppers.bannerPct} onChange={(v) => updateField('toppers', 'bannerPct', v)} />
              <Field label="Banner Title" value={content.toppers.bannerTitle} onChange={(v) => updateField('toppers', 'bannerTitle', v)} />
              <Field label="Banner Subtitle (Hindi)" value={content.toppers.bannerSubHi} onChange={(v) => updateField('toppers', 'bannerSubHi', v)} />
            </div>
            <div className="grid grid-2">
              {(content.toppers.items || []).map((tp, i) => (
                <div key={i} style={{ padding: '0.6rem', border: '1px solid var(--border)', borderRadius: '8px' }}>
                  <Field label="Rank" value={tp.rank} onChange={(v) => updateArrayItem('toppers', 'items', i, 'rank', v)} />
                  <Field label="Student Name" value={tp.name} onChange={(v) => updateArrayItem('toppers', 'items', i, 'name', v)} />
                  <Field label="Class & Stream" value={tp.classLabel} onChange={(v) => updateArrayItem('toppers', 'items', i, 'classLabel', v)} />
                  <Field label="Percentage" value={tp.pct} onChange={(v) => updateArrayItem('toppers', 'items', i, 'pct', v)} />
                </div>
              ))}
            </div>
            <Field label="Congrats Title" value={content.toppers.congratsTitle} onChange={(v) => updateField('toppers', 'congratsTitle', v)} />
            <Field label="Congrats Quote" value={content.toppers.congratsQuote} onChange={(v) => updateField('toppers', 'congratsQuote', v)} multiline rows={2} />
          </div>
        )}

        {activeTab === 'poetry' && (
          <div>
            <h3 style={{ marginTop: 0 }}>Hindi Poetry Corner (Page 09)</h3>
            <div className="grid grid-2">
              <Field label="Badge Tag" value={content.poetry.tag} onChange={(v) => updateField('poetry', 'tag', v)} />
              <Field label="Title" value={content.poetry.title} onChange={(v) => updateField('poetry', 'title', v)} />
              <Field label="Subtitle (Hindi)" value={content.poetry.subtitleHi} onChange={(v) => updateField('poetry', 'subtitleHi', v)} />
              <Field label="Poem Badge" value={content.poetry.poemBadge} onChange={(v) => updateField('poetry', 'poemBadge', v)} />
              <Field label="Poem Title (Hindi)" value={content.poetry.poemTitleHi} onChange={(v) => updateField('poetry', 'poemTitleHi', v)} />
              <Field label="Poem Title (English)" value={content.poetry.poemTitleEn} onChange={(v) => updateField('poetry', 'poemTitleEn', v)} />
            </div>
            <Field label="Poem Body" value={content.poetry.poemBody} onChange={(v) => updateField('poetry', 'poemBody', v)} multiline rows={6} />
            <Field label="Author Line" value={content.poetry.author} onChange={(v) => updateField('poetry', 'author', v)} />
            <Field label="Translation Label" value={content.poetry.translationLabel} onChange={(v) => updateField('poetry', 'translationLabel', v)} />
            <Field label="English Translation Essence" value={content.poetry.translation} onChange={(v) => updateField('poetry', 'translation', v)} multiline rows={3} />
          </div>
        )}

        {activeTab === 'innovation' && (
          <div>
            <h3 style={{ marginTop: 0 }}>Science Model &amp; Essay (Page 10)</h3>
            <div className="grid grid-2">
              <Field label="Badge Tag" value={content.innovation.tag} onChange={(v) => updateField('innovation', 'tag', v)} />
              <Field label="Title" value={content.innovation.title} onChange={(v) => updateField('innovation', 'title', v)} />
              <Field label="Subtitle (Hindi)" value={content.innovation.subtitleHi} onChange={(v) => updateField('innovation', 'subtitleHi', v)} />
            </div>
            <h4>Science Model Feature</h4>
            <Field label="Badge" value={content.innovation.scienceBadge} onChange={(v) => updateField('innovation', 'scienceBadge', v)} />
            <Field label="Title (English)" value={content.innovation.scienceTitleEn} onChange={(v) => updateField('innovation', 'scienceTitleEn', v)} />
            <Field label="Title (Hindi)" value={content.innovation.scienceTitleHi} onChange={(v) => updateField('innovation', 'scienceTitleHi', v)} />
            <Field label="Description" value={content.innovation.scienceBody} onChange={(v) => updateField('innovation', 'scienceBody', v)} multiline rows={3} />
            <Field label="Author Line" value={content.innovation.scienceAuthor} onChange={(v) => updateField('innovation', 'scienceAuthor', v)} />
            <h4 style={{ marginTop: '1rem' }}>Hindi Essay Feature</h4>
            <Field label="Badge" value={content.innovation.essayBadge} onChange={(v) => updateField('innovation', 'essayBadge', v)} />
            <Field label="Title (English)" value={content.innovation.essayTitleEn} onChange={(v) => updateField('innovation', 'essayTitleEn', v)} />
            <Field label="Title (Hindi)" value={content.innovation.essayTitleHi} onChange={(v) => updateField('innovation', 'essayTitleHi', v)} />
            <Field label="Essay Text" value={content.innovation.essayBody} onChange={(v) => updateField('innovation', 'essayBody', v)} multiline rows={3} />
            <Field label="Author Line" value={content.innovation.essayAuthor} onChange={(v) => updateField('innovation', 'essayAuthor', v)} />
          </div>
        )}

        {activeTab === 'scholarships' && (
          <div>
            <h3 style={{ marginTop: 0 }}>MP Girls&apos; Scholarships (Page 11)</h3>
            <div className="grid grid-2">
              <Field label="Badge Tag" value={content.scholarships.tag} onChange={(v) => updateField('scholarships', 'tag', v)} />
              <Field label="Title" value={content.scholarships.title} onChange={(v) => updateField('scholarships', 'title', v)} />
              <Field label="Subtitle (Hindi)" value={content.scholarships.subtitleHi} onChange={(v) => updateField('scholarships', 'subtitleHi', v)} />
            </div>
            {(content.scholarships.items || []).map((sc, i) => (
              <div key={i} style={{ padding: '0.65rem', border: '1px solid var(--border)', borderRadius: '8px', marginBottom: '0.65rem' }}>
                <div className="grid grid-2">
                  <Field label="Scheme Name" value={sc.name} onChange={(v) => updateArrayItem('scholarships', 'items', i, 'name', v)} />
                  <Field label="Class Label" value={sc.classLabel} onChange={(v) => updateArrayItem('scholarships', 'items', i, 'classLabel', v)} />
                </div>
                <Field label="Description" value={sc.desc} onChange={(v) => updateArrayItem('scholarships', 'items', i, 'desc', v)} />
                <Field label="Portal URL" value={sc.portal} onChange={(v) => updateArrayItem('scholarships', 'items', i, 'portal', v)} />
              </div>
            ))}
          </div>
        )}

        {activeTab === 'customPages' && (() => {
          const customPages = Array.isArray(content.customPages) ? content.customPages : [];
          const totalPageCount = 12 + customPages.length;
          const transferredIds = new Set(
            customPages.map((p) => Number(p?.sourceEntryId)).filter((n) => Number.isInteger(n) && n > 0)
          );
          return (
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <div>
                  <h3 style={{ margin: 0 }}>
                    {lang === 'hi' ? 'अतिरिक्त पृष्ठ व ई-पत्रिका ट्रांसफ़र' : 'Custom Magazine Pages & E-Patrika Transfer'}
                  </h3>
                  <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    {lang === 'hi'
                      ? `वर्तमान में कुल ${totalPageCount} पृष्ठ (11 निश्चित + ${customPages.length} अतिरिक्त + बैक कवर P${totalPageCount})।`
                      : `Currently ${totalPageCount} total pages (11 core + ${customPages.length} custom + Back Cover P${totalPageCount}).`}
                  </p>
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={handleAddCustomPage}>
                  {lang === 'hi' ? '➕ नया खाली पृष्ठ जोड़ें' : '➕ Add New Page'}
                </button>
              </div>

              {/* Approved E-Patrika 1-click Transfer Box */}
              <div className="card" style={{ background: 'var(--surface-muted)', marginBottom: '1.1rem', padding: '1rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
                  <strong style={{ color: 'var(--primary)', fontSize: '0.92rem' }}>
                    {lang === 'hi' ? '📤 स्वीकृत ई-पत्रिका रचनाओं को पत्रिका में ट्रांसफ़र करें' : '📤 Transfer Approved E-Patrika Entries to Magazine'}
                  </strong>
                  <span className="badge badge-info">{epatrikaEntries.length} {lang === 'hi' ? 'स्वीकृत' : 'Approved'}</span>
                </div>
                {epatrikaEntries.length === 0 ? (
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    {lang === 'hi'
                      ? 'अभी कोई स्वीकृत ई-पत्रिका रचना उपलब्ध नहीं है। पहले E-Patrika Moderation में किसी रचना को Approve करें।'
                      : 'No approved E-Patrika submissions yet. Approve student entries in E-Patrika Moderation first.'}
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                    {epatrikaEntries.map((entry) => {
                      const alreadyAdded = transferredIds.has(Number(entry.id));
                      return (
                        <div
                          key={entry.id}
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '0.65rem',
                            background: 'var(--surface)',
                            border: '1px solid var(--border)',
                            borderRadius: '8px',
                            padding: '0.65rem 0.85rem',
                          }}
                        >
                          <div style={{ minWidth: '220px', flex: 1 }}>
                            <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
                              <span className="badge badge-info">{entry.entry_type}</span>
                              <strong style={{ fontSize: '0.88rem', color: 'var(--text)' }}>
                                {entry.title_en || entry.title_hi || 'Untitled Entry'}
                              </strong>
                            </div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.18rem' }}>
                              {entry.student_name} {entry.class_grade ? `(${entry.class_grade})` : ''}
                            </div>
                          </div>
                          {alreadyAdded ? (
                            <span className="badge badge-success">
                              {lang === 'hi' ? '✓ पत्रिका में शामिल' : '✓ In Magazine'}
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              style={{ borderColor: 'var(--primary)', color: 'var(--primary)' }}
                              disabled={transferringEntryId === entry.id}
                              onClick={() => handleTransferEpatrikaEntry(entry.id)}
                            >
                              {transferringEntryId === entry.id
                                ? (lang === 'hi' ? 'जोड़ा जा रहा है...' : 'Transferring...')
                                : (lang === 'hi' ? '📤 पत्रिका में जोड़ें' : '📤 Add as Page')}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Editable Custom Pages List */}
              {customPages.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem' }}>
                  {lang === 'hi'
                    ? 'अभी कोई अतिरिक्त पृष्ठ नहीं है। ऊपर से "+ नया खाली पृष्ठ जोड़ें" या किसी स्वीकृत ई-पत्रिका रचना को ट्रांसफ़र करें।'
                    : 'No extra pages yet. Click "➕ Add New Page" above or transfer an approved E-Patrika entry to expand the magazine beyond 12 pages.'}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {customPages.map((pg, idx) => (
                    <div
                      key={pg.id || idx}
                      className="card"
                      style={{ borderLeft: `4px solid ${pg.accentColor || '#7b1e2b'}`, padding: '1rem' }}
                    >
                      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <span className="badge badge-success">P{12 + idx}</span>
                          <strong style={{ color: 'var(--primary)' }}>{pg.title || `Custom Page ${idx + 1}`}</strong>
                          {pg.sourceEntryId && (
                            <span className="badge badge-info">E-Patrika #{pg.sourceEntryId}</span>
                          )}
                        </div>
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            disabled={idx === 0}
                            onClick={() => handleMoveCustomPage(idx, -1)}
                            title="Move Up"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            disabled={idx === customPages.length - 1}
                            onClick={() => handleMoveCustomPage(idx, 1)}
                            title="Move Down"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}
                            onClick={() => handleRemoveCustomPage(idx)}
                          >
                            {lang === 'hi' ? 'हटाएं' : 'Remove'}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-2">
                        <Field label="Page Title (English / Main)" value={pg.title} onChange={(v) => handleUpdateCustomPage(idx, 'title', v)} />
                        <Field label="Subtitle (Hindi)" value={pg.subtitleHi} onChange={(v) => handleUpdateCustomPage(idx, 'subtitleHi', v)} />
                        <Field label="Header Section (English)" value={pg.sectionEn} onChange={(v) => handleUpdateCustomPage(idx, 'sectionEn', v)} />
                        <Field label="Header Section (Hindi)" value={pg.sectionHi} onChange={(v) => handleUpdateCustomPage(idx, 'sectionHi', v)} />
                        <Field label="Top Pill Badge" value={pg.badge} onChange={(v) => handleUpdateCustomPage(idx, 'badge', v)} />
                        <Field label="Author / Credit Line" value={pg.author} onChange={(v) => handleUpdateCustomPage(idx, 'author', v)} />
                        <div className="form-group" style={{ marginBottom: '0.7rem' }}>
                          <label className="form-label" style={{ fontSize: '0.82rem' }}>Page Layout</label>
                          <select
                            className="form-control"
                            value={pg.layout || 'editorial'}
                            onChange={(e) => handleUpdateCustomPage(idx, 'layout', e.target.value)}
                          >
                            <option value="editorial">Editorial (Article / Story)</option>
                            <option value="poetry">Poetry (Centered Framed Box)</option>
                            <option value="photo-feature">Photo Feature (Large Image + Caption)</option>
                            <option value="showcase">Showcase (Side-by-Side Grid)</option>
                          </select>
                        </div>
                        <div className="form-group" style={{ marginBottom: '0.7rem' }}>
                          <label className="form-label" style={{ fontSize: '0.82rem' }}>Accent Color</label>
                          <select
                            className="form-control"
                            value={pg.accentColor || '#7b1e2b'}
                            onChange={(e) => handleUpdateCustomPage(idx, 'accentColor', e.target.value)}
                          >
                            <option value="#7b1e2b">Royal Maroon (#7b1e2b)</option>
                            <option value="#1e6091">Academic Blue (#1e6091)</option>
                            <option value="#15803d">Eco Green (#15803d)</option>
                            <option value="#b45309">Heritage Gold (#b45309)</option>
                          </select>
                        </div>
                      </div>

                      <ImageField
                        label="Page Photo (Optional)"
                        value={pg.photo}
                        onChange={(v) => handleUpdateCustomPage(idx, 'photo', v)}
                        onUpload={(f) => handleUploadCustomPageImage(idx, f)}
                        uploading={uploadingSlot === `customPages.${idx}.photo`}
                      />
                      <Field label="Main Content / Poem / Article" value={pg.body} onChange={(v) => handleUpdateCustomPage(idx, 'body', v)} multiline rows={4} />
                      <Field label="Secondary Note / Hindi Translation (Optional)" value={pg.bodyHi} onChange={(v) => handleUpdateCustomPage(idx, 'bodyHi', v)} multiline rows={3} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}

        {activeTab === 'backCover' && (
          <div>
            <h3 style={{ marginTop: 0 }}>Back Cover &amp; Editorial Board (Page {12 + ((content.customPages || []).length)})</h3>
            <div className="grid grid-2">
              <Field label="Official Box Heading" value={content.backCover.officialTitle} onChange={(v) => updateField('backCover', 'officialTitle', v)} />
              <Field label="Safety Box Heading" value={content.backCover.safetyTitle} onChange={(v) => updateField('backCover', 'safetyTitle', v)} />
              <Field label="Official Details" value={content.backCover.officialDetails} onChange={(v) => updateField('backCover', 'officialDetails', v)} multiline rows={5} />
              <Field label="Safety & Helplines" value={content.backCover.safetyDetails} onChange={(v) => updateField('backCover', 'safetyDetails', v)} multiline rows={5} />
            </div>
            <Field label="Editorial Board Heading" value={content.backCover.editorialTitle} onChange={(v) => updateField('backCover', 'editorialTitle', v)} />
            <Field label="Editorial Board Members" value={content.backCover.editorialDetails} onChange={(v) => updateField('backCover', 'editorialDetails', v)} multiline rows={5} />
            <div className="grid grid-2">
              <Field label="Motto (Hindi)" value={content.backCover.mottoHi} onChange={(v) => updateField('backCover', 'mottoHi', v)} />
              <Field label="Motto (English)" value={content.backCover.mottoEn} onChange={(v) => updateField('backCover', 'mottoEn', v)} />
            </div>
            <Field label="Copyright Line" value={content.backCover.copyright} onChange={(v) => updateField('backCover', 'copyright', v)} />
          </div>
        )}

        {activeTab === 'powers' && isSuperAdmin && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* 1. Magazine Editor Power Transfer */}
            <div style={{ padding: '1rem', border: '1px solid var(--border-strong)', borderRadius: '12px' }}>
              <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
                1. {lang === 'hi' ? 'पत्रिका संपादन अधिकार हस्तांतरित करें (Magazine Editor Power)' : 'Transfer / Delegate Magazine Editor Power'}
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: 0 }}>
                {lang === 'hi'
                  ? 'किसी भी सक्रिय स्टाफ़ सदस्य को पूरी डिजिटल पत्रिका संपादित करने का अधिकार सौंपें।'
                  : 'Grant any active staff member permission to edit all 12 pages of the digital magazine.'}
              </p>

              <div style={{ marginBottom: '0.9rem' }}>
                <strong style={{ fontSize: '0.84rem' }}>{lang === 'hi' ? 'वर्तमान संपादक:' : 'Current Authorized Editors:'}</strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.4rem' }}>
                  {currentEditors.map((ed) => (
                    <span key={ed.id} className="badge badge-info" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.3rem 0.65rem' }}>
                      {ed.name} ({ed.role})
                      {isSuperAdmin && ed.role !== 'SUPER_ADMIN' && (
                        <button
                          type="button"
                          onClick={() => handleRevokeEditor(ed.id, ed.name)}
                          style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontWeight: 800, padding: 0 }}
                          title="Revoke magazine editor access"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              </div>

              <form onSubmit={handleTransferEditor} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'flex-end' }}>
                <div style={{ flex: 1, minWidth: '240px' }}>
                  <label className="form-label">{lang === 'hi' ? 'स्टाफ़ सदस्य चुनें' : 'Select Staff Member'}</label>
                  <select className="form-control" value={editorTargetId} onChange={(e) => setEditorTargetId(e.target.value)} required>
                    <option value="">{lang === 'hi' ? '-- स्टाफ़ चुनें --' : '-- Choose staff member --'}</option>
                    {eligibleStaff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} — {s.email} ({s.role})
                      </option>
                    ))}
                  </select>
                </div>
                {!isSuperAdmin && (
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.84rem', marginBottom: '0.5rem' }}>
                    <input type="checkbox" checked={revokeSelf} onChange={(e) => setRevokeSelf(e.target.checked)} />
                    {lang === 'hi' ? 'हस्तांतरण के बाद अपना संपादन अधिकार हटा दें' : 'Remove my editor access after handing over'}
                  </label>
                )}
                <button type="submit" className="btn btn-primary" disabled={transferring || !editorTargetId}>
                  {lang === 'hi' ? 'अधिकार सौंपें' : 'Grant / Transfer Editor Power'}
                </button>
              </form>
            </div>

            {/* 2. Full Super Admin Power Transfer (ADMIN only) */}
            {isSuperAdmin && (
              <div style={{ padding: '1rem', border: '2px solid var(--danger)', borderRadius: '12px', background: 'var(--danger-bg)' }}>
                <h3 style={{ marginTop: 0, color: 'var(--danger)' }}>
                  2. {lang === 'hi' ? 'संपूर्ण Super Admin अधिकार हस्तांतरण (सभी शक्तियाँ)' : 'Transfer ALL Super Admin Powers (Full Ownership)'}
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text)', marginTop: 0 }}>
                  {lang === 'hi'
                    ? 'यह कार्य आपके खाते से SUPER_ADMIN अधिकार हटाकर चुने गए स्टाफ़ सदस्य को सभी अधिकार सौंप देगा — जिसमें उपयोगकर्ता प्रबंधन, नॉर्मल एडमिन पावर कंट्रोल, पत्रिका संपादन और आगे अधिकार हस्तांतरित करने की शक्ति शामिल है।'
                    : 'This atomically transfers your SUPER_ADMIN authority — including user management, Normal Admin permission delegation, magazine editing, and the ability to transfer all powers again — to another active staff member. Your password is required to confirm.'}
                </p>

                <form onSubmit={handleTransferSuperAdmin} className="grid grid-2" style={{ gap: '0.75rem' }}>
                  <div>
                    <label className="form-label">{lang === 'hi' ? 'नया Super Admin चुनें' : 'New Super Admin Recipient'}</label>
                    <select className="form-control" value={superTargetId} onChange={(e) => setSuperTargetId(e.target.value)} required>
                      <option value="">{lang === 'hi' ? '-- स्टाफ़ चुनें --' : '-- Choose staff member --'}</option>
                      {eligibleStaff.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} — {s.email} ({s.role})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="form-label">{lang === 'hi' ? 'हस्तांतरण के बाद आपका नया पद' : 'Your Fallback Role After Transfer'}</label>
                    <select className="form-control" value={superFallbackRole} onChange={(e) => setSuperFallbackRole(e.target.value)}>
                      <option value="ADMIN">ADMIN (Normal Admin)</option>
                      <option value="PRINCIPAL">PRINCIPAL</option>
                      <option value="VICE_PRINCIPAL">VICE_PRINCIPAL</option>
                      <option value="TEACHER">TEACHER</option>
                      <option value="COMPUTER_OPERATOR">COMPUTER_OPERATOR</option>
                    </select>
                  </div>

                  <div>
                    <label className="form-label">{lang === 'hi' ? 'पुष्टि के लिए अपना वर्तमान पासवर्ड लिखें' : 'Your Current Password'}</label>
                    <PasswordInput value={superPassword} onChange={(e) => setSuperPassword(e.target.value)} required />
                  </div>

                  <div>
                    <label className="form-label">{lang === 'hi' ? 'पुष्टि हेतु TRANSFER टाइप करें' : 'Type TRANSFER to Confirm'}</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="TRANSFER"
                      value={superConfirmText}
                      onChange={(e) => setSuperConfirmText(e.target.value)}
                      required
                    />
                  </div>

                  <div style={{ gridColumn: '1 / -1' }}>
                    <button
                      type="submit"
                      className="btn"
                      disabled={transferring || !superTargetId || !superPassword || superConfirmText.trim().toUpperCase() !== 'TRANSFER'}
                      style={{ background: 'var(--danger)', color: '#fff', fontWeight: 700 }}
                    >
                      {transferring
                        ? (lang === 'hi' ? 'हस्तांतरित हो रहा है...' : 'Transferring Authority...')
                        : (lang === 'hi' ? '⚠️ संपूर्ण Super Admin अधिकार हस्तांतरित करें' : '⚠️ Transfer ALL Super Admin Powers')}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
