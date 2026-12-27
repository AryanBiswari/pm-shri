export const SITE_URL = (process.env.REACT_APP_SITE_URL || 'https://pmshrigirlsdabra.com').replace(/\/+$/, '');
export const DEFAULT_OG_IMAGE = `${SITE_URL}/assets/hero-campus.jpg`;

export const SCHOOL_IDENTITY = {
  name: 'PM SHRI Govt Girls Higher Secondary School, Dabra',
  alternateName: [
    'PM SHRI GGHS Dabra',
    'PM SHRI GHSS Dabra',
    'PM SHRI Girls Dabra',
    'PM SHRI Govt Girls High School Dabra',
    'पीएम श्री शासकीय कन्या उच्चतर माध्यमिक विद्यालय डबरा',
  ],
  udise: '23040120104',
  sansthaCode: '141010',
  email: 'principal@pmshridabra.edu.in',
  streetAddress: 'Dabra',
  addressLocality: 'Dabra',
  addressRegion: 'Madhya Pradesh',
  addressDistrict: 'Gwalior',
  postalCode: '475110',
  addressCountry: 'IN',
  sameAs: [
    'https://vimarsh.mp.gov.in/',
    'https://shikshaportal.mp.gov.in/',
    'https://pmshrischools.education.gov.in/',
  ],
};

