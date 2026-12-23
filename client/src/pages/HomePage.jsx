import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/public.css';
import { apiRequest } from '../utils/api';
import { useLanguage } from '../context/LanguageContext';
import {
  PAGE_SEO,
  buildSchoolSchema,
  buildBreadcrumbSchema,
  buildWebPageSchema,
  buildNewsArticleSchema,
} from '../utils/seoConfig';
import SeoHead from '../components/common/SeoHead';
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
import AdmissionsTab from '../components/public/AdmissionsTab';
import SchoolChatbot from '../components/public/SchoolChatbot';

const TAB_TO_PATH = {
  home: '/',
  about: '/about',
  academics: '/academics',
  infrastructure: '/nep-labs',
  'nep-labs': '/nep-labs',
  'digital-magazine': '/digital-magazine',
  scholarships: '/scholarships',
  gallery: '/gallery',
  admissions: '/admissions',
  contact: '/contact',
};

export default function HomePage({ pageKey = 'home' }) {
  const { lang, pick } = useLanguage();
  const navigate = useNavigate();
  const [data, setData] = useState({
    stats: [],
    urgentTicker: [],
    notices: [],
    toppers: [],
    epatrikaHighlights: [],
    gallery: [],
  });
  const [error, setError] = useState('');

  // Support legacy hash links like /#about or /#infrastructure
  useEffect(() => {
    const hash = (window.location.hash || '').replace('#', '').toLowerCase();
    if (pageKey === 'home' && hash && TAB_TO_PATH[hash] && hash !== 'home') {
      navigate(TAB_TO_PATH[hash], { replace: true });
    }
  }, [pageKey, navigate]);

  useEffect(() => {
    apiRequest('/api/public/home')
      .then((res) => setData(res))
      .catch((err) => setError(err.message));
  }, []);

  // Scroll-reveal observer for smooth entrance animations
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const targets = document.querySelectorAll('.reveal, .reveal-scale');
    if (!targets.length) return undefined;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pageKey, data]);

  const handleSelectTab = (tabKey) => {
    const targetPath = TAB_TO_PATH[tabKey] || '/';
    navigate(targetPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const seoEntry = PAGE_SEO[pageKey] || PAGE_SEO.home;
  const localizedSeo = seoEntry[lang] || seoEntry.en;

  const schemas = useMemo(() => {
    const list = [];
    if (pageKey === 'home') {
      list.push(buildSchoolSchema());
      list.push(
        buildWebPageSchema({
          title: localizedSeo.title,
          description: localizedSeo.description,
          path: seoEntry.path,
          lang,
        })
      );
    } else {
      list.push(
        buildBreadcrumbSchema([
          { name: lang === 'hi' ? 'होम' : 'Home', url: '/' },
          { name: localizedSeo.breadcrumb, url: seoEntry.path },
        ])
      );
      list.push(
        buildWebPageSchema({
          title: localizedSeo.title,
          description: localizedSeo.description,
          path: seoEntry.path,
          lang,
        })
      );
    }

    if (pageKey === 'digital-magazine' && data.epatrikaHighlights?.length > 0) {
      const topEntry = data.epatrikaHighlights[0];
      list.push(
        buildNewsArticleSchema({
          headline: pick(topEntry, 'title') || localizedSeo.title,
          description: (topEntry.content || localizedSeo.description).slice(0, 160),
          path: seoEntry.path,
          image: topEntry.media_url || seoEntry.image,
          datePublished: topEntry.created_at,
          authorName: topEntry.student_name,
        })
      );
    }

    return list;
  }, [pageKey, seoEntry, localizedSeo, lang, data.epatrikaHighlights, pick]);

  return (
    <div>
      <SeoHead
        title={localizedSeo.title}
        description={localizedSeo.description}
        path={seoEntry.path}
        image={seoEntry.image}
        lang={lang}
        type={pageKey === 'digital-magazine' ? 'article' : 'website'}
        schemas={schemas}
      />

      <div className="scroll-progress-bar" aria-hidden="true" />
      <TopIdentityBar activeTab={pageKey} onSelectTab={handleSelectTab} />
      <main key={pageKey} className="page-view-enter">
        {error && (
          <div className="container" style={{ marginTop: '1rem' }}>
            <div className="card" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
              {error}
            </div>
          </div>
        )}

        {pageKey === 'home' && (
          <>
            <HeroAndTicker urgentNotices={data.urgentTicker} onNavigateTab={handleSelectTab} />
            <StatsStrip stats={data.stats} />
            <PrincipalAndNotices notices={data.notices} />
            <TalentSpotlight toppers={data.toppers} epatrika={data.epatrikaHighlights} />
          </>
        )}

        {pageKey === 'about' && <AboutUsTab asPageHeading />}

        {pageKey === 'academics' && <AcademicsStaffTab asPageHeading />}

        {pageKey === 'nep-labs' && <PillarsBento asPageHeading />}

        {pageKey === 'digital-magazine' && (
          <TalentSpotlight toppers={data.toppers} epatrika={data.epatrikaHighlights} asPageHeading />
        )}

        {pageKey === 'scholarships' && <SelfServiceDock defaultTool="scholarship" asPageHeading />}

        {pageKey === 'gallery' && (
          <GalleryAndFooter gallery={data.gallery} showAlbum showFacultyWall asPageHeading />
        )}

        {pageKey === 'admissions' && <AdmissionsTab asPageHeading />}

        {pageKey === 'contact' && <ContactUsTab asPageHeading />}

        {pageKey !== 'gallery' && (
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
