import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { apiRequest } from '../../utils/api';
import Tilt3D from '../common/Tilt3D';

const ALBUM_ITEMS = [
  { id: 'alb-1', category: 'NATIONAL', event_title_en: 'Har Ghar Tiranga Patriotic Assembly', event_title_hi: 'हर घर तिरंगा देशभक्ति सभा', image_url: '/assets/album/tiranga-assembly.webp' },
  { id: 'alb-2', category: 'NATIONAL', event_title_en: 'Independence Day Floral Tribute (15 Aug)', event_title_hi: 'स्वतंत्रता दिवस पुष्पांजलि समारोह', image_url: '/assets/album/aug15-tribute.webp' },
  { id: 'alb-3', category: 'CULTURAL', event_title_en: 'Guru Purnima Mahotsav in Smart Class', event_title_hi: 'स्मार्ट क्लास में गुरु पूर्णिमा महोत्सव', image_url: '/assets/album/guru-purnima.webp' },
  { id: 'alb-4', category: 'CULTURAL', event_title_en: "Teachers' Day Celebration", event_title_hi: 'शिक्षक दिवस समारोह', image_url: '/assets/album/teachers-day.webp' },
  { id: 'alb-5', category: 'STEM', event_title_en: 'Biology Lab Anatomy & Plant Cell Study', event_title_hi: 'जीवविज्ञान प्रयोगशाला अभ्यास', image_url: '/assets/album/bio-lab.webp' },
  { id: 'alb-6', category: 'STEM', event_title_en: 'Chemistry Lab Practical Session', event_title_hi: 'रसायन विज्ञान प्रयोगशाला सत्र', image_url: '/assets/album/lab-titration-2.webp' },
  { id: 'alb-7', category: 'ECO_VISITS', event_title_en: 'Green Campus Tree Plantation Drive', event_title_hi: 'हरित परिसर वृक्षारोपण अभियान', image_url: '/assets/album/green-plantation.webp' },
  { id: 'alb-8', category: 'ECO_VISITS', event_title_en: 'Vocational Industrial Visit — IT / ITES', event_title_hi: 'व्यावसायिक औद्योगिक भ्रमण — आईटी/आईटीईएस', image_url: '/assets/album/visit-it.webp' },
  { id: 'alb-9', category: 'ECO_VISITS', event_title_en: 'Vocational Industrial Visit — Beauty & Wellness', event_title_hi: 'औद्योगिक भ्रमण — ब्यूटी एंड वेलनेस', image_url: '/assets/album/visit-beauty.webp' },
  { id: 'alb-10', category: 'ECO_VISITS', event_title_en: 'Career & Polytechnic Guidance Seminar', event_title_hi: 'करियर एवं पॉलिटेक्निक मार्गदर्शन सेमिनार', image_url: '/assets/album/career-seminar.webp' },
  { id: 'alb-11', category: 'WELFARE', event_title_en: 'Free Bicycle Distribution Scheme', event_title_hi: 'निःशुल्क साइकिल वितरण योजना', image_url: '/assets/album/bicycle-scheme.webp' },
  { id: 'alb-12', category: 'WELFARE', event_title_en: 'Nasha Mukt Bharat Abhiyan Pledge', event_title_hi: 'नशा मुक्त भारत अभियान प्रतिज्ञा', image_url: '/assets/album/nasha-mukt-hall.webp' },
  { id: 'alb-13', category: 'WELFARE', event_title_en: 'Nasha Mukt Bharat Certificate Honor', event_title_hi: 'नशा मुक्त भारत प्रमाण-पत्र सम्मान', image_url: '/assets/album/nasha-mukt-cert.webp' },
  { id: 'alb-14', category: 'CULTURAL', event_title_en: 'Mere Sapno Ka Bharat Competition', event_title_hi: 'मेरे सपनों का भारत प्रतियोगिता सम्मान', image_url: '/assets/album/sapno-ka-bharat.webp' },
  { id: 'alb-15', category: 'CULTURAL', event_title_en: 'Viksit Bharat & Swachh Bharat Posters', event_title_hi: 'विकसित भारत एवं स्वच्छ भारत पोस्टर', image_url: '/assets/album/viksit-bharat-stage.webp' },
  { id: 'alb-16', category: 'CULTURAL', event_title_en: 'Classroom Art & Drawing Activity', event_title_hi: 'कक्षा चित्रकला एवं सृजन गतिविधि', image_url: '/assets/album/art-class.webp' },
  { id: 'alb-17', category: 'WELFARE', event_title_en: 'Inter-School Sports Ground Meet', event_title_hi: 'अंतर-विद्यालयीन क्रीड़ा प्रतियोगिता', image_url: '/assets/album/sports-ground.webp' },
  { id: 'alb-18', category: 'WELFARE', event_title_en: 'Morning Courtyard Assembly', event_title_hi: 'प्रातःकालीन प्रांगण प्रार्थना सभा', image_url: '/assets/album/morning-queue.webp' },
  { id: 'alb-19', category: 'WELFARE', event_title_en: 'SMC & Parent-Community Meeting', event_title_hi: 'शाला प्रबंधन समिति एवं अभिभावक बैठक', image_url: '/assets/album/smc-meeting.webp' },
  { id: 'alb-20', category: 'WELFARE', event_title_en: 'Students at School Gate (Sevarth Jaiye)', event_title_hi: 'विद्यालय मुख्य द्वार — सेवार्थ जाइए', image_url: '/assets/album/school-gate.webp' },
  { id: 'alb-21', category: 'CULTURAL', event_title_en: 'Maa Saraswati Vandana', event_title_hi: 'माँ सरस्वती वंदना', image_url: '/assets/album/saraswati-vandana.webp' },
];