export const PAGE_SEO = {
  home: {
    path: '/',
    image: '/assets/hero-campus.jpg',
    en: {
      title: 'PM SHRI GGHS Dabra | Govt Girls Higher Secondary School Dabra | UDISE+ 23040120104',
      description:
        'Official website of PM SHRI GGHS Dabra (PM SHRI Govt Girls Higher Secondary School, Dabra / PM SHRI GHSS Dabra / PM SHRI Girls Dabra), UDISE+ 23040120104, Gwalior, Madhya Pradesh. Explore academics, NEP 2020 labs, scholarships, notices, admissions & digital magazine.',
      breadcrumb: 'Home',
    },
    hi: {
      title: 'पीएम श्री शासकीय कन्या उच्चतर माध्यमिक विद्यालय डबरा | PM SHRI GGHS Dabra | UDISE+ 23040120104',
      description:
        'पीएम श्री शासकीय कन्या उच्चतर माध्यमिक विद्यालय डबरा (PM SHRI GGHS / GHSS Dabra, यूडाइस+ कोड 23040120104), जिला ग्वालियर, मध्य प्रदेश की आधिकारिक वेबसाइट। प्रवेश, सूचनाएं, छात्रवृत्ति, एनईपी 2020 लैब, शैक्षणिक विवरण एवं छात्रा ई-पत्रिका।',
      breadcrumb: 'होम',
    },
  },
  about: {
    path: '/about',
    image: '/assets/featured/faculty-wall.webp',
    en: {
      title: 'About Us & Heritage | PM SHRI Govt Girls High School Dabra',
      description:
        'Learn about the history (Est. 1962), Principal message, vision, and PM SHRI achievements of Government Girls High School Dabra, Gwalior, Madhya Pradesh (UDISE+ 23040120104).',
      breadcrumb: 'About Us',
    },
    hi: {
      title: 'हमारे बारे में एवं इतिहास | पीएम श्री शासकीय कन्या उच्च विद्यालय डबरा',
      description:
        'पीएम श्री शासकीय कन्या उच्च विद्यालय डबरा (स्थापना 1962, यूडाइस+ 23040120104), ग्वालियर, मध्य प्रदेश का गौरवशाली इतिहास, प्राचार्य का संदेश एवं प्रमुख उपलब्धियां।',
      breadcrumb: 'हमारे बारे में',
    },
  },
  academics: {
    path: '/academics',
    image: '/assets/featured/faculty-wall.webp',
    en: {
      title: 'Academics, Faculty & Timetable | PM SHRI Girls School Dabra',
      description:
        'Qualified faculty directory, class-wise enrolment, MP Board toppers, and class timetables at PM SHRI Govt Girls High School Dabra, Gwalior MP.',
      breadcrumb: 'Academics & Staff',
    },
    hi: {
      title: 'शैक्षणिक, स्टाफ़ सूची व समय-सारणी | पीएम श्री गर्ल्स स्कूल डबरा',
      description:
        'पीएम श्री शासकीय कन्या उच्च विद्यालय डबरा के विषय-विशेषज्ञ शिक्षक, कक्षावार छात्रा नामांकन, एमपी बोर्ड मेधावी छात्राएं एवं समय-सारणी।',
      breadcrumb: 'शैक्षणिक और स्टाफ़',
    },
  },
  'nep-labs': {
    path: '/nep-labs',
    image: '/assets/featured/pillar-ict.webp',
    en: {
      title: 'NEP 2020 Labs, ICT & Infrastructure | PM SHRI School Dabra MP',
      description:
        'Explore Smart Interactive Classrooms, 24-unit ICT Computer Lab, Physics/Chemistry/Biology STEM labs, girls safety initiatives, and sports facilities at PM SHRI GGHS Dabra.',
      breadcrumb: 'NEP 2020 Labs',
    },
    hi: {
      title: 'एनईपी 2020 प्रयोगशालाएं व आईसीटी लैब | पीएम श्री स्कूल डबरा म.प्र.',
      description:
        'पीएम श्री कन्या विद्यालय डबरा के स्मार्ट क्लासरूम, 24-यूनिट आईसीटी कंप्यूटर लैब, विज्ञान प्रयोगशालाएं, बालिका सुरक्षा एवं खेल सुविधाएं।',
      breadcrumb: 'एनईपी 2020 लैब',
    },
  },
  'digital-magazine': {
    path: '/digital-magazine',
    image: '/assets/featured/pillar-stem.webp',
    en: {
      title: 'Student Digital Magazine (E-Patrika) | PM SHRI Girls School Dabra',
      description:
        'Read approved student poems, essays, artworks, and science models published in the E-Patrika digital magazine of PM SHRI Govt Girls High School Dabra.',
      breadcrumb: 'Digital Magazine',
    },
    hi: {
      title: 'छात्रा डिजिटल पत्रिका (ई-पत्रिका) | पीएम श्री कन्या विद्यालय डबरा',
      description:
        'पीएम श्री शासकीय कन्या उच्च विद्यालय डबरा की छात्राओं द्वारा रचित कविताएं, निबंध, चित्रकला एवं विज्ञान मॉडल ई-पत्रिका में पढ़ें।',
      breadcrumb: 'डिजिटल पत्रिका',
    },
  },
  scholarships: {
    path: '/scholarships',
    image: '/assets/album/bicycle-scheme.webp',
    en: {
      title: 'MP Scholarships & Student Schemes | PM SHRI GGHS Dabra (23040120104)',
      description:
        'Find eligible Madhya Pradesh government scholarships for Classes 9th to 12th, required documents, and official portals at PM SHRI Govt Girls High School Dabra.',
      breadcrumb: 'Scholarships',
    },
    hi: {
      title: 'म.प्र. छात्रवृत्ति एवं छात्रा योजनाएं | पीएम श्री कन्या विद्यालय डबरा',
      description:
        'कक्षा 9वीं से 12वीं की छात्राओं के लिए मध्य प्रदेश शासन की छात्रवृत्ति योजनाएं, पात्रता, आवश्यक दस्तावेज़ एवं आधिकारिक पोर्टल लिंक।',
      breadcrumb: 'छात्रवृत्ति',
    },
  },
  notices: {
    path: '/notices',
    image: '/assets/hero-campus.jpg',
    en: {
      title: 'Notices, Circulars & Downloads | PM SHRI Govt Girls High School Dabra',
      description:
        'Latest official school notices, MP Board exam updates, scholarship circulars, holiday announcements, and study materials from PM SHRI GGHS Dabra.',
      breadcrumb: 'Notices',
    },
    hi: {
      title: 'सूचना पटल, आदेश व डाउनलोड | पीएम श्री शासकीय कन्या विद्यालय डबरा',
      description:
        'पीएम श्री शासकीय कन्या उच्च विद्यालय डबरा की नवीनतम आधिकारिक सूचनाएं, परीक्षा समय-सारणी, छात्रवृत्ति आदेश एवं अवकाश सूचनाएं।',
      breadcrumb: 'सूचना पटल',
    },
  },
  gallery: {
    path: '/gallery',
    image: '/assets/album/tiranga-assembly.webp',
    en: {
      title: 'Campus Photo Gallery & Events | PM SHRI Girls School Dabra',
      description:
        'Browse campus photos of national celebrations, cultural events, STEM lab practicals, eco-club drives, and SQAF mandatory disclosure at PM SHRI GGHS Dabra.',
      breadcrumb: 'Gallery',
    },
    hi: {
      title: 'परिसर फ़ोटो गैलरी एवं आयोजन | पीएम श्री कन्या विद्यालय डबरा',
      description:
        'पीएम श्री शासकीय कन्या उच्च विद्यालय डबरा के राष्ट्रीय पर्व, सांस्कृतिक कार्यक्रम, विज्ञान प्रयोगशाला, हरित अभियान एवं SQAF दस्तावेज़।',
      breadcrumb: 'गैलरी',
    },
  },
  admissions: {
    path: '/admissions',
    image: '/assets/album/school-gate.webp',
    en: {
      title: 'Admissions & Eligibility (Classes 9–12) | PM SHRI GGHS Dabra MP',
      description:
        'Admission guidelines, available streams (Science, Arts, Commerce), vocational trades, and free government school schemes at PM SHRI Govt Girls High School Dabra (UDISE+ 23040120104).',
      breadcrumb: 'Admissions',
    },
    hi: {
      title: 'प्रवेश सूचना एवं पात्रता (कक्षा 9–12) | पीएम श्री कन्या विद्यालय डबरा',
      description:
        'पीएम श्री शासकीय कन्या उच्च विद्यालय डबरा (यूडाइस+ 23040120104) में प्रवेश प्रक्रिया, संकाय (विज्ञान, कला, वाणिज्य), व्यावसायिक ट्रेड एवं निःशुल्क योजनाएं।',
      breadcrumb: 'प्रवेश',
    },
  },
  contact: {
    path: '/contact',
    image: '/assets/album/school-gate.webp',
    en: {
      title: 'Contact Us & Campus Map | PM SHRI Govt Girls High School Dabra',
      description:
        'Official address, email, office hours, safety helplines (1098/1090), location map, and anonymous feedback box for PM SHRI Govt Girls High School Dabra, Gwalior MP.',
      breadcrumb: 'Contact Us',
    },
    hi: {
      title: 'संपर्क सूत्र एवं मानचित्र | पीएम श्री शासकीय कन्या उच्च विद्यालय डबरा',
      description:
        'पीएम श्री शासकीय कन्या उच्च विद्यालय डबरा, जिला ग्वालियर, मध्य प्रदेश का पता, ईमेल, कार्यालयीन समय, सुरक्षा हेल्पलाइन एवं गोपनीय सुझाव बॉक्स।',
      breadcrumb: 'संपर्क',
    },
  },
};

