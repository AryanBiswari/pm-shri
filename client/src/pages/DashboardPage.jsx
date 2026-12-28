import React, { useEffect, useState } from 'react';
import { Navigate, Link, useNavigate } from 'react-router-dom';
import '../styles/dashboard.css';
import { useLanguage } from '../context/LanguageContext';
import { apiRequest, getAuthToken, getStoredUser, clearAuthSession, setAuthSession } from '../utils/api';
import {
  ALL_PERMISSION_KEYS,
  CONTENT_PERMISSION_KEYS,
  countEnabledPermissions,
  formatRoleLabel,
  hasAdminPermission,
  isNormalAdmin,
  isSuperAdmin,
} from '../utils/permissions';
import OverviewPanel from '../components/admin/OverviewPanel';
import ProxyManager from '../components/admin/ProxyManager';
import SqafVault from '../components/admin/SqafVault';
import IctAssetTracker from '../components/admin/IctAssetTracker';
import EpatrikaModeration from '../components/admin/EpatrikaModeration';
import ContentManager from '../components/admin/ContentManager';
import GrievanceInbox from '../components/admin/GrievanceInbox';
import UserManager from '../components/admin/UserManager';
import StaffDirectoryManager from '../components/admin/StaffDirectoryManager';
import MyTimetablePanel from '../components/admin/MyTimetablePanel';
import TimetableManager from '../components/admin/TimetableManager';
import MagazineManager from '../components/admin/MagazineManager';
import SeoHead from '../components/common/SeoHead';

