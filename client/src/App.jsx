import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';

export default function App() {
  useEffect(() => {
    const isEditable = (target) =>
      target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);

    const handleContextMenu = (e) => {
      if (!isEditable(e.target)) {
        e.preventDefault();
      }
    };

    const handleCopyOrCut = (e) => {
      if (!isEditable(e.target)) {
        e.preventDefault();
      }
    };

    const handleKeyDown = (e) => {
      const key = (e.key || '').toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;
      if (
        e.key === 'F12' ||
        (ctrlOrMeta && e.shiftKey && ['i', 'j', 'c'].includes(key)) ||
        (ctrlOrMeta && ['u', 's'].includes(key)) ||
        (ctrlOrMeta && key === 'c' && !isEditable(e.target))
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('copy', handleCopyOrCut);
    document.addEventListener('cut', handleCopyOrCut);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('copy', handleCopyOrCut);
      document.removeEventListener('cut', handleCopyOrCut);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage pageKey="home" />} />
          <Route path="/about" element={<HomePage pageKey="about" />} />
          <Route path="/academics" element={<HomePage pageKey="academics" />} />
          <Route path="/nep-labs" element={<HomePage pageKey="nep-labs" />} />
          <Route path="/infrastructure" element={<Navigate to="/nep-labs" replace />} />
          <Route path="/digital-magazine" element={<HomePage pageKey="digital-magazine" />} />
          <Route path="/scholarships" element={<HomePage pageKey="scholarships" />} />
          <Route path="/notices" element={<Navigate to="/" replace />} />
          <Route path="/gallery" element={<HomePage pageKey="gallery" />} />
          <Route path="/admissions" element={<HomePage pageKey="admissions" />} />
          <Route path="/contact" element={<HomePage pageKey="contact" />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}
