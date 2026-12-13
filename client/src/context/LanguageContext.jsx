import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

const STATIC_LABELS = {
  en: {
    schoolName: 'PM SHRI Government Girls Higher Secondary School, Dabra',
    schoolShort: 'PM SHRI GGHS, Dabra (M.P.)',
    stateName: 'Madhya Pradesh | School Education Department',
    udiseLabel: 'UDISE+ Code',
    copyUdise: 'Copy UDISE+',
    copied: 'Copied!',
    helpline: 'Women & Child Helpline: 1098 / 1090',
    staffLogin: 'Staff Login',
    adminHub: 'Admin Hub',
    darkMode: 'Dark Mode',
    lightMode: 'Light Mode',

    heroBadge: 'PM SHRI Exemplar School • Dist. Gwalior (M.P.)',
    heroTitle: 'Empowering Girls Through Dignified, Modern & Holistic Education',
    heroSubtitle:
      'A Government of India PM SHRI institution dedicated to STEM excellence, digital literacy, girls’ safety, and 21st-century NEP 2020 learning.',
    ctaSchemes: 'Schemes & Admissions',
    ctaNotices: "Today's Notices",
    ctaTools: 'Self-Service Tools',
    urgentLabel: 'URGENT',

    principalDeskTitle: "Principal's Desk",
    principalName: 'Dr. Dayanand Bhargava',
    principalRole: 'Principal, PM SHRI GGHS Dabra',
    principalMsgShort:
      'Dear Students, Parents, and Well-Wishers, since 1962 our institution has stood as a beacon of girls’ education in Dabra. Our mission is to nurture confident, self-reliant, and compassionate young women equipped with scientific temper, digital fluency, and strong cultural values.',
    principalMsgFull:
      'Under the Government of India’s flagship PM SHRI initiative and NEP 2020, we have transformed our campus with Smart Interactive Classrooms, a 24-unit ICT Computer Lab, well-equipped Physics, Chemistry & Biology Laboratories, Vocational Education in IT/ITES and Beauty & Wellness, and an active Eco Club (Ek Ped Maa Ke Naam). Alongside our 96.4% MP Board academic results, we remain deeply committed to girls’ safety through Surakshit Bachpan awareness, self-defense training, and transparent digital governance. I encourage every student and parent to actively use our Scholarship Finder, Board Study Corner, and Student E-Patrika.',
    readMore: 'Read Full Message',
    readLess: 'Show Less',

    noticeBoardTitle: 'Smart Notice Board',
    noticeBoardSub: 'Download or share official bilingual notice cards on WhatsApp in one click.',
    tabAll: 'All',
    tabExam: 'Exam',
    tabScholarship: 'Scholarship',
    tabHoliday: 'Holiday',
    shareWhatsApp: 'Share WhatsApp Card',
    noNotices: 'No notices found in this category.',

    pillarsTitle: 'PM SHRI Pillars of Excellence',
    pillarsSub: 'Click any pillar card to explore campus facilities and student initiatives.',

    talentTitle: 'Talent Spotlight & E-Patrika',
    talentSub: 'Celebrating MP Board Toppers and student creativity from Dabra.',
    toppersHeading: 'MP Board Toppers Wall',
    epatrikaHeading: 'Student E-Patrika Highlights',
    submitEpatrika: 'Submit Poem / Art / Essay',

    toolsTitle: 'Student & Parent Self-Service Dock',
    toolsSub: 'Quick digital tools designed for low-bandwidth mobile access.',

    galleryTitle: 'Campus Gallery & Mandatory Disclosure',
    gallerySub: 'Click any photo to view in lightbox, or inspect our SQAF Public Disclosure.',
    sqafButton: 'Mandatory Public Disclosure (SQAF)',
    footerQuickLinks: 'Official Portals',
    footerLocation: 'Campus Location — Dabra, Gwalior (M.P.)',
  },
  hi: {
    schoolName: 'पीएम श्री शासकीय कन्या उच्चतर माध्यमिक विद्यालय, डबरा',
    schoolShort: 'पीएम श्री शा.क.उ.मा.वि., डबरा (म.प्र.)',
    stateName: 'मध्य प्रदेश | स्कूल शिक्षा विभाग',
    udiseLabel: 'यूडाइस+ कोड',
    copyUdise: 'यूडाइस+ कॉपी करें',
    copied: 'कॉपी हो गया!',
    helpline: 'महिला एवं बाल हेल्पलाइन: 1098 / 1090',
    staffLogin: 'स्टाफ लॉगिन',
    adminHub: 'प्रशासन पोर्टल',
    darkMode: 'डार्क मोड',
    lightMode: 'लाइट मोड',

    heroBadge: 'पीएम श्री आदर्श विद्यालय • जिला ग्वालियर (म.प्र.)',
    heroTitle: 'गरिमामय, आधुनिक एवं समग्र शिक्षा से बालिका सशक्तिकरण',
    heroSubtitle:
      'भारत सरकार की पीएम श्री योजना के अंतर्गत विज्ञान, डिजिटल साक्षरता, बालिका सुरक्षा एवं एनईपी 2020 आधारित गुणवत्तापूर्ण शिक्षा हेतु समर्पित।',
    ctaSchemes: 'योजनाएं एवं प्रवेश',
    ctaNotices: 'आज की सूचनाएं',
    ctaTools: 'छात्रा स्व-सेवा टूल्स',
    urgentLabel: 'अति आवश्यक',

    principalDeskTitle: 'प्राचार्य की कलम से',
    principalName: 'डॉ. दयानंद भार्गव',
    principalRole: 'प्राचार्य, पीएम श्री कन्या उ.मा.वि. डबरा',
    principalMsgShort:
      'प्रिय छात्राओं, अभिभावकों एवं शुभचिंतकों, वर्ष 1962 से हमारा विद्यालय डबरा अंचल में बालिका शिक्षा का प्रमुख केंद्र रहा है। हमारा संकल्प है कि प्रत्येक बालिका आत्मविश्वासी, आत्मनिर्भर, संवेदनशील, वैज्ञानिक दृष्टिकोण एवं उच्च नैतिक मूल्यों से युक्त होकर समाज का नेतृत्व करे।',
    principalMsgFull:
      'भारत सरकार की पीएम श्री योजना एवं एनईपी 2020 के अंतर्गत हमने विद्यालय परिसर को स्मार्ट इंटरैक्टिव क्लासरूम, 24 कंप्यूटर युक्त आईसीटी लैब, सुसज्जित भौतिकी-रसायन-जीवविज्ञान प्रयोगशालाओं, व्यावसायिक शिक्षा (आईटी/आईटीईएस एवं ब्यूटी एंड वेलनेस) तथा हरित इको क्लब (एक पेड़ माँ के नाम) से समृद्ध किया है। 96.4% एमपी बोर्ड परीक्षा परिणामों के साथ हम सुरक्षित बचपन अभियान, आत्मरक्षा प्रशिक्षण एवं पारदर्शी डिजिटल प्रशासन के लिए प्रतिबद्ध हैं। सभी छात्राएं छात्रवृत्ति खोजक, बोर्ड अध्ययन सामग्री एवं छात्रा ई-पत्रिका का भरपूर लाभ उठाएं।',
    readMore: 'पूरा संदेश पढ़ें',
    readLess: 'कम दिखाएं',

    noticeBoardTitle: 'स्मार्ट सूचना पटल',
    noticeBoardSub: 'एक क्लिक में द्विभाषी सूचना कार्ड डाउनलोड करें या व्हाट्सएप पर साझा करें।',
    tabAll: 'सभी',
    tabExam: 'परीक्षा',
    tabScholarship: 'छात्रवृत्ति',
    tabHoliday: 'अवकाश',
    shareWhatsApp: 'व्हाट्सएप कार्ड साझा करें',
    noNotices: 'इस श्रेणी में कोई सूचना उपलब्ध नहीं है।',

    pillarsTitle: 'पीएम श्री उत्कृष्टता स्तंभ',
    pillarsSub: 'विद्यालय की सुविधाओं और छात्रा पहलों को देखने के लिए कार्ड पर क्लिक करें।',

    talentTitle: 'प्रतिभा सम्मान एवं ई-पत्रिका',
    talentSub: 'एमपी बोर्ड मेधावी छात्राएं एवं डबरा की छात्राओं की रचनात्मक अभिव्यक्ति।',
    toppersHeading: 'एमपी बोर्ड मेधावी छात्राएं',
    epatrikaHeading: 'छात्रा ई-पत्रिका झलकियां',
    submitEpatrika: 'कविता / चित्र / निबंध भेजें',

    toolsTitle: 'छात्रा एवं अभिभावक स्व-सेवा केंद्र',
    toolsSub: 'कम इंटरनेट गति वाले मोबाइल फोन के लिए त्वरित डिजिटल सुविधाएं।',

    galleryTitle: 'परिसर गैलरी एवं अनिवार्य प्रकटीकरण',
    gallerySub: 'फ़ोटो बड़ा देखने के लिए क्लिक करें या हमारे SQAF दस्तावेज़ देखें।',
    sqafButton: 'अनिवार्य सार्वजनिक प्रकटीकरण (SQAF)',
    footerQuickLinks: 'आधिकारिक पोर्टल',
    footerLocation: 'विद्यालय स्थान — डबरा, ग्वालियर (म.प्र.)',
  },
};

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('pmshri_lang') || 'hi');
  const [fontScale, setFontScale] = useState(() => Number(localStorage.getItem('pmshri_font_scale')) || 1);
  const [theme, setTheme] = useState(() => localStorage.getItem('pmshri_theme') || 'light');

  useEffect(() => {
    localStorage.setItem('pmshri_lang', lang);
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('pmshri_font_scale', String(fontScale));
    document.documentElement.style.setProperty('--font-scale', String(fontScale));
  }, [fontScale]);

  useEffect(() => {
    localStorage.setItem('pmshri_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleLanguage = () => setLang((prev) => (prev === 'en' ? 'hi' : 'en'));
  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const t = (key) => STATIC_LABELS[lang]?.[key] || STATIC_LABELS.en[key] || key;

  const pick = (item, fieldBase) => {
    if (!item) return '';
    return lang === 'hi'
      ? item[`${fieldBase}_hi`] || item[`${fieldBase}_en`] || ''
      : item[`${fieldBase}_en`] || item[`${fieldBase}_hi`] || '';
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        toggleLanguage,
        fontScale,
        setFontScale,
        theme,
        toggleTheme,
        t,
        pick,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
