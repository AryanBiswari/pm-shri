import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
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
          <Route path="/notices" element={<HomePage pageKey="home" />} />
          <Route path="/gallery" element={<HomePage pageKey="gallery" />} />
          <Route path="/admissions" element={<HomePage pageKey="admissions" />} />
          <Route path="/contact" element={<HomePage pageKey="contact" />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}
