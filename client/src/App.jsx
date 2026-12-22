import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage pageKey="home" />} />
          <Route path="/about" element={<HomePage pageKey="about" />} />
          <Route path="/academics" element={<HomePage pageKey="academics" />} />
          <Route path="/nep-labs" element={<HomePage pageKey="nep-labs" />} />
          <Route path="/digital-magazine" element={<HomePage pageKey="digital-magazine" />} />
          <Route path="/scholarships" element={<HomePage pageKey="scholarships" />} />
          <Route path="/notices" element={<HomePage pageKey="notices" />} />
          <Route path="/gallery" element={<HomePage pageKey="gallery" />} />
          <Route path="/admissions" element={<HomePage pageKey="admissions" />} />
          <Route path="/contact" element={<HomePage pageKey="contact" />} />

          {/* Private / Admin / Staff Portal Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/admin" element={<Navigate to="/dashboard" replace />} />
          <Route path="/staff" element={<Navigate to="/login" replace />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}
