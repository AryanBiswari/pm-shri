import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api';
import { useLanguage } from '../../context/LanguageContext';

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

  const isPrincipalOrVP = ['PRINCIPAL', 'VICE_PRINCIPAL'].includes(user.role);

  return (
    <div>
      <h2 className="section-title">
        {lang === 'hi' ? 'प्रशासन अवलोकन एवं त्वरित कार्य' : 'Command Center Overview'}
      </h2>
      <p className="section-subtitle">
        {lang === 'hi'
          ? `स्वागत है, ${user.name} (${user.role})`
          : `Welcome, ${user.name} (${user.role})`}
      </p>

      <div className="grid grid-4" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card">
          <div className="stat-value">{overview.pendingEpatrikaCount}</div>
          <div className="stat-label">
            {lang === 'hi' ? 'लंबित ई-पत्रिका प्रविष्टियां' : 'Pending E-Patrika'}
          </div>
        </div>

        {isPrincipalOrVP && (
          <div className="stat-card" style={{ borderTopColor: 'var(--danger)' }}>
            <div className="stat-value" style={{ color: 'var(--danger)' }}>
              {overview.unresolvedGrievancesCount ?? 0}
            </div>
            <div className="stat-label">
              {lang === 'hi' ? 'अनसुलझी सुरक्षा/सुझाव शिकायतें' : 'Unresolved Grievances'}
            </div>
          </div>
        )}

        <div className="stat-card" style={{ borderTopColor: 'var(--warning)' }}>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>
            {overview.faultyIctCount}
          </div>
          <div className="stat-label">
            {lang === 'hi' ? 'मरम्मत योग्य आईसीटी उपकरण' : 'ICT Assets Need Repair'}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-value">{overview.todayProxyCount}</div>
          <div className="stat-label">
            {lang === 'hi' ? 'आज की प्रॉक्सी व्यवस्था' : "Today's Proxy Assignments"}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
          {lang === 'hi' ? 'त्वरित कार्य' : 'Quick Actions'}
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('proxy')}>
            🔄 {lang === 'hi' ? 'प्रॉक्सी / वैकल्पिक शिक्षक' : 'Assign Smart Proxy'}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => onNavigate('content')}>
            📢 {lang === 'hi' ? 'नई सूचना प्रकाशित करें' : 'Publish Bilingual Notice'}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => onNavigate('sqaf')}>
            📁 {lang === 'hi' ? 'SQAF निरीक्षण वॉल्ट' : 'SQAF Inspection Vault'}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => onNavigate('ict')}>
            💻 {lang === 'hi' ? 'आईसीटी लैब स्थिति' : 'ICT Lab Tracker'}
          </button>
        </div>
      </div>
    </div>
  );
}
