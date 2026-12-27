import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { apiRequest, setAuthSession } from '../utils/api';
import TopIdentityBar from '../components/public/TopIdentityBar';
import PasswordInput from '../components/common/PasswordInput';
import SeoHead from '../components/common/SeoHead';

export default function LoginPage() {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setAuthSession(res.token, res.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <SeoHead
        title={
          lang === 'hi'
            ? 'स्टाफ एवं प्राचार्य लॉगिन | पीएम श्री कन्या विद्यालय डबरा'
            : 'Staff & Principal Login | PM SHRI GGHS Dabra'
        }
        description="Internal staff and principal login portal for PM SHRI Govt Girls High School, Dabra."
        path="/login"
        lang={lang}
        noindex
      />
      <TopIdentityBar />
      <main className="container section" style={{ maxWidth: '480px' }}>
        <div className="card">
          <h1 className="section-title">
            {lang === 'hi' ? 'स्टाफ एवं प्राचार्य लॉगिन' : 'Staff & Principal Login'}
          </h1>
          <p className="section-subtitle">
            {lang === 'hi'
              ? 'पीएम श्री प्रशासन पोर्टल में प्रवेश के लिए अपनी आईडी दर्ज करें।'
              : 'Sign in with your school staff credentials to access the Admin Hub.'}
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="login-email" className="form-label">{lang === 'hi' ? 'ईमेल' : 'Email'}</label>
              <input
                id="login-email"
                type="email"
                className="form-control"
                required
                placeholder="principal@pmshridabra.edu.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password" className="form-label">{lang === 'hi' ? 'पासवर्ड' : 'Password'}</label>
              <PasswordInput
                id="login-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <p style={{ color: 'var(--danger)', fontWeight: 600 }}>{error}</p>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading
                  ? lang === 'hi'
                    ? 'प्रवेश हो रहा है...'
                    : 'Signing in...'
                  : lang === 'hi'
                  ? 'लॉगिन करें'
                  : 'Sign In'}
              </button>
              <Link to="/" className="btn btn-outline">
                {lang === 'hi' ? 'मुख्य पृष्ठ' : 'Back to Home'}
              </Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