export function buildSchoolSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'School',
    name: SCHOOL_IDENTITY.name,
    alternateName: SCHOOL_IDENTITY.alternateName,
    identifier: {
      '@type': 'PropertyValue',
      name: 'UDISE+ Code',
      value: SCHOOL_IDENTITY.udise,
    },
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/favicon.svg`,
    image: DEFAULT_OG_IMAGE,
    email: SCHOOL_IDENTITY.email,
    foundingDate: '1962',
    address: {
      '@type': 'PostalAddress',
      streetAddress: SCHOOL_IDENTITY.streetAddress,
      addressLocality: `${SCHOOL_IDENTITY.addressLocality}, ${SCHOOL_IDENTITY.addressDistrict}`,
      addressRegion: SCHOOL_IDENTITY.addressRegion,
      postalCode: SCHOOL_IDENTITY.postalCode,
      addressCountry: SCHOOL_IDENTITY.addressCountry,
    },
    sameAs: SCHOOL_IDENTITY.sameAs,
  };
}

export function buildBreadcrumbSchema(items = []) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${SITE_URL}${item.url}`,
    })),
  };
}

export function buildWebPageSchema({ title, description, path, lang }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url: `${SITE_URL}${path}`,
    inLanguage: lang === 'hi' ? 'hi-IN' : 'en-IN',
    isPartOf: {
      '@type': 'WebSite',
      name: SCHOOL_IDENTITY.name,
      alternateName: SCHOOL_IDENTITY.alternateName,
      url: `${SITE_URL}/`,
    },
  };
}

export function buildNewsArticleSchema({ headline, description, path, image, datePublished, authorName }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline,
    description,
    mainEntityOfPage: `${SITE_URL}${path}`,
    image: image ? (image.startsWith('http') ? image : `${SITE_URL}${image}`) : DEFAULT_OG_IMAGE,
    datePublished: datePublished || new Date().toISOString(),
    author: {
      '@type': authorName ? 'Person' : 'Organization',
      name: authorName || SCHOOL_IDENTITY.name,
    },
    publisher: {
      '@type': 'Organization',
      name: SCHOOL_IDENTITY.name,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/favicon.svg`,
      },
    },
  };
}
