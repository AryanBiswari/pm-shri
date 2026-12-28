export const PERMISSION_GROUPS = [
  { key: 'content', labelEn: 'Website Content', labelHi: 'वेबसाइट सामग्री' },
  { key: 'publications', labelEn: 'Publications & Talent', labelHi: 'पत्रिका व प्रतिभा' },
  { key: 'operations', labelEn: 'School Operations', labelHi: 'विद्यालय संचालन' },
  { key: 'compliance', labelEn: 'Compliance & Support', labelHi: 'अनुपालन व सहायता' },
];

export const PERMISSION_DEFINITIONS = [
  {
    key: 'manage_notices',
    group: 'content',
    icon: '📢',
    labelEn: 'Notices & Announcements',
    labelHi: 'सूचनाएं एवं घोषणाएं',
    descEn: 'Create, edit, mark urgent & delete notices',
    descHi: 'सूचनाएं बनाना, बदलना, अत्यावश्यक मार्क करना व हटाना',
  },
  {
    key: 'manage_toppers',
    group: 'content',
    icon: '🏆',
    labelEn: 'Toppers / Merit Wall',
    labelHi: 'मेधावी छात्राएं (टॉपर्स)',
    descEn: 'Add & remove board exam toppers',
    descHi: 'होमपेज पर बोर्ड टॉपर्स जोड़ना व हटाना',
  },
  {
    key: 'manage_stats',
    group: 'content',
    icon: '📈',
    labelEn: 'Homepage School Stats',
    labelHi: 'मुख्य पृष्ठ के आंकड़े',
    descEn: 'Update live enrollment, pass % & scores',
    descHi: 'नामांकन, परिणाम प्रतिशत व स्कूल स्कोर बदलना',
  },
  {
    key: 'manage_study_materials',
    group: 'content',
    icon: '📚',
    labelEn: 'Study Materials & Notes',
    labelHi: 'अध्ययन सामग्री व नोट्स',
    descEn: 'Upload & delete NCERT, blueprints & PYQs',
    descHi: 'एनसीईआरटी, ब्लूप्रिंट व प्रश्नपत्र अपलोड/हटाना',
  },
  {
    key: 'manage_gallery',
    group: 'content',
    icon: '🖼️',
    labelEn: 'Photo Gallery & Album',
    labelHi: 'फोटो गैलरी व एल्बम',
    descEn: 'Upload & delete event gallery photos',
    descHi: 'कार्यक्रम की फोटो अपलोड करना व हटाना',
  },
  {
    key: 'manage_magazine',
    group: 'publications',
    icon: '📖',
    labelEn: 'Digital Magazine (Udaan)',
    labelHi: 'डिजिटल पत्रिका (उड़ान)',
    descEn: 'Edit all 12 magazine pages & images',
    descHi: 'उड़ान पत्रिका के सभी 12 पेज व चित्र संपादित करना',
  },
  {
    key: 'manage_epatrika',
    group: 'publications',
    icon: '✍️',
    labelEn: 'E-Patrika Moderation',
    labelHi: 'ई-पत्रिका समीक्षा',
    descEn: 'Approve or reject student entries',
    descHi: 'छात्राओं की रचनाएं स्वीकृत/अस्वीकृत करना',
  },
  {
    key: 'manage_staff',
    group: 'operations',
    icon: '👨‍🏫',
    labelEn: 'Staff Directory',
    labelHi: 'स्टाफ़ सूची प्रबंधन',
    descEn: 'Add, edit & remove non-admin staff',
    descHi: 'स्टाफ़ सदस्यों का विवरण जोड़ना, बदलना व हटाना',
  },
  {
    key: 'manage_proxy',
    group: 'operations',
    icon: '🔄',
    labelEn: 'Smart Proxy Manager',
    labelHi: 'स्मार्ट प्रॉक्सी प्रबंधन',
    descEn: 'Assign & delete substitute proxy logs',
    descHi: 'दैनिक प्रॉक्सी शिक्षक व्यवस्था बनाना व हटाना',
  },
  {
    key: 'manage_timetable',
    group: 'operations',
    icon: '📅',
    labelEn: 'Timetable Manager',
    labelHi: 'समय-सारणी प्रबंधन',
    descEn: 'Create, edit & delete class timetables',
    descHi: 'साप्ताहिक समय-सारणी बनाना, बदलना व हटाना',
  },
  {
    key: 'manage_sqaf',
    group: 'compliance',
    icon: '📁',
    labelEn: 'SQAF & Committee Vault',
    labelHi: 'SQAF व समिति दस्तावेज़',
    descEn: 'Upload & delete mandatory disclosure PDFs',
    descHi: 'SQAF व निरीक्षण दस्तावेज़ अपलोड/हटाना',
  },
  {
    key: 'manage_ict',
    group: 'compliance',
    icon: '💻',
    labelEn: 'ICT & Lab Asset Tracker',
    labelHi: 'आईसीटी लैब ट्रैकर',
    descEn: 'Add, update status & delete lab assets',
    descHi: 'कंप्यूटर/स्मार्ट क्लास उपकरण प्रबंधित करना',
  },
  {
    key: 'manage_grievances',
    group: 'compliance',
    icon: '🔒',
    labelEn: 'Grievance Inbox',
    labelHi: 'गोपनीय शिकायत पेटिका',
    descEn: 'View & resolve anonymous grievances',
    descHi: 'गोपनीय शिकायतें देखना और निस्तारण करना',
  },
];

