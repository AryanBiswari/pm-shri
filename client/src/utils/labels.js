export const ROLE_LABELS = {
  PRINCIPAL: { en: 'Principal', hi: 'प्राचार्य' },
  VICE_PRINCIPAL: { en: 'Vice Principal', hi: 'उप-प्राचार्य' },
  TEACHER: { en: 'Teacher', hi: 'शिक्षक' },
  COMPUTER_OPERATOR: { en: 'Computer Operator', hi: 'कंप्यूटर ऑपरेटर' },
};

export const EPATRIKA_LABELS = {
  POEM: { en: 'Poem', hi: 'कविता' },
  ESSAY: { en: 'Essay', hi: 'निबंध' },
  ART: { en: 'Art & Craft', hi: 'चित्रकला' },
  SCIENCE_MODEL: { en: 'Science Model', hi: 'विज्ञान मॉडल' },
};

export const GALLERY_LABELS = {
  NATIONAL: { en: 'National Days', hi: 'राष्ट्रीय पर्व' },
  CULTURAL: { en: 'Cultural & Events', hi: 'सांस्कृतिक व आयोजन' },
  STEM: { en: 'Labs & STEM', hi: 'विज्ञान प्रयोगशाला' },
  ECO_VISITS: { en: 'Green & Visits', hi: 'हरित व भ्रमण' },
  WELFARE: { en: 'Campus & Welfare', hi: 'परिसर व योजनाएं' },
};

export const NOTICE_LABELS = {
  EXAM: { en: 'Exam', hi: 'परीक्षा' },
  SCHOLARSHIP: { en: 'Scholarship', hi: 'छात्रवृत्ति' },
  HOLIDAY: { en: 'Holiday', hi: 'अवकाश' },
  GENERAL: { en: 'General', hi: 'सामान्य' },
  EVENT: { en: 'Event', hi: 'आयोजन' },
};

export const DAY_LABELS = {
  Monday: { en: 'Monday', hi: 'सोमवार' },
  Tuesday: { en: 'Tuesday', hi: 'मंगलवार' },
  Wednesday: { en: 'Wednesday', hi: 'बुधवार' },
  Thursday: { en: 'Thursday', hi: 'गुरुवार' },
  Friday: { en: 'Friday', hi: 'शुक्रवार' },
  Saturday: { en: 'Saturday', hi: 'शनिवार' },
};

export const UNIT_LABELS = {
  students: { en: 'Students', hi: 'छात्राएं' },
  units: { en: 'Units', hi: 'इकाइयां' },
  years: { en: 'Years', hi: 'वर्ष' },
  teachers: { en: 'Teachers', hi: 'शिक्षक' },
};

export const MATERIAL_TYPE_LABELS = {
  NCERT_BOOK: { en: 'NCERT Book', hi: 'एनसीईआरटी पुस्तक' },
  BLUEPRINT: { en: 'MP Board Blueprint', hi: 'एमपी बोर्ड ब्लूप्रिंट' },
  PYQ: { en: 'Previous Year Paper', hi: 'पूर्व वर्ष प्रश्न-पत्र' },
  CAREER_GUIDE: { en: 'Career Guide', hi: 'करियर मार्गदर्शिका' },
};

export const SQAF_PILLAR_LABELS = {
  CURRICULUM: { en: 'Curriculum', hi: 'पाठ्यक्रम' },
  PEDAGOGY: { en: 'Pedagogy', hi: 'शिक्षण पद्धति' },
  ASSESSMENT: { en: 'Assessment', hi: 'मूल्यांकन' },
  INFRASTRUCTURE: { en: 'Infrastructure', hi: 'बुनियादी ढांचा' },
  LEADERSHIP: { en: 'Leadership', hi: 'नेतृत्व' },
  GOVERNANCE: { en: 'Governance', hi: 'शासन व प्रबंधन' },
  INCLUSION: { en: 'Inclusion', hi: 'समावेशिता' },
  GREEN_CAMPUS: { en: 'Green Campus', hi: 'हरित परिसर' },
  ECO_CLUB: { en: 'Eco Club', hi: 'इको क्लब' },
  VOCATIONAL: { en: 'Vocational Education', hi: 'व्यावसायिक शिक्षा' },
  SAFETY: { en: 'Safety & Security', hi: 'सुरक्षा' },
  COMMUNITY: { en: 'Community', hi: 'समुदाय' },
  SCHOLARSHIP: { en: 'Scholarships', hi: 'छात्रवृत्ति' },
  SMC: { en: 'SMC', hi: 'शाला प्रबंधन समिति' },
  PTA: { en: 'PTA', hi: 'शिक्षक-अभिभावक संघ' },
  ACADEMICS: { en: 'Academics', hi: 'शैक्षणिक' },
};

export function getLabel(map, key, lang = 'en') {
  if (!key) return '';
  const entry = map[key] || map[String(key).toUpperCase()];
  if (entry) return lang === 'hi' ? entry.hi : entry.en;
  return String(key)
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function getDayLabel(day, lang = 'en') {
  const entry = DAY_LABELS[day];
  return entry ? (lang === 'hi' ? entry.hi : entry.en) : day;
}

export function getUnitLabel(unit, lang = 'en') {
  if (!unit) return '';
  const entry = UNIT_LABELS[String(unit).trim().toLowerCase()];
  return entry ? (lang === 'hi' ? entry.hi : entry.en) : unit;
}

export function formatPersonName(name = '') {
  return String(name).replace(/\b(Ku|Km|Dr|Mr|Mrs|Ms|Smt|Shri)\.(\S)/g, '$1. $2').trim();
}
