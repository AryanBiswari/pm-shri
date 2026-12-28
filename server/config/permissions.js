/**
 * Shared RBAC permission definitions for Two-Admin System:
 * - SUPER_ADMIN: Unrestricted control over the entire website + users + permissions.
 * - ADMIN (Normal Admin): Restricted strictly to powers granted by SUPER_ADMIN.
 */

const PERMISSION_DEFINITIONS = [
  {
    key: 'manage_notices',
    group: 'content',
    labelEn: 'Notices & Announcements',
    labelHi: 'सूचनाएं एवं घोषणाएं',
    descEn: 'Create, edit, mark urgent, and delete school notices & circulars.',
    descHi: 'विद्यालय की सूचनाएं बनाना, संपादित करना, अत्यावश्यक मार्क करना और हटाना।',
  },
  {
    key: 'manage_toppers',
    group: 'content',
    labelEn: 'Toppers / Merit Wall',
    labelHi: 'मेधावी छात्राएं (टॉपर्स)',
    descEn: 'Add and remove MP Board 10th & 12th toppers on the homepage.',
    descHi: 'होमपेज पर एमपी बोर्ड 10वीं एवं 12वीं के टॉपर्स जोड़ना व हटाना।',
  },
  {
    key: 'manage_stats',
    group: 'content',
    labelEn: 'Homepage School Stats',
    labelHi: 'मुख्य पृष्ठ के आंकड़े',
    descEn: 'Edit live stat counters (students enrolled, pass %, ICT units, green score).',
    descHi: 'नामांकन, परिणाम प्रतिशत, आईसीटी यूनिट और हरित स्कोर अपडेट करना।',
  },
  {
    key: 'manage_study_materials',
    group: 'content',
    labelEn: 'Study Materials & Notes',
    labelHi: 'अध्ययन सामग्री व नोट्स',
    descEn: 'Upload and delete NCERT books, blueprints, PYQs, and career guides.',
    descHi: 'एनसीईआरटी पुस्तकें, ब्लूप्रिंट, प्रश्नपत्र व करियर गाइड अपलोड/हटाना।',
  },
  {
    key: 'manage_gallery',
    group: 'content',
    labelEn: 'Photo Gallery & Album',
    labelHi: 'फोटो गैलरी व एल्बम',
    descEn: 'Upload event photos and delete items from the public photo album.',
    descHi: 'कार्यक्रमों की फोटो अपलोड करना और गैलरी से हटाना।',
  },
  {
    key: 'manage_magazine',
    group: 'publications',
    labelEn: 'Digital Magazine (Udaan)',
    labelHi: 'डिजिटल पत्रिका (उड़ान)',
    descEn: 'Edit all 12 pages of Udaan Digital Magazine, upload photos, or reset defaults.',
    descHi: 'उड़ान डिजिटल पत्रिका के सभी 12 पेज व फोटो संपादित करना।',
  },
  {
    key: 'manage_epatrika',
    group: 'publications',
    labelEn: 'E-Patrika Moderation',
    labelHi: 'ई-पत्रिका समीक्षा',
    descEn: 'Approve, reject, or review student poems, essays, art, and science models.',
    descHi: 'छात्राओं की कविताएं, निबंध, चित्रकला व मॉडल स्वीकृत/अस्वीकृत करना।',
  },
  {
    key: 'manage_staff',
    group: 'operations',
    labelEn: 'Staff Directory',
    labelHi: 'स्टाफ़ सूची प्रबंधन',
    descEn: 'Add, edit, enable/disable, and delete non-admin staff directory entries.',
    descHi: 'प्रिंसिपल, शिक्षक व स्टाफ़ सदस्यों का विवरण जोड़ना व संपादित करना।',
  },
  {
    key: 'manage_proxy',
    group: 'operations',
    labelEn: 'Smart Proxy Manager',
    labelHi: 'स्मार्ट प्रॉक्सी प्रबंधन',
    descEn: 'Assign and delete daily substitute teacher proxy records.',
    descHi: 'दैनिक प्रॉक्सी / वैकल्पिक शिक्षक व्यवस्था बनाना और हटाना।',
  },
  {
    key: 'manage_timetable',
    group: 'operations',
    labelEn: 'Timetable Manager',
    labelHi: 'समय-सारणी प्रबंधन',
    descEn: 'Create, update, and delete weekly teacher timetable slots.',
    descHi: 'शिक्षकों की साप्ताहिक समय-सारणी बनाना, बदलना और हटाना।',
  },
  {
    key: 'manage_sqaf',
    group: 'compliance',
    labelEn: 'SQAF & Committee Vault',
    labelHi: 'SQAF व समिति दस्तावेज़',
    descEn: 'Upload and delete mandatory disclosure & inspection documents.',
    descHi: 'SQAF एवं निरीक्षण संबंधी दस्तावेज़ अपलोड करना और हटाना।',
  },
  {
    key: 'manage_ict',
    group: 'compliance',
    labelEn: 'ICT & Lab Asset Tracker',
    labelHi: 'आईसीटी लैब ट्रैकर',
    descEn: 'Add, update repair status, remarks, and delete computer/smart-class assets.',
    descHi: 'कंप्यूटर व स्मार्ट क्लास उपकरण जोड़ना, स्थिति बदलना व हटाना।',
  },
  {
    key: 'manage_grievances',
    group: 'compliance',
    labelEn: 'Grievance Inbox',
    labelHi: 'गोपनीय शिकायत पेटिका',
    descEn: 'Read anonymous student grievances and update resolution notes/status.',
    descHi: 'गोपनीय छात्रा शिकायतें देखना और समाधान टिप्पणी जोड़ना।',
  },
];