export const ALL_PERMISSION_KEYS = PERMISSION_DEFINITIONS.map((p) => p.key);

export const CONTENT_PERMISSION_KEYS = [
  'manage_notices',
  'manage_toppers',
  'manage_stats',
  'manage_study_materials',
  'manage_gallery',
];

export function createEmptyPermissions() {
  return ALL_PERMISSION_KEYS.reduce((acc, key) => {
    acc[key] = false;
    return acc;
  }, {});
}

export function createAllPermissions() {
  return ALL_PERMISSION_KEYS.reduce((acc, key) => {
    acc[key] = true;
    return acc;
  }, {});
}

export const PERMISSION_PRESETS = [
  {
    id: 'content_editor',
    labelEn: 'Content Editor',
    labelHi: 'सामग्री एडिटर',
    permissions: {
      ...createEmptyPermissions(),
      manage_notices: true,
      manage_toppers: true,
      manage_stats: true,
      manage_study_materials: true,
      manage_gallery: true,
    },
  },
  {
    id: 'publications',
    labelEn: 'Magazine & E-Patrika',
    labelHi: 'पत्रिका व ई-पत्रिका',
    permissions: {
      ...createEmptyPermissions(),
      manage_magazine: true,
      manage_epatrika: true,
      manage_gallery: true,
    },
  },
  {
    id: 'school_ops',
    labelEn: 'Operations & Labs',
    labelHi: 'संचालन व लैब',
    permissions: {
      ...createEmptyPermissions(),
      manage_staff: true,
      manage_proxy: true,
      manage_timetable: true,
      manage_sqaf: true,
      manage_ict: true,
    },
  },
  {
    id: 'all',
    labelEn: 'All Website Powers',
    labelHi: 'सभी वेबसाइट अधिकार',
    permissions: createAllPermissions(),
  },
  {
    id: 'none',
    labelEn: 'Clear All',
    labelHi: 'सभी हटाएं',
    permissions: createEmptyPermissions(),
  },
];

export function normalizePermissions(raw) {
  const base = createEmptyPermissions();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return base;
  }
  for (const key of ALL_PERMISSION_KEYS) {
    if (key in raw) {
      base[key] = Boolean(raw[key]);
    }
  }
  return base;
}

export function countEnabledPermissions(raw) {
  const perms = normalizePermissions(raw);
  return ALL_PERMISSION_KEYS.filter((k) => perms[k]).length;
}

export function isSuperAdmin(user) {
  return Boolean(user && user.role === 'SUPER_ADMIN');
}

export function isNormalAdmin(user) {
  return Boolean(user && user.role === 'ADMIN');
}

export function hasAdminPermission(user, permKey) {
  if (!user) return false;
  if (user.role === 'SUPER_ADMIN') return true;
  if (user.role === 'ADMIN') {
    return Boolean(user.admin_permissions && user.admin_permissions[permKey]);
  }
  return false;
}

export function formatRoleLabel(role, lang = 'en') {
  if (lang === 'hi') {
    const map = {
      SUPER_ADMIN: 'सुपर एडमिन (पूर्ण नियंत्रण)',
      ADMIN: 'सामान्य एडमिन (सीमित अधिकार)',
      PRINCIPAL: 'प्राचार्य',
      VICE_PRINCIPAL: 'उप-प्राचार्य',
      TEACHER: 'शिक्षक',
      COMPUTER_OPERATOR: 'कंप्यूटर ऑपरेटर',
    };
    return map[role] || role;
  }
  const map = {
    SUPER_ADMIN: 'Super Admin',
    ADMIN: 'Normal Admin',
    PRINCIPAL: 'Principal',
    VICE_PRINCIPAL: 'Vice Principal',
    TEACHER: 'Teacher',
    COMPUTER_OPERATOR: 'Computer Operator',
  };
  return map[role] || role;
}
