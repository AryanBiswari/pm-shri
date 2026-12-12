import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api';
import { useLanguage } from '../../context/LanguageContext';

export default function GrievanceInbox() {
  const { lang } = useLanguage();
  const [grievances, setGrievances] = useState([]);
  const [notes, setNotes] = useState({});

  const loadGrievances = () => {
    apiRequest('/api/admin/grievances')
      .then((res) => setGrievances(res.grievances || []))
      .catch(() => setGrievances([]));
  };

  useEffect(() => {
    loadGrievances();
  }, []);

  const handleResolveToggle = async (g) => {
    await apiRequest(`/api/admin/grievances/${g.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        is_resolved: !g.is_resolved,
        admin_note: notes[g.id] !== undefined ? notes[g.id] : g.admin_note,
      }),
    });
    loadGrievances();
  };

  return (
    <div>
      <h2 className="section-title">
        {lang === 'hi' ? 'प्राचार्य गोपनीय सुरक्षा एवं सुझाव इनबॉक्स' : "Principal's Confidential Grievance Inbox"}
      </h2>
      <p className="section-subtitle">
        {lang === 'hi'
          ? 'छात्राओं व अभिभावकों द्वारा भेजी गई गोपनीय शिकायतें एवं सुझाव (केवल प्राचार्य/उप-प्राचार्य हेतु)।'
          : 'Anonymous student and parent safety/facility reports (visible only to Principal & Vice Principal).'}
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {grievances.length === 0 ? (
          <div className="card" style={{ color: 'var(--text-muted)' }}>No grievances reported.</div>
        ) : (
          grievances.map((g) => (
            <div key={g.id} className="card">
              <div className="notice-meta">
                <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                  <span className="badge badge-info">{g.category}</span>
                  <span className={`badge ${g.is_resolved ? 'badge-success' : 'badge-urgent'}`}>
                    {g.is_resolved ? 'RESOLVED' : 'OPEN'}
                  </span>
                </div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {new Date(g.created_at).toLocaleString('en-IN')}
                </span>
              </div>

              <p style={{ margin: '0.4rem 0 0.75rem', fontWeight: 500 }}>{g.message}</p>

              <div className="form-group">
                <label className="form-label">Action / Resolution Note</label>
                <input
                  className="form-control"
                  value={notes[g.id] !== undefined ? notes[g.id] : g.admin_note || ''}
                  onChange={(e) => setNotes({ ...notes, [g.id]: e.target.value })}
                  placeholder="Record action taken..."
                />
              </div>

              <button
                type="button"
                className={`btn btn-sm ${g.is_resolved ? 'btn-outline' : 'btn-primary'}`}
                onClick={() => handleResolveToggle(g)}
              >
                {g.is_resolved ? 'Reopen Case' : '✓ Mark Resolved'}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
