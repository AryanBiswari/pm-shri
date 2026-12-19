import React, { useEffect, useState } from 'react';
import '../styles/public.css';
import { apiRequest } from '../utils/api';
import TopIdentityBar from '../components/public/TopIdentityBar';
import HeroAndTicker from '../components/public/HeroAndTicker';
import StatsStrip from '../components/public/StatsStrip';
import PrincipalAndNotices from '../components/public/PrincipalAndNotices';
import PillarsBento from '../components/public/PillarsBento';
import TalentSpotlight from '../components/public/TalentSpotlight';
import SelfServiceDock from '../components/public/SelfServiceDock';
import GalleryAndFooter from '../components/public/GalleryAndFooter';
import AboutUsTab from '../components/public/AboutUsTab';
import AcademicsStaffTab from '../components/public/AcademicsStaffTab';
import ContactUsTab from '../components/public/ContactUsTab';
import SchoolChatbot from '../components/public/SchoolChatbot';

const VALID_TABS = new Set(['home', 'about', 'academics', 'infrastructure', 'notices', 'contact']);

function getInitialTab() {
  const hash = (window.location.hash || '').replace('#', '');
  return VALID_TABS.has(hash) ? hash : 'home';
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState(getInitialTab);
  const [data, setData] = useState({
    stats: [],
    urgentTicker: [],
    notices: [],
    toppers: [],
    epatrikaHighlights: [],
    gallery: [],
  });
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/public/home')
      .then((res) => setData(res))
      .catch((err) => setError(err.message));
  }, []);

  const handleSelectTab = (tabKey) => {
    setActiveTab(tabKey);
    window.history.replaceState(null, '', `#${tabKey}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div>
      <TopIdentityBar activeTab={activeTab} onSelectTab={handleSelectTab} />
      <main>
        {error && (
          <div className="container" style={{ marginTop: '1rem' }}>
            <div className="card" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
              {error}
            </div>
          </div>
        )}

        {activeTab === 'home' && (
          <>
            <HeroAndTicker urgentNotices={data.urgentTicker} onNavigateTab={handleSelectTab} />
            <StatsStrip stats={data.stats} />
            <PrincipalAndNotices notices={data.notices} />
            <TalentSpotlight toppers={data.toppers} epatrika={data.epatrikaHighlights} />
          </>
        )}

        {activeTab === 'about' && <AboutUsTab />}

        {activeTab === 'academics' && <AcademicsStaffTab toppers={data.toppers} />}

        {activeTab === 'infrastructure' && (
          <>
            <PillarsBento />
            <GalleryAndFooter gallery={data.gallery} showAlbum showFacultyWall />
          </>
        )}

        {activeTab === 'notices' && (
          <>
            <PrincipalAndNotices notices={data.notices} />
            <SelfServiceDock />
          </>
        )}

        {activeTab === 'contact' && <ContactUsTab />}

        {activeTab !== 'infrastructure' && (
          <GalleryAndFooter gallery={data.gallery} showAlbum={false} showFacultyWall={false} />
        )}
      </main>
      <SchoolChatbot
        notices={data.notices}
        toppers={data.toppers}
        onNavigateTab={handleSelectTab}
      />
    </div>
  );
}
