const DEFAULT_MAGAZINE_CONTENT = {
  meta: {
    titleHi: 'उड़ान',
    titleEn: 'UDAAN',
    edition: '2026–27',
    subtitle: 'वार्षिक डिजिटल विद्यालय पत्रिका • Digital School Magazine',
    schoolNameHi: 'पीएम श्री शासकीय कन्या उच्चतर माध्यमिक विद्यालय, डबरा',
    schoolNameEn: 'PM SHRI Government Girls Higher Secondary School, Dabra',
    locationLine: 'District Gwalior, Madhya Pradesh — 475110 • School Education Department',
    udise: '23040120104',
    sansthaCode: '141010',
    established: '1962',
    mottoHi: '“गरिमामय, आधुनिक एवं समग्र शिक्षा से बालिका सशक्तिकरण”',
    figmaUrl: 'https://www.figma.com/design/6iCxz8wK0L3A3wKlExt6wZ',
  },
  cover: {
    badge: 'ANNUAL E-PATRIKA • 2026–27',
    topRight: 'EST. 1962 • UDISE+ 23040120104',
    photo: '/assets/featured/faculty-wall.webp',
    pills: ['96.4% Board Result', '1280+ Girls Enrolled', 'NEP 2020 Exemplar', '94% Green Campus'],
  },
  toc: {
    kicker: 'IN THIS ISSUE • इस अंक में',
    title: 'Table of Contents',
    subtitleHi: 'अंक की झलक — 12 पृष्ठों की वार्षिक यात्रा',
    items: [
      { page: 1, num: '01', en: 'Cover — Udaan 2026–27', hi: 'मुख्य पृष्ठ — उड़ान वार्षिक अंक' },
      { page: 2, num: '02', en: 'Contents & Profile', hi: 'विषय-सूची व परिचय' },
      { page: 3, num: '03', en: "Principal's Desk", hi: 'प्राचार्य की कलम से' },
      { page: 4, num: '04', en: 'Heritage & Live Stats', hi: 'इतिहास व प्रमुख आंकड़े' },
      { page: 5, num: '05', en: 'Digital & ICT Lab', hi: 'डिजिटल व आईसीटी लैब' },
      { page: 6, num: '06', en: 'STEM & Science Labs', hi: 'विज्ञान प्रयोगशालाएं' },
      { page: 7, num: '07', en: 'Safety & Sports', hi: 'सुरक्षा, आत्मरक्षा व खेल' },
      { page: 8, num: '08', en: 'Board Toppers Wall', hi: 'मेधावी छात्रा सम्मान' },
      { page: 9, num: '09', en: 'Hindi Poetry Corner', hi: 'काव्य व सृजन कोना' },
      { page: 10, num: '10', en: 'Science & Essay', hi: 'नवाचार व निबंध' },
      { page: 11, num: '11', en: 'Scholarships Guide', hi: 'छात्रवृत्ति योजनाएं' },
      { page: 12, num: '12', en: 'Back Cover & Credits', hi: 'संपर्क व संपादन मंडल' },
    ],
  },
  principal: {
    kicker: 'EDITORIAL MESSAGE • संदेश',
    title: "From the Principal's Desk",
    subtitleHi: 'प्राचार्य की कलम से — आत्मविश्वास, विज्ञान एवं मूल्यों की ओर',
    nameLine: 'डॉ. दयानंद भार्गव | Dr. Dayanand Bhargava',
    roleLine: 'Principal, PM SHRI GGHS Dabra (M.P.)',
    heroPhoto: '/assets/featured/principal-desk.webp',
    avatarPhoto: '/assets/featured/principal-avatar.webp',
    messageEn:
      "Since 1962 our institution has stood as a beacon of girls' education in Dabra. Under PM SHRI and NEP 2020, we have transformed our campus with Smart Classrooms, a 24-unit ICT Lab, Physics-Chemistry-Biology Labs, Vocational Trades, and an active Eco Club.\n\nAlongside our 96.4% MP Board results, we remain deeply committed to girls' safety, self-defense training, and transparent digital governance.",
    messageHi:
      'वर्ष 1962 से हमारा विद्यालय डबरा अंचल में बालिका शिक्षा का प्रमुख केंद्र रहा है। पीएम श्री योजना एवं एनईपी 2020 के अंतर्गत स्मार्ट क्लासरूम, 24 कंप्यूटर आईसीटी लैब, विज्ञान प्रयोगशालाओं व हरित इको क्लब से परिसर समृद्ध है।\n\n96.4% बोर्ड परिणामों के साथ हम सुरक्षित बचपन, आत्मरक्षा एवं पारदर्शी डिजिटल प्रशासन के लिए प्रतिबद्ध हैं।',
    quote: '“Dream boldly and shine with curiosity.”',
    signature: '— Dr. Dayanand Bhargava',
  },
  heritage: {
    kicker: 'SIX DECADES OF EXCELLENCE • स्थापना 1962',
    title: 'Our Heritage & Milestones',
    subtitleHi: 'विद्यालय का गौरवशाली इतिहास एवं पीएम श्री उपलब्धियां',
    photo: '/assets/featured/faculty-wall.webp',
    bodyEn:
      "Established in 1962, Government Girls Higher Secondary School, Dabra (Dist. Gwalior) has empowered thousands of young women for over six decades. Selected under the Government of India's flagship PM SHRI scheme, it now serves as a model NEP 2020 exemplar campus.",
    bodyHi:
      'वर्ष 1962 में स्थापित यह विद्यालय डबरा एवं आसपास के ग्रामीण अंचलों की हजारों बालिकाओं को गुणवत्तापूर्ण शिक्षा प्रदान कर रहा है।',
    stats: [
      { value: '1280+', labelEn: 'Total Girls Enrolled', labelHi: 'कुल नामांकित छात्राएं', color: '#7b1e2b' },
      { value: '96.4%', labelEn: 'MP Board Pass Rate', labelHi: 'बोर्ड परीक्षा परिणाम', color: '#d97706' },
      { value: '45 Units', labelEn: 'Smart Classes & ICT PCs', labelHi: 'स्मार्ट क्लास व कंप्यूटर लैब', color: '#1e6091' },
      { value: '94%', labelEn: 'Green Campus Score', labelHi: 'हरित विद्यालय स्कोर', color: '#15803d' },
    ],
    achievementsLine:
      'District Merit Holders • 24-Unit ICT Lab • Ek Ped Maa Ke Naam Eco Club • IT/ITES & Beauty-Wellness Trades',
  },
  ict: {
    tag: 'PILLAR 01 • CLASSES 9–12',
    title: 'Digital, ICT & Coding Lab',
    subtitleHi: 'डिजिटल, आईसीटी एवं कोडिंग लैब — 21वीं सदी की डिजिटल दक्षता',
    photo: '/assets/featured/pillar-ict.webp',
    bodyEn:
      'Equipped with 24+ computing units, 75-inch interactive flat panels, MP Vimarsh e-content, and hands-on Python, HTML & productivity workshops designed for 21st-century digital fluency.',
    bodyHi:
      'कक्षा 9वीं से 12वीं की छात्राओं के लिए 24+ कंप्यूटर, स्मार्ट इंटरैक्टिव पैनल एवं सुरक्षित इंटरनेट नागरिकता प्रशिक्षण।',
    cards: [
      { title: '24+ Workstations', desc: 'Dual-boot Ubuntu & Win 11 LAN PCs', color: '#1e6091' },
      { title: '75" Smart Panels', desc: 'Interactive classrooms & e-content', color: '#7b1e2b' },
      { title: 'Python & Web Lab', desc: 'Coding, HTML, sheets & cyber safety', color: '#d97706' },
      { title: 'IT/ITES Vocational', desc: 'Industry visits & career skills', color: '#15803d' },
    ],
  },
  stem: {
    tag: 'PILLAR 02 • HANDS-ON STEM',
    title: 'STEM & Science Excellence',
    subtitleHi: 'भौतिकी, रसायन एवं जीवविज्ञान प्रयोगशालाएं',
    photo: '/assets/featured/pillar-stem.webp',
    labs: [
      {
        titleEn: 'Physics & Optics Lab',
        titleHi: 'भौतिकी प्रयोगशाला',
        desc: 'Electricity kits, optics benches, solar energy models & board practical preparation.',
        color: '#7b1e2b',
      },
      {
        titleEn: 'Chemistry & Titration Lab',
        titleHi: 'रसायन प्रयोगशाला',
        desc: 'Modern titration setups, chemical safety drills & experiential MP Board experiments.',
        color: '#d97706',
      },
      {
        titleEn: 'Biology & Life Science Lab',
        titleHi: 'जीवविज्ञान प्रयोगशाला',
        desc: 'Compound microscopes, cell slides, anatomy models, botany & health awareness.',
        color: '#15803d',
      },
    ],
  },
  safetySports: {
    tag: 'PILLAR 03 • HOLISTIC WELLBEING',
    title: 'Safety, Suraksha & Sports',
    subtitleHi: 'बालिका सुरक्षा, आत्मरक्षा प्रशिक्षण एवं खेलकूद उत्कृष्टता',
    safetyPhoto: '/assets/featured/pillar-safety.webp',
    safetyTitle: 'Surakshit Bachpan',
    safetyDesc:
      'Self-defense training, fire & structural safety audits, CCTV monitoring, and the confidential Anonymous Suraksha Box.',
    safetyBadge: '1098 • 1090',
    sportsPhoto: '/assets/featured/pillar-sports.webp',
    sportsTitle: 'Sports & Eco Club',
    sportsDesc:
      'Athletics, kho-kho, kabaddi, yoga sessions, district tournaments, and Ek Ped Maa Ke Naam green drives.',
    sportsBadge: '94% Green',
    vocationalTitle: 'VOCATIONAL & ART LEARNING • कौशल एवं कला',
    trades: [
      { title: 'IT / ITES', desc: 'Cyber safety & data skills' },
      { title: 'Beauty & Wellness', desc: 'Hygiene & entrepreneurship' },
      { title: 'Art & Craft', desc: 'MP folk art & design' },
    ],
  },
  toppers: {
    kicker: 'ACADEMIC PRIDE • सत्र 2025–26',
    title: 'MP Board Toppers Wall',
    subtitleHi: 'एमपी बोर्ड कक्षा 10वीं एवं 12वीं की गौरवशाली मेधावी छात्राएं',
    bannerPct: '96.4%',
    bannerTitle: 'Overall MP Board Pass Percentage',
    bannerSubHi: 'कक्षा 10वीं एवं 12वीं में जिला स्तरीय मेधावी प्रदर्शन',
    items: [
      { rank: '#1', name: 'Ku. Priyanshi Jatav', classLabel: 'Class 10th • All Subjects', pct: '96.60%', color: '#d97706' },
      { rank: '#2', name: 'Ku. Nandini Kushwah', classLabel: '12th • Science (Maths)', pct: '95.80%', color: '#7b1e2b' },
      { rank: '#3', name: 'Ku. Muskan Rawat', classLabel: '12th • Science (Bio)', pct: '94.40%', color: '#15803d' },
      { rank: '#4', name: 'Ku. Sakshi Sharma', classLabel: '12th • Commerce', pct: '93.20%', color: '#1e6091' },
    ],
    congratsTitle: 'हार्दिक बधाई! • Congratulations',
    congratsQuote:
      '“Every topper inspires a younger sister in Dabra to believe in the power of dedication and curiosity.”',
  },
  poetry: {
    tag: 'STUDENT E-PATRIKA • काव्य कोना',
    title: 'Creative Voices of Dabra',
    subtitleHi: 'छात्राओं की कलम से — कविता एवं रचनात्मक अभिव्यक्ति',
    poemBadge: 'FEATURED POEM • चयनित कविता',
    poemTitleHi: 'उड़ान: डबरा की बेटियाँ',
    poemTitleEn: 'Udaan: Daughters of Dabra',
    poemBody:
      'किताबों के पंख लगाकर हम आसमान छूने निकली हैं,\nछोटे से शहर डबरा से बड़े सपने बुनने निकली हैं।\n\nविज्ञान, कला और कंप्यूटर से लिखेंगी नया इतिहास,\nपीएम श्री विद्यालय की बेटियाँ रचेंगी नया विश्वास।',
    author: '— Ku. Ananya Sahu | Class 11th Science',
    translationLabel: 'ENGLISH TRANSLATION ESSENCE',
    translation:
      '“With wings made of books, we set out to touch the sky; from Dabra, we weave grand dreams. Through science, art, and computers we will write a new history.”',
  },
  innovation: {
    tag: 'INNOVATION & THOUGHTS • नवाचार',
    title: 'Science Models & Essays',
    subtitleHi: 'छात्राओं के विज्ञान मॉडल एवं डिजिटल साक्षरता पर विचार',
    scienceBadge: 'SCIENCE MODEL • ICT LAB',
    scienceTitleEn: 'Automated Rainwater Harvesting & Soil Moisture Sensor',
    scienceTitleHi: 'स्वचालित वर्षा जल संचयन एवं मृदा नमी सेंसर मॉडल',
    scienceBody:
      '“Using Arduino and a moisture sensor built in our PM SHRI ICT Lab, this model automatically diverts rooftop rainwater to recharge groundwater and alerts when the school herbal garden needs watering.”',
    scienceAuthor: '— Ku. Roshni Baghel (Class 10th A) • Approved Entry ✓',
    essayBadge: 'HINDI ESSAY • निबंध',
    essayTitleEn: 'Digital Literacy for Every Girl',
    essayTitleHi: 'हर बालिका के लिए डिजिटल साक्षरता',
    essayBody:
      '“आज के युग में कंप्यूटर और इंटरनेट केवल शहर तक सीमित नहीं हैं। हमारे विद्यालय की कंप्यूटर लैब ने हमें ई-गवर्नेंस, ऑनलाइन छात्रवृत्ति और सुरक्षित इंटरनेट उपयोग सिखाया है।”',
    essayAuthor: '— Ku. Divya Parihar (Class 9th B) • Spotlight Pick ★',
  },
  scholarships: {
    tag: 'STUDENT SUPPORT • बालिका कल्याण',
    title: "MP Girls' Scholarships",
    subtitleHi: 'म.प्र. शासन की प्रमुख बालिका छात्रवृत्ति एवं प्रोत्साहन योजनाएं',
    items: [
      { name: 'Mukhyamantri Ladli Laxmi Yojana', classLabel: '9th–12th', desc: 'Class 9th: ₹4,000 • Class 11th: ₹6,000 • Class 12th: ₹6,000', portal: 'ladlilaxmi.mp.gov.in', color: '#7b1e2b' },
      { name: 'Gaon Ki Beti Yojana', classLabel: '12th (Rural)', desc: '₹5,000 higher education grant for rural Dabra girls scoring 60%+', portal: 'scholarshipportal.mp.nic.in', color: '#15803d' },
      { name: 'Pratibha Kiran Yojana', classLabel: '12th (Urban)', desc: 'Support for urban BPL meritorious girls scoring 60%+ in 12th', portal: 'scholarshipportal.mp.nic.in', color: '#d97706' },
      { name: 'MP Post-Matric (SC/ST/OBC)', classLabel: '11th–12th', desc: 'For eligible SC/ST/OBC students with 75% attendance & income norms', portal: 'tribal.mp.gov.in/MPTAAS', color: '#1e6091' },
    ],
  },
  backCover: {
    officialTitle: 'OFFICIAL DETAILS',
    officialDetails:
      'UDISE+: 23040120104\nSanstha Code: 141010\nEstablished: 1962\nMon–Sat: 10:30 AM – 4:30 PM\nprincipal@pmshridabra.edu.in',
    safetyTitle: 'SAFETY & HELPLINES',
    safetyDetails:
      'Childline: 1098 (24×7)\nWomen Helpline: 1090\nEmergency: 112\nAnonymous Suraksha Box\non our school portal',
    editorialTitle: 'EDITORIAL BOARD • संपादन मंडल',
    editorialDetails:
      'Chief Patron: Dr. Dayanand Bhargava (Principal)\nVice Principal & Hindi Editor: Smt. Rekha Verma\nEnglish Literary Editor: Ku. Pooja Agrawal\nDigital Design & ICT: Aryan Biswari (CS & ICT)\nContributors: Students of Classes 9th to 12th',
    mottoHi: '“शिक्षित बेटी, सशक्त परिवार, समृद्ध राष्ट्र”',
    mottoEn: 'Educated Daughter • Empowered Family • Prosperous Nation',
    copyright: '© 2026–27 PM SHRI GGHS Dabra (M.P.) • Page 12 of 12',
  },
  customPages: [],
};

module.exports = { DEFAULT_MAGAZINE_CONTENT };
