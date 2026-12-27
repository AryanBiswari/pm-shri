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
import DigitalMagazineReader from '../components/public/DigitalMagazineReader';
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

  // Support legacy hash links like /#about or /#infrastructure, and /notices?id= deep links
  useEffect(() => {
    const hash = (window.location.hash || '').replace('#', '').toLowerCase();
    const pathname = (window.location.pathname || '').toLowerCase();
    const params = new URLSearchParams(window.location.search);

    if (pageKey === 'home' && hash && TAB_TO_PATH[hash] && hash !== 'home') {
      navigate(TAB_TO_PATH[hash], { replace: true });
      return;
    }

    if (
      pageKey === 'home' &&
      (pathname === '/notices' || hash === 'notices' || hash === 'notice-board' || params.has('id'))
    ) {
      const timer = window.setTimeout(() => {
        const noticeSection = document.getElementById('notice-board');
        if (noticeSection) {
          noticeSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 150);
      return () => window.clearTimeout(timer);
    }

    return undefined;
  }, [pageKey, navigate, data.notices]);

  useEffect(() => {
    apiRequest('/api/public/home')
      .then((res) => setData(res))
      .catch((err) => setError(err.message));
  }, []);

  // Scroll-reveal observer for smooth entrance animations (with MutationObserver + safety fallback)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const selector = '.reveal, .reveal-scale';

    const revealAll = () => {
      document.querySelectorAll(selector).forEach((el) => el.classList.add('is-visible'));
    };

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      revealAll();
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
      { threshold: 0.01, rootMargin: '0px 0px 40px 0px' }
    );

    const observePending = (root = document) => {
      root.querySelectorAll?.(selector).forEach((el) => {
        if (!el.classList.contains('is-visible')) {
          observer.observe(el);
        }
      });
    };

    observePending();

    let mutationObserver;
    if (typeof MutationObserver !== 'undefined') {
      mutationObserver = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType !== 1) return;
            if (node.matches?.(selector) && !node.classList.contains('is-visible')) {
              observer.observe(node);
            }
            observePending(node);
          });
        });
      });
      mutationObserver.observe(document.body, { childList: true, subtree: true });
    }

    // Safety fallback so visible sections never remain stuck at opacity: 0
    const fallbackTimer = window.setTimeout(() => {
      document.querySelectorAll(selector).forEach((el) => {
        if (el.classList.contains('is-visible')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 120) {
          el.classList.add('is-visible');
          observer.unobserve(el);
        }
      });
    }, 900);

    const hardFallbackTimer = window.setTimeout(revealAll, 2000);

    return () => {
      observer.disconnect();
      mutationObserver?.disconnect();
      window.clearTimeout(fallbackTimer);
      window.clearTimeout(hardFallbackTimer);
    };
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
            <TalentSpotlight toppers={data.toppers} epatrika={data.epatrikaHighlights} showMagazineLink />
          </>
        )}

        {pageKey === 'about' && <AboutUsTab asPageHeading />}

        {pageKey === 'academics' && <AcademicsStaffTab asPageHeading />}

        {pageKey === 'nep-labs' && <PillarsBento asPageHeading />}

        {pageKey === 'digital-magazine' && (
          <>
            <DigitalMagazineReader asPageHeading />
            <TalentSpotlight toppers={data.toppers} epatrika={data.epatrikaHighlights} />
          </>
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
