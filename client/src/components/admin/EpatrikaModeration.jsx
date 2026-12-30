import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api';
import { useLanguage } from '../../context/LanguageContext';

export default function EpatrikaModeration() {
  const { lang, pick } = useLanguage();
  const [entries, setEntries] = useState([]);
  const [filter, setFilter] = useState('PENDING');
  const [transferMsg, setTransferMsg] = useState({ id: null, text: '', isError: false });
  const [transferringId, setTransferringId] = useState(null);

  const loadEntries = () => {
    apiRequest(`/api/admin/epatrika?status=${filter}`)
      .then((res) => setEntries(res.entries || []))
      .catch(() => setEntries([]));
  };

  useEffect(() => {
    loadEntries();
  }, [filter]);

  const handleModerate = async (id, status) => {
    await apiRequest(`/api/admin/epatrika/${id}/moderate`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    loadEntries();
  };

  const handleTransferToMagazine = async (id) => {
    setTransferringId(id);
    setTransferMsg({ id: null, text: '', isError: false });
    try {
      const res = await apiRequest('/api/admin/magazine/transfer-epatrika', {
        method: 'POST',
        body: JSON.stringify({ entryId: id }),
      });
      setTransferMsg({
        id,
        text: lang === 'hi'
          ? `✓ पत्रिका में पृष्ठ ${res.pageNumber} के रूप में जोड़ा गया (कुल ${res.totalPages} पृष्ठ)`
          : `✓ Added to Magazine as Page ${res.pageNumber} (Total ${res.totalPages} pages)`,
        isError: false,
      });
    } catch (err) {
      setTransferMsg({
        id,
        text: err.message || 'Could not transfer entry to magazine.',
        isError: true,
      });
    } finally {
      setTransferringId(null);
    }
  };

  return (
    <div>
      <h2 className="section-title">
        {lang === 'hi' ? 'ई-पत्रिका समीक्षा कतार' : 'E-Patrika Moderation Queue'}
      </h2>
      <p className="section-subtitle">
        {lang === 'hi'
          ? 'छात्राओं द्वारा भेजी गई कविताओं, निबंधों व विज्ञान मॉडलों को एक क्लिक में स्वीकृत करें।'
          : 'Preview student submissions and approve or reject with one click.'}
      </p>

      <div className="tab-bar">
        {['PENDING', 'APPROVED', 'REJECTED', 'ALL'].map((st) => (
          <button
            key={st}
            type="button"
            className={`tab-btn ${filter === st ? 'active' : ''}`}
            onClick={() => setFilter(st)}
          >
            {st}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {entries.length === 0 ? (
          <div className="card" style={{ color: 'var(--text-muted)' }}>
            {lang === 'hi' ? 'इस श्रेणी में कोई प्रविष्टि नहीं है।' : 'No entries in this queue.'}
          </div>
        ) : (
          entries.map((entry) => (
            <div key={entry.id} className="card">
              <div className="notice-meta">
                <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                  <span className="badge badge-info">{entry.entry_type}</span>
                  <span
                    className={`badge ${
                      entry.status === 'APPROVED'
                        ? 'badge-success'
                        : entry.status === 'REJECTED'
                        ? 'badge-urgent'
                        : 'badge-info'
                    }`}
                  >
                    {entry.status}
                  </span>
                </div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {entry.student_name} ({entry.class_grade})
                </span>
              </div>

              <strong style={{ color: 'var(--primary)', display: 'block', marginBottom: '0.35rem' }}>
                {pick(entry, 'title')}
              </strong>
              <p style={{ margin: '0 0 0.75rem' }}>{entry.content}</p>
              {entry.media_url && (
                <img
                  src={entry.media_url}
                  alt={pick(entry, 'title')}
                  style={{ maxHeight: '180px', borderRadius: '6px', marginBottom: '0.75rem' }}
                />
              )}

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {entry.status !== 'APPROVED' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleModerate(entry.id, 'APPROVED')}
                  >
                    ✓ Approve
                  </button>
                )}
                {entry.status !== 'REJECTED' && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleModerate(entry.id, 'REJECTED')}
                  >
                    ✕ Reject
                  </button>
                )}
                {entry.status === 'APPROVED' && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ borderColor: 'var(--primary)', color: 'var(--primary)' }}
                    disabled={transferringId === entry.id}
                    onClick={() => handleTransferToMagazine(entry.id)}
                  >
                    {transferringId === entry.id
                      ? (lang === 'hi' ? 'जोड़ा जा रहा है...' : 'Transferring...')
                      : (lang === 'hi' ? '📤 पत्रिका में जोड़ें' : '📤 Transfer to Magazine')}
                  </button>
                )}
              </div>
              {transferMsg.id === entry.id && (
                <p
                  style={{
                    margin: '0.55rem 0 0',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    color: transferMsg.isError ? 'var(--danger)' : 'var(--success)',
                  }}
                >
                  {transferMsg.text}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