const ALL_PERMISSION_KEYS = PERMISSION_DEFINITIONS.map((p) => p.key);

function createEmptyPermissions() {
  return ALL_PERMISSION_KEYS.reduce((acc, key) => {
    acc[key] = false;
    return acc;
  }, {});
}

function createAllPermissions() {
  return ALL_PERMISSION_KEYS.reduce((acc, key) => {
    acc[key] = true;
    return acc;
  }, {});
}

const STARTER_NORMAL_ADMIN_PERMISSIONS = {
  ...createEmptyPermissions(),
  manage_notices: true,
  manage_gallery: true,
  manage_study_materials: true,
};

function normalizePermissions(raw) {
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

function mergePermissions(existing, patch) {
  const current = normalizePermissions(existing);
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
    return current;
  }
  for (const key of ALL_PERMISSION_KEYS) {
    if (Object.prototype.hasOwnProperty.call(patch, key)) {
      current[key] = Boolean(patch[key]);
    }
  }
  return current;
}

/**
 * Checks whether a user has a specific granular permission.
 * - SUPER_ADMIN: Always true.
 * - ADMIN (Normal Admin): Strictly governed by admin_permissions[permKey].
 */
function hasAdminPermission(user, permKey) {
  if (!user) return false;
  if (user.role === 'SUPER_ADMIN') return true;
  if (user.role === 'ADMIN') {
    return Boolean(user.admin_permissions && user.admin_permissions[permKey]);
  }
  return false;
}

function isSuperAdmin(user) {
  return Boolean(user && user.role === 'SUPER_ADMIN');
}

function isNormalAdmin(user) {
  return Boolean(user && user.role === 'ADMIN');
}

function isAnyAdmin(user) {
  return Boolean(user && (user.role === 'SUPER_ADMIN' || user.role === 'ADMIN'));
}

module.exports = {
  PERMISSION_DEFINITIONS,
  ALL_PERMISSION_KEYS,
  STARTER_NORMAL_ADMIN_PERMISSIONS,
  createEmptyPermissions,
  createAllPermissions,
  normalizePermissions,
  mergePermissions,
  hasAdminPermission,
  isSuperAdmin,
  isNormalAdmin,
  isAnyAdmin,
};