const ALBUM_TABS = [
  { key: 'ALL', en: 'All Photos', hi: 'सभी फ़ोटो' },
  { key: 'NATIONAL', en: 'National Days', hi: 'राष्ट्रीय पर्व' },
  { key: 'CULTURAL', en: 'Cultural & Events', hi: 'सांस्कृतिक व आयोजन' },
  { key: 'STEM', en: 'Labs & STEM', hi: 'विज्ञान प्रयोगशाला' },
  { key: 'ECO_VISITS', en: 'Green & Visits', hi: 'हरित व भ्रमण' },
  { key: 'WELFARE', en: 'Campus & Welfare', hi: 'परिसर व योजनाएं' },
];

export default function GalleryAndFooter({ gallery = [], showAlbum = true, showFacultyWall = true }) {
  const { lang, t, pick } = useLanguage();
  const [lightboxItem, setLightboxItem] = useState(null);
  const [showSqafModal, setShowSqafModal] = useState(false);
  const [sqafDocs, setSqafDocs] = useState([]);
  const [albumFilter, setAlbumFilter] = useState('ALL');

  useEffect(() => {
    if (!lightboxItem && !showSqafModal) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxItem(null);
        setShowSqafModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxItem, showSqafModal]);

  const openSqaf = async () => {
    setShowSqafModal(true);
    try {
      const res = await apiRequest('/api/public/sqaf-public');
      setSqafDocs(res.documents || []);
    } catch {
      setSqafDocs([]);
    }
  };

  // Merge any custom DB-uploaded gallery photos (excluding old placeholder SVGs) with the curated Photo Album
  const customDbPhotos = gallery.filter((g) => g.image_url && !g.image_url.startsWith('/assets/gallery-'));
  const allAlbumPhotos = [...customDbPhotos, ...ALBUM_ITEMS];
  const visiblePhotos =
    albumFilter === 'ALL'
      ? allAlbumPhotos
      : allAlbumPhotos.filter((item) => item.category === albumFilter);

  return (
    <>
      {showFacultyWall && (
        <section className="container section" style={{ paddingBottom: '1rem' }}>
        <div className="card" style={{ padding: '1.25rem' }}>
          <div className="grid grid-2" style={{ alignItems: 'center', gap: '1.5rem' }}>
            <div>
              <span className="badge badge-info" style={{ marginBottom: '0.5rem' }}>
                {lang === 'hi' ? 'स्थापना वर्ष 1962 • संस्था कोड 141010' : 'Est. 1962 • Institution Code 141010'}
              </span>
              <h2 className="section-title" style={{ marginTop: 0 }}>
                {lang === 'hi' ? 'हमारा समर्पित शिक्षक परिवार एवं परिसर' : 'Our Dedicated Faculty & Heritage Campus'}
              </h2>
              <p className="section-subtitle" style={{ marginBottom: '0.65rem' }}>
                {lang === 'hi'
                  ? 'वर्ष 1962 में स्थापित पीएम श्री शासकीय कन्या उच्चतर माध्यमिक विद्यालय, डबरा (यूडाइस+ कोड: 23040120104) विगत छह दशकों से डबरा एवं आसपास के ग्रामीण अंचलों की बालिकाओं को गरिमामय व गुणवत्तापूर्ण शिक्षा प्रदान कर रहा है।'
                  : 'Established in 1962, PM SHRI Government Girls Higher Secondary School, Dabra (UDISE+ Code: 23040120104) has been a pillar of girls’ education for over six decades, nurturing confident and self-reliant young women across Dabra and nearby rural blocks.'}
              </p>
              <p className="section-subtitle" style={{ marginBottom: 0 }}>
                {lang === 'hi'
                  ? 'प्राचार्य डॉ. दयानंद भार्गव के नेतृत्व में हमारा अनुभवी एवं विषय-विशेषज्ञ शिक्षक दल एनईपी 2020 के अंतर्गत स्मार्ट क्लासरूम, विज्ञान प्रयोगशालाओं, व्यावसायिक शिक्षा (आईटी/आईटीईएस व ब्यूटी एंड वेलनेस) तथा सुरक्षित, हरित परिसर के निर्माण हेतु निरंतर समर्पित है।'
                  : 'Under the leadership of Principal Dr. Dayanand Bhargava, our experienced faculty of subject-specialist lecturers is dedicated to academic excellence (96.4% Board pass rate), NEP 2020 smart classrooms, STEM labs, vocational skill training, and a safe, green, values-driven campus.'}
              </p>
            </div>
            <img
              src="/assets/featured/faculty-wall.webp"
              alt="PM SHRI GGHS Dabra Faculty Group Photo"
              loading="lazy"
              style={{
                width: '100%',
                maxHeight: '260px',
                objectFit: 'cover',
                borderRadius: '12px',
                border: '1px solid var(--border)',
                cursor: 'pointer',
              }}
              onClick={() =>
                setLightboxItem({
                  event_title_en: 'PM SHRI GGHS Dabra Faculty (Est. 1962)',
                  event_title_hi: 'पीएम श्री शासकीय कन्या उ.मा.वि. डबरा शिक्षक परिवार',
                  image_url: '/assets/featured/faculty-wall.webp',
                })
              }
            />
          </div>
        </div>
      </section>
      )}

      {showAlbum && (
      <section id="school-album" className="container section">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            marginBottom: '1rem',
          }}
        >
          <div>
            <h2 className="section-title">
              {lang === 'hi' ? 'विद्यालय फोटो एल्बम एवं अनिवार्य प्रकटीकरण' : 'School Photo Album & Mandatory Disclosure'}
            </h2>
            <p className="section-subtitle" style={{ marginBottom: 0 }}>
              {t('gallerySub')}
            </p>
          </div>
          <button type="button" className="btn btn-outline" onClick={openSqaf}>
            📄 {t('sqafButton')}
          </button>
        </div>

        <div className="tab-bar" role="tablist" style={{ marginBottom: '1.25rem' }}>
          {ALBUM_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={albumFilter === tab.key}
              className={`tab-btn ${albumFilter === tab.key ? 'active' : ''}`}
              onClick={() => setAlbumFilter(tab.key)}
            >
              {lang === 'hi' ? tab.hi : tab.en}
            </button>
          ))}
        </div>

        <div className="gallery-grid">
          {visiblePhotos.map((item) => (
            <Tilt3D
              key={item.id}
              className="card gallery-card"
              maxTilt={8}
              scale={1.02}
              role="button"
              tabIndex={0}
              onClick={() => setLightboxItem(item)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setLightboxItem(item);
                }
              }}
            >
              <img src={item.image_url} alt={pick(item, 'event_title')} loading="lazy" />
              <div className="gallery-caption">
                <span className="badge badge-info" style={{ marginBottom: '0.35rem' }}>
                  {item.category}
                </span>
                <div>{pick(item, 'event_title')}</div>
              </div>
            </Tilt3D>
          ))}
        </div>
      </section>
      )}

      {/* Photo Lightbox Modal */}
      {lightboxItem && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxItem(null)}
        >
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <strong style={{ color: 'var(--primary)' }}>
                {pick(lightboxItem, 'event_title')}
              </strong>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setLightboxItem(null)}
              >
                ✕
              </button>
            </div>
            <img
              src={lightboxItem.image_url}
              alt={pick(lightboxItem, 'event_title')}
              style={{ width: '100%', borderRadius: '8px' }}
            />
          </div>
        </div>
      )}

      {/* Mandatory Public Disclosure / SQAF Modal */}
      {showSqafModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowSqafModal(false)}
        >
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <h3 style={{ margin: 0, color: 'var(--primary)' }}>{t('sqafButton')}</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowSqafModal(false)}
              >
                ✕
              </button>
            </div>
            {sqafDocs.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>
                {lang === 'hi' ? 'कोई सार्वजनिक दस्तावेज़ उपलब्ध नहीं।' : 'No disclosure documents found.'}
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {sqafDocs.map((doc) => (
                  <div key={doc.id} className="notice-item">
                    <div className="notice-meta">
                      <span className="badge badge-info">{doc.pillar}</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {doc.academic_year}
                      </span>
                    </div>
                    <strong style={{ display: 'block', marginBottom: '0.4rem' }}>
                      {pick(doc, 'doc_title')}
                    </strong>
                    <a href={doc.file_url} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                      {lang === 'hi' ? 'दस्तावेज़ देखें ↗' : 'View Document ↗'}
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Official Institutional Footer */}
      <footer className="site-footer">
        <div className="container grid grid-2">
          <div>
            <h3 style={{ marginTop: 0, color: '#ffffff' }}>{t('schoolName')}</h3>
            <p style={{ opacity: 0.9 }}>
              {t('udiseLabel')}: <strong>23040120104</strong> • {t('helpline')}
            </p>
            <h4 style={{ color: '#fde68a', marginBottom: '0.5rem' }}>{t('footerQuickLinks')}</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <li>
                <a href="https://vimarsh.mp.gov.in/" target="_blank" rel="noreferrer">
                  MP Vimarsh Portal (विमर्श पोर्टल) ↗
                </a>
              </li>
              <li>
                <a href="https://shikshaportal.mp.gov.in/" target="_blank" rel="noreferrer">
                  MP Shiksha Portal (शिक्षा पोर्टल) ↗
                </a>
              </li>
              <li>
                <a href="https://pmshrischools.education.gov.in/" target="_blank" rel="noreferrer">
                  PM SHRI Schools Portal ↗
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 style={{ marginTop: 0, color: '#fde68a' }}>{t('footerLocation')}</h4>
            <iframe
              title="Dabra Madhya Pradesh Map"
              src="https://www.google.com/maps?q=Dabra,Madhya+Pradesh&output=embed"
              width="100%"
              height="200"
              style={{ border: 0, borderRadius: '8px' }}
              loading="lazy"
            />
          </div>
        </div>

        <div className="container footer-bottom">
          © {new Date().getFullYear()} {t('schoolShort')} • UDISE+ 23040120104
        </div>
      </footer>
    </>
  );
}
