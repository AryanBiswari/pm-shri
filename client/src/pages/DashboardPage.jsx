import React, { useState } from 'react';
import { Navigate, Link, useNavigate } from 'react-router-dom';
import '../styles/dashboard.css';
import { useLanguage } from '../context/LanguageContext';
import { getStoredUser, clearAuthSession } from '../utils/api';
import OverviewPanel from '../components/admin/OverviewPanel';
import ProxyManager from '../components/admin/ProxyManager';
import SqafVault from '../components/admin/SqafVault';
import IctAssetTracker from '../components/admin/IctAssetTracker';
import EpatrikaModeration from '../components/admin/EpatrikaModeration';
import ContentManager from '../components/admin/ContentManager';
import GrievanceInbox from '../components/admin/GrievanceInbox';

export default function DashboardPage() {
  const { lang, toggleLanguage, theme, toggleTheme } = useLanguage();
  const navigate = useNavigate();
  const user = getStoredUser();
  const [activeTab, setActiveTab] = useState('overview');

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const isPrincipalOrVP = ['PRINCIPAL', 'VICE_PRINCIPAL'].includes(user.role);
  const canModerateEpatrika = isPrincipalOrVP || user.is_epatrika_editor;

  const navItems = [
    { key: 'overview', icon: '📊', labelEn: 'Overview', labelHi: 'अवलोकन', visible: true },
    { key: 'proxy', icon: '🔄', labelEn: 'Smart Proxy Manager', labelHi: 'स्मार्ट प्रॉक्सी', visible: true },
    { key: 'sqaf', icon: '📁', labelEn: 'SQAF Inspection Vault', labelHi: 'SQAF निरीक्षण वॉल्ट', visible: true },
    { key: 'ict', icon: '💻', labelEn: 'ICT & Lab Tracker', labelHi: 'आईसीटी लैब ट्रैकर', visible: true },
    { key: 'epatrika', icon: '✍️', labelEn: 'E-Patrika Queue', labelHi: 'ई-पत्रिका समीक्षा', visible: canModerateEpatrika },
    { key: 'content', icon: '📢', labelEn: 'Content & Notices', labelHi: 'सूचना व सामग्री', visible: true },
    { key: 'grievances', icon: '🔒', labelEn: 'Grievance Inbox', labelHi: 'गोपनीय शिकायतें', visible: isPrincipalOrVP },
  ].filter((item) => item.visible);

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login');
  };

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div>
          <strong>
            {lang === 'hi'
              ? 'पीएम श्री कन्या उ.मा.वि. डबरा — प्रशासन केंद्र'
              : 'PM SHRI GGHS Dabra — Admin Hub'}
          </strong>
          <div style={{ fontSize: '0.82rem', opacity: 0.9 }}>
            {user.name} • {user.role}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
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
        <aside className="admin-sidebar" aria-label="Admin navigation">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`nav-item-btn ${activeTab === item.key ? 'active' : ''}`}
              onClick={() => setActiveTab(item.key)}
            >
              <span aria-hidden="true">{item.icon}</span>
              <span>{lang === 'hi' ? item.labelHi : item.labelEn}</span>
            </button>
          ))}
        </aside>

        <main className="admin-content">
          {activeTab === 'overview' && <OverviewPanel user={user} onNavigate={setActiveTab} />}
          {activeTab === 'proxy' && <ProxyManager />}
          {activeTab === 'sqaf' && <SqafVault user={user} />}
          {activeTab === 'ict' && <IctAssetTracker />}
          {activeTab === 'epatrika' && canModerateEpatrika && <EpatrikaModeration />}
          {activeTab === 'content' && <ContentManager user={user} />}
          {activeTab === 'grievances' && isPrincipalOrVP && <GrievanceInbox />}
        </main>
      </div>
    </div>
  );
}
