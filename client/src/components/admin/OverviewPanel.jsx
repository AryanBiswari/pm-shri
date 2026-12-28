import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api';
import { useLanguage } from '../../context/LanguageContext';
import {
  ALL_PERMISSION_KEYS,
  PERMISSION_DEFINITIONS,
  CONTENT_PERMISSION_KEYS,
  countEnabledPermissions,
  formatRoleLabel,
  hasAdminPermission,
  isNormalAdmin,
  isSuperAdmin,
} from '../../utils/permissions';

const PERM_TO_TAB = {
  manage_notices: 'content',
  manage_toppers: 'content',
  manage_stats: 'content',
  manage_study_materials: 'content',
  manage_gallery: 'content',
  manage_magazine: 'magazine',
  manage_epatrika: 'epatrika',
  manage_staff: 'staff-directory',
  manage_proxy: 'proxy',
  manage_timetable: 'timetable-manager',
  manage_sqaf: 'sqaf',
  manage_ict: 'ict',
  manage_grievances: 'grievances',
};

export default function OverviewPanel({ user, onNavigate }) {
  const { lang } = useLanguage();
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/admin/overview')
      .then((res) => setOverview(res))
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return <div className="card" style={{ color: 'var(--danger)' }}>{error}</div>;
  }

  if (!overview) {
    return <div className="card">{lang === 'hi' ? 'लोड हो रहा है...' : 'Loading overview...'}</div>;
  }

  const superAdmin = isSuperAdmin(user);
  const normalAdmin = isNormalAdmin(user);
  const isSchoolLead = ['PRINCIPAL', 'VICE_PRINCIPAL'].includes(user.role);

  const canViewGrievances = overview.unresolvedGrievancesCount !== null && overview.unresolvedGrievancesCount !== undefined;
  const canViewEpatrika = overview.pendingEpatrikaCount !== null && overview.pendingEpatrikaCount !== undefined;
  const canViewIct = overview.faultyIctCount !== null && overview.faultyIctCount !== undefined;
  const canViewProxy = overview.todayProxyCount !== null && overview.todayProxyCount !== undefined;

  const canManageProxy = superAdmin || (normalAdmin ? hasAdminPermission(user, 'manage_proxy') : isSchoolLead);
  const canAccessContent = superAdmin || (normalAdmin ? CONTENT_PERMISSION_KEYS.some((k) => hasAdminPermission(user, k)) : true);
  const canAccessSqaf = superAdmin || (normalAdmin ? hasAdminPermission(user, 'manage_sqaf') : true);
  const canAccessIct = superAdmin || (normalAdmin ? hasAdminPermission(user, 'manage_ict') : isSchoolLead || user.role === 'COMPUTER_OPERATOR' || /ict|computer/i.test(user.subject || ''));
  const showMySchedule = !superAdmin && !normalAdmin && !isSchoolLead;

  const enabledCount = normalAdmin ? countEnabledPermissions(user.admin_permissions) : ALL_PERMISSION_KEYS.length;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
        <div>
          <h2 className="section-title" style={{ marginBottom: '0.2rem' }}>
            {lang === 'hi' ? 'प्रशासन अवलोकन एवं त्वरित कार्य' : 'Command Center Overview'}
          </h2>
          <p className="section-subtitle" style={{ margin: 0 }}>
            {lang === 'hi'
              ? `स्वागत है, ${user.name} — ${formatRoleLabel(user.role, 'hi')}`
              : `Welcome, ${user.name} — ${formatRoleLabel(user.role, 'en')}`}
          </p>
        </div>
        {superAdmin && (
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('users')}>
            👑 {lang === 'hi' ? 'एडमिन व अधिकार प्रबंधित करें' : 'Manage Admins & Powers'}
          </button>
        )}
      </div>

      {superAdmin && overview.adminSummary && (
        <div className="grid grid-3" style={{ marginBottom: '1.25rem' }}>
          <div className="stat-card" style={{ borderTopColor: '#d97706' }}>
            <div className="stat-value" style={{ color: '#b45309' }}>
              {overview.adminSummary.super_admins}
            </div>
            <div className="stat-label">
              {lang === 'hi' ? 'सुपर एडमिन (पूर्ण नियंत्रण)' : 'Super Admins (Full Control)'}
            </div>
          </div>
          <div className="stat-card" style={{ borderTopColor: 'var(--primary)' }}>
            <div className="stat-value">
              {overview.adminSummary.normal_admins}
            </div>
            <div className="stat-label">
              {lang === 'hi' ? 'सामान्य एडमिन (प्रदत्त अधिकार)' : 'Normal Admins (Delegated)'}
            </div>
          </div>
          <div className="stat-card" style={{ borderTopColor: '#16a34a' }}>
            <div className="stat-value" style={{ color: '#15803d' }}>
              {overview.adminSummary.active_users}
            </div>
            <div className="stat-label">
              {lang === 'hi' ? 'कुल सक्रिय खाते' : 'Total Active Accounts'}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-4" style={{ marginBottom: '1.5rem' }}>
        {canViewEpatrika && (
          <div className="stat-card">
            <div className="stat-value">{overview.pendingEpatrikaCount}</div>
            <div className="stat-label">
              {lang === 'hi' ? 'लंबित ई-पत्रिका प्रविष्टियां' : 'Pending E-Patrika'}
            </div>
          </div>
        )}

        {canViewGrievances && (
          <div className="stat-card" style={{ borderTopColor: 'var(--danger)' }}>
            <div className="stat-value" style={{ color: 'var(--danger)' }}>
              {overview.unresolvedGrievancesCount ?? 0}
            </div>
            <div className="stat-label">
              {lang === 'hi' ? 'अनसुलझी सुरक्षा/सुझाव शिकायतें' : 'Unresolved Grievances'}
            </div>
          </div>
        )}

        {canViewIct && (
          <div className="stat-card" style={{ borderTopColor: 'var(--warning)' }}>
            <div className="stat-value" style={{ color: 'var(--warning)' }}>
              {overview.faultyIctCount}
            </div>
            <div className="stat-label">
              {lang === 'hi' ? 'मरम्मत योग्य आईसीटी उपकरण' : 'ICT Assets Need Repair'}
            </div>
          </div>
        )}

        {canViewProxy && (
          <div className="stat-card">
            <div className="stat-value">{overview.todayProxyCount}</div>
            <div className="stat-label">
              {lang === 'hi' ? 'आज की प्रॉक्सी व्यवस्था' : "Today's Proxy Assignments"}
            </div>
          </div>
        )}
      </div>

      {normalAdmin && (
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
            🛡️ {lang === 'hi'
              ? `आपके सक्रिय अधिकार (${enabledCount}/${ALL_PERMISSION_KEYS.length})`
              : `Your Granted Website Powers (${enabledCount}/${ALL_PERMISSION_KEYS.length})`}
          </h3>
          <p style={{ marginTop: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            {lang === 'hi'
              ? 'केवल सुपर एडमिन द्वारा चालू किए गए वेबसाइट भाग ही आप बदल सकते हैं। किसी अतिरिक्त अधिकार के लिए सुपर एडमिन से संपर्क करें।'
              : 'You can edit only the website sections enabled by the Super Admin. Contact the Super Admin to request additional permissions.'}
          </p>
          <div className="power-chip-list">
            {PERMISSION_DEFINITIONS.map((perm) => {
              const allowed = hasAdminPermission(user, perm.key);
              return (
                <button
                  key={perm.key}
                  type="button"
                  disabled={!allowed}
                  onClick={() => allowed && onNavigate(PERM_TO_TAB[perm.key] || 'overview')}
                  className={`power-chip ${allowed ? 'active' : 'locked'}`}
                  style={{ cursor: allowed ? 'pointer' : 'not-allowed' }}
                >
                  <span>{allowed ? '✓' : '🔒'}</span>
                  <span>{perm.icon} {lang === 'hi' ? perm.labelHi : perm.labelEn}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="card">
        <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
          {lang === 'hi' ? 'त्वरित कार्य' : 'Quick Actions'}
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
          {superAdmin && (
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('users')}>
              👑 {lang === 'hi' ? 'नॉर्मल एडमिन पावर बदलें' : 'Configure Normal Admin Powers'}
            </button>
          )}
          {canManageProxy && (
            <button type="button" className={superAdmin ? 'btn btn-outline' : 'btn btn-primary'} onClick={() => onNavigate('proxy')}>
              🔄 {lang === 'hi' ? 'प्रॉक्सी / वैकल्पिक शिक्षक' : 'Assign Smart Proxy'}
            </button>
          )}
          {showMySchedule && (
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('my-schedule')}>
              🗓️ {lang === 'hi' ? 'मेरी समय-सारणी व प्रॉक्सी' : 'My Timetable & Proxies'}
            </button>
          )}
          {canAccessContent && (
            <button type="button" className="btn btn-outline" onClick={() => onNavigate('content')}>
              📢 {lang === 'hi' ? 'सूचना, नोट्स व गैलरी' : 'Notices, Notes & Gallery'}
            </button>
          )}
          {canAccessSqaf && (
            <button type="button" className="btn btn-outline" onClick={() => onNavigate('sqaf')}>
              📁 {lang === 'hi' ? 'SQAF / समिति दस्तावेज़' : 'SQAF / Committee Upload'}
            </button>
          )}
          {canAccessIct && (
            <button type="button" className="btn btn-outline" onClick={() => onNavigate('ict')}>
              💻 {lang === 'hi' ? 'आईसीटी लैब ट्रैकर' : 'ICT Lab Tracker'}
            </button>
          )}
          {normalAdmin && enabledCount === 0 && (
            <p style={{ margin: 0, color: 'var(--text-muted)', fontWeight: 600 }}>
              {lang === 'hi'
                ? 'अभी आपके खाते में कोई वेबसाइट संपादन अधिकार चालू नहीं है।'
                : 'No website editing permissions are currently enabled for your account.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
