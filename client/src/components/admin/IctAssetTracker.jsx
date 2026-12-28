import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api';
import { useLanguage } from '../../context/LanguageContext';
import { hasAdminPermission, isNormalAdmin, isSuperAdmin } from '../../utils/permissions';

export default function IctAssetTracker({ user }) {
  const { lang } = useLanguage();
  const isPrincipalOrVP = isSuperAdmin(user)
    || (isNormalAdmin(user)
      ? hasAdminPermission(user, 'manage_ict')
      : Boolean(user && ['PRINCIPAL', 'VICE_PRINCIPAL'].includes(user.role)));
  const [assets, setAssets] = useState([]);
  const [newAsset, setNewAsset] = useState({
    asset_code: '',
    item_name: '',
    location: 'Computer Lab',
    status: 'WORKING',
    remarks: '',
  });
  const [msg, setMsg] = useState('');

  const loadAssets = () => {
    apiRequest('/api/admin/ict-assets')
      .then((res) => setAssets(res.assets || []))
      .catch(() => setAssets([]));
  };

  useEffect(() => {
    loadAssets();
  }, []);

  const handleToggleStatus = async (asset) => {
    const nextStatus = asset.status === 'WORKING' ? 'NEEDS_REPAIR' : 'WORKING';
    await apiRequest(`/api/admin/ict-assets/${asset.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus, remarks: asset.remarks }),
    });
    loadAssets();
  };

  const handleUpdateRemarks = async (asset, remarks) => {
    await apiRequest(`/api/admin/ict-assets/${asset.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ remarks }),
    });
    loadAssets();
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await apiRequest('/api/admin/ict-assets', {
        method: 'POST',
        body: JSON.stringify(newAsset),
      });
      setNewAsset({ asset_code: '', item_name: '', location: 'Computer Lab', status: 'WORKING', remarks: '' });
      setMsg(lang === 'hi' ? 'उपकरण जोड़ा गया।' : 'ICT asset added.');
      loadAssets();
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <div>
      <h2 className="section-title">
        {lang === 'hi' ? 'आईसीटी एवं कंप्यूटर लैब उपकरण ट्रैकर' : 'ICT & Computer Lab Asset Tracker'}
      </h2>
      <p className="section-subtitle">
        {lang === 'hi'
          ? 'लैब कंप्यूटर, स्मार्ट बोर्ड और प्रोजेक्टर की कार्यशील स्थिति की निगरानी।'
          : 'Monitor Computer Lab PCs, smart boards, and projectors (Working vs Needs Repair).'}
      </p>

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Item</th>
                <th>Location</th>
                <th>Status</th>
                <th>Remarks</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {assets.map((asset) => (
                <tr key={asset.id}>
                  <td><strong>{asset.asset_code}</strong></td>
                  <td>{asset.item_name}</td>
                  <td>{asset.location}</td>
                  <td>
                    <span className={`badge ${asset.status === 'WORKING' ? 'badge-success' : 'badge-urgent'}`}>
                      {asset.status}
                    </span>
                  </td>
                  <td>
                    <input
                      className="form-control"
                      style={{ minHeight: '36px', fontSize: '0.85rem' }}
                      defaultValue={asset.remarks || ''}
                      onBlur={(e) => {
                        if (e.target.value !== (asset.remarks || '')) {
                          handleUpdateRemarks(asset, e.target.value);
                        }
                      }}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => handleToggleStatus(asset)}
                    >
                      {asset.status === 'WORKING' ? 'Mark Repair' : 'Mark Working'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isPrincipalOrVP && (
        <div className="card">
          <h3 style={{ marginTop: 0, color: 'var(--primary)' }}>
            {lang === 'hi' ? 'नया उपकरण जोड़ें' : 'Add New ICT Asset'}
          </h3>
          <form onSubmit={handleAdd}>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Asset Code *</label>
                <input
                  className="form-control"
                  required
                  placeholder="ICT-PC-04"
                  value={newAsset.asset_code}
                  onChange={(e) => setNewAsset({ ...newAsset, asset_code: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Location *</label>
                <select
                  className="form-control"
                  value={newAsset.location}
                  onChange={(e) => setNewAsset({ ...newAsset, location: e.target.value })}
                >
                  <option value="Computer Lab">Computer Lab</option>
                  <option value="Smart Class">Smart Class</option>
                </select>
              </div>
            </div>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Item Name *</label>
                <input
                  className="form-control"
                  required
                  value={newAsset.item_name}
                  onChange={(e) => setNewAsset({ ...newAsset, item_name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Remarks</label>
                <input
                  className="form-control"
                  value={newAsset.remarks}
                  onChange={(e) => setNewAsset({ ...newAsset, remarks: e.target.value })}
                />
              </div>
            </div>
            {msg && <p style={{ color: 'var(--primary)', fontWeight: 600 }}>{msg}</p>}
            <button type="submit" className="btn btn-primary">Add Asset</button>
          </form>
        </div>
      )}
    </div>
  );
}