export default function DashboardPage() {
  const { lang, toggleLanguage, theme, toggleTheme } = useLanguage();
  const navigate = useNavigate();
  const [user, setUser] = useState(() => getStoredUser());
  const [verifying, setVerifying] = useState(true);
  const [activeTab, setActiveTab] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('tab') || 'overview';
  });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      clearAuthSession();
      setUser(null);
      setVerifying(false);
      navigate('/login', { replace: true });
      return undefined;
    }

    let cancelled = false;
    apiRequest('/api/auth/me')
      .then((res) => {
        if (cancelled) return;
        const verifiedUser = res?.user || res;
        if (!verifiedUser || !verifiedUser.role) {
          throw new Error('Invalid session');
        }
        setAuthSession(token, verifiedUser);
        setUser(verifiedUser);
        setVerifying(false);
      })
      .catch(() => {
        if (cancelled) return;
        clearAuthSession();
        setUser(null);
        setVerifying(false);
        navigate('/login', { replace: true });
      });

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const superAdmin = isSuperAdmin(user);
  const normalAdmin = isNormalAdmin(user);
  const isSchoolLead = Boolean(user && ['PRINCIPAL', 'VICE_PRINCIPAL'].includes(user.role));

  const canManageUsers = superAdmin;
  const canEditStaff = superAdmin || (normalAdmin ? hasAdminPermission(user, 'manage_staff') : Boolean(user?.is_staff_editor));
  const canEditMagazine = superAdmin || (normalAdmin ? hasAdminPermission(user, 'manage_magazine') : Boolean(user?.is_magazine_editor));
  const canManageProxy = superAdmin || (normalAdmin ? hasAdminPermission(user, 'manage_proxy') : isSchoolLead);
  const canManageTimetable = superAdmin || (normalAdmin ? hasAdminPermission(user, 'manage_timetable') : isSchoolLead);
  const canAccessSqaf = superAdmin || (normalAdmin ? hasAdminPermission(user, 'manage_sqaf') : true);
  const canAccessIct =
    superAdmin
    || (normalAdmin
      ? hasAdminPermission(user, 'manage_ict')
      : isSchoolLead || user?.role === 'COMPUTER_OPERATOR' || /ict|computer/i.test(user?.subject || ''));
  const canModerateEpatrika =
    superAdmin
    || (normalAdmin
      ? hasAdminPermission(user, 'manage_epatrika')
      : isSchoolLead || Boolean(user?.is_epatrika_editor));
  const canAccessContent =
    superAdmin
    || (normalAdmin
      ? CONTENT_PERMISSION_KEYS.some((k) => hasAdminPermission(user, k))
      : true);
  const canAccessGrievances = superAdmin || (normalAdmin ? hasAdminPermission(user, 'manage_grievances') : isSchoolLead);
  const showMySchedule = !superAdmin && !normalAdmin && !isSchoolLead;

  const navItems = user
    ? [
        { key: 'overview', icon: '📊', labelEn: 'Overview', labelHi: 'अवलोकन', visible: true },
        { key: 'users', icon: '👑', labelEn: 'Admins & Powers', labelHi: 'एडमिन व अधिकार प्रबंधन', visible: canManageUsers },
        { key: 'magazine', icon: '📖', labelEn: superAdmin ? 'Magazine & Transfer' : 'Digital Magazine', labelHi: superAdmin ? 'पत्रिका व हस्तांतरण' : 'डिजिटल पत्रिका', visible: canEditMagazine },
        { key: 'staff-directory', icon: '👨‍🏫', labelEn: 'Staff Directory', labelHi: 'स्टाफ़ सूची प्रबंधन', visible: canEditStaff },
        { key: 'proxy', icon: '🔄', labelEn: 'Smart Proxy Manager', labelHi: 'स्मार्ट प्रॉक्सी', visible: canManageProxy },
        { key: 'timetable-manager', icon: '📅', labelEn: 'Timetable Manager', labelHi: 'समय-सारणी प्रबंधन', visible: canManageTimetable },
        { key: 'my-schedule', icon: '🗓️', labelEn: 'My Timetable & Proxies', labelHi: 'मेरी समय-सारणी व प्रॉक्सी', visible: showMySchedule },
        { key: 'sqaf', icon: '📁', labelEn: 'SQAF / Committee Upload', labelHi: 'SQAF / समिति दस्तावेज़', visible: canAccessSqaf },
        { key: 'ict', icon: '💻', labelEn: 'ICT & Lab Tracker', labelHi: 'आईसीटी लैब ट्रैकर', visible: canAccessIct },
        { key: 'epatrika', icon: '✍️', labelEn: 'E-Patrika Queue', labelHi: 'ई-पत्रिका समीक्षा', visible: canModerateEpatrika },
        { key: 'content', icon: '📢', labelEn: 'Notices, Notes & Gallery', labelHi: 'सूचना, नोट्स व गैलरी', visible: canAccessContent },
        { key: 'grievances', icon: '🔒', labelEn: 'Grievance Inbox', labelHi: 'गोपनीय शिकायतें', visible: canAccessGrievances },
      ].filter((item) => item.visible)
    : [];

  // Safely fall back to overview if the current tab is not permitted for this user
  useEffect(() => {
    if (!verifying && user && navItems.length > 0 && !navItems.some((item) => item.key === activeTab)) {
      setActiveTab('overview');
    }
  }, [verifying, user, activeTab, navItems]);

  if (verifying) {
    return (
      <div className="container section" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
        <p style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
          {lang === 'hi' ? 'सत्र सत्यापित हो रहा है...' : 'Verifying session...'}
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login');
  };

  const normalAdminPowerCount = normalAdmin ? countEnabledPermissions(user.admin_permissions) : 0;

  return (
    <div className="admin-shell">
      <SeoHead
        title={
          lang === 'hi'
            ? 'प्रशासन केंद्र | पीएम श्री कन्या उ.मा.वि. डबरा'
            : 'Admin Hub | PM SHRI GGHS Dabra'
        }
        description="Internal administrative dashboard for PM SHRI Govt Girls High School, Dabra."
        path="/dashboard"
        lang={lang}
        noindex
      />
      <header className="admin-topbar">
        <div className="admin-topbar-brand">
          <button
            type="button"
            className="admin-hamburger-btn"
            aria-label={mobileNavOpen ? 'Close dashboard menu' : 'Open dashboard menu'}
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen((prev) => !prev)}
          >
            {mobileNavOpen ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
          <div>
            <strong>
              {lang === 'hi'
                ? 'पीएम श्री कन्या उ.मा.वि. डबरा — प्रशासन केंद्र'
                : 'PM SHRI GGHS Dabra — Admin Hub'}
            </strong>
            <div style={{ fontSize: '0.82rem', opacity: 0.95, display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginTop: '0.12rem' }}>
              <span>{user.name}</span>
              {superAdmin ? (
                <span className="role-badge-super">👑 {lang === 'hi' ? 'सुपर एडमिन' : 'Super Admin'}</span>
              ) : normalAdmin ? (
                <span className="badge badge-info" style={{ fontSize: '0.72rem' }}>
                  🛡️ {lang === 'hi'
                    ? `सामान्य एडमिन (${normalAdminPowerCount}/${ALL_PERMISSION_KEYS.length} अधिकार)`
                    : `Normal Admin (${normalAdminPowerCount}/${ALL_PERMISSION_KEYS.length} powers)`}
                </span>
              ) : (
                <span>• {formatRoleLabel(user.role, lang)}</span>
              )}
            </div>
          </div>
        </div>

        <div className="admin-topbar-actions">
          <button type="button" className="util-btn active" onClick={toggleLanguage}>
            {lang === 'hi' ? 'English' : 'हिंदी'}
          </button>
          <button type="button" className="util-btn" onClick={toggleTheme}>
            {theme === 'light' ? 'Dark' : 'Light'}
          </button>
          <Link to="/" className="util-btn" style={{ display: 'inline-flex', alignItems: 'center' }}>
            {lang === 'hi' ? 'मुख्य पृष्ठ' : 'Public Site'}
          </Link>
          <button type="button" className="util-btn" onClick={handleLogout}>
            {lang === 'hi' ? 'लॉगआउट' : 'Sign Out'}
          </button>
        </div>
      </header>

      <div className="admin-body">
        {mobileNavOpen && (
          <div
            className="admin-drawer-backdrop"
            aria-hidden="true"
            onClick={() => setMobileNavOpen(false)}
          />
        )}
        <aside className={`admin-sidebar ${mobileNavOpen ? 'open' : ''}`} aria-label="Admin navigation">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`nav-item-btn ${activeTab === item.key ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(item.key);
                setMobileNavOpen(false);
              }}
            >
              <span aria-hidden="true">{item.icon}</span>
              <span>{lang === 'hi' ? item.labelHi : item.labelEn}</span>
            </button>
          ))}

          <div className="admin-mobile-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={toggleLanguage}>
              {lang === 'hi' ? 'English' : 'हिंदी'}
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={toggleTheme}>
              {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </button>
            <Link to="/" className="btn btn-outline btn-sm" onClick={() => setMobileNavOpen(false)}>
              {lang === 'hi' ? 'मुख्य पृष्ठ' : 'Public Site'}
            </Link>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleLogout}>
              {lang === 'hi' ? 'लॉगआउट' : 'Sign Out'}
            </button>
          </div>
        </aside>

        <main className="admin-content">
          {activeTab === 'overview' && <OverviewPanel user={user} onNavigate={setActiveTab} />}
          {activeTab === 'users' && canManageUsers && <UserManager currentUser={user} />}
          {activeTab === 'magazine' && canEditMagazine && <MagazineManager currentUser={user} />}
          {activeTab === 'staff-directory' && canEditStaff && <StaffDirectoryManager currentUser={user} />}
          {activeTab === 'proxy' && canManageProxy && <ProxyManager />}
          {activeTab === 'timetable-manager' && canManageTimetable && <TimetableManager />}
          {activeTab === 'my-schedule' && showMySchedule && <MyTimetablePanel user={user} />}
          {activeTab === 'sqaf' && canAccessSqaf && <SqafVault user={user} />}
          {activeTab === 'ict' && canAccessIct && <IctAssetTracker user={user} />}
          {activeTab === 'epatrika' && canModerateEpatrika && <EpatrikaModeration />}
          {activeTab === 'content' && canAccessContent && <ContentManager user={user} />}
          {activeTab === 'grievances' && canAccessGrievances && <GrievanceInbox />}
        </main>
      </div>
    </div>
  );
}
