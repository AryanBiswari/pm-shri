const jwt = require('jsonwebtoken');
const pool = require('../db/pool');
const { JWT_SECRET } = require('../config/jwt');
const {
  normalizePermissions,
  createAllPermissions,
  hasAdminPermission,
  isSuperAdmin,
  isNormalAdmin,
} = require('../config/permissions');

function hydrateUserPermissions(row) {
  if (!row) return row;
  if (row.role === 'SUPER_ADMIN') {
    return {
      ...row,
      is_epatrika_editor: true,
      is_staff_editor: true,
      is_magazine_editor: true,
      admin_permissions: createAllPermissions(),
    };
  }
  const normalized = normalizePermissions(row.admin_permissions);
  return {
    ...row,
    admin_permissions: normalized,
  };
}

/**
 * Verifies Bearer JWT token and attaches active user record to req.user.
 */
async function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication token required.' });
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const { rows } = await pool.query(
      `SELECT id, name, email, role, subject, is_epatrika_editor, is_staff_editor, is_magazine_editor, admin_permissions, active
       FROM users
       WHERE id = $1`,
      [decoded.id]
    );
    if (rows.length === 0 || !rows[0].active) {
      return res.status(401).json({ error: 'Account is inactive or not found.' });
    }
    req.user = hydrateUserPermissions(rows[0]);
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

/**
 * Allows SUPER_ADMIN only (full control over users, roles, and delegated admin powers).
 */
function requireSuperAdmin(req, res, next) {
  if (!isSuperAdmin(req.user)) {
    return res.status(403).json({ error: 'Access restricted to Super Admin only.' });
  }
  return next();
}

/**
 * Backward-compatible alias: user & permission management is strictly Super Admin only.
 */
const requireAdmin = requireSuperAdmin;

/**
 * Allows any authenticated school staff or admin.
 */
function requireStaff(req, res, next) {
  const allowed = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'COMPUTER_OPERATOR'];
  if (!req.user || !allowed.includes(req.user.role)) {
    return res.status(403).json({ error: 'Staff access required.' });
  }
  return next();
}

/**
 * Flexible RBAC guard for each website module:
 * - SUPER_ADMIN: Always allowed.
 * - ADMIN (Normal Admin): Allowed ONLY if admin_permissions[permKey] === true.
 * - Non-admin roles (PRINCIPAL / VICE_PRINCIPAL / TEACHER / COMPUTER_OPERATOR):
 *   Checked against allowRoles / allowFlag / customCheck for backward compatibility.
 */
function requireModuleAccess(permKey, options = {}) {
  const {
    allowRoles = [],
    allowFlag = null,
    customCheck = null,
    errorMessage = 'You do not have permission to access this section. Contact the Super Admin.',
  } = options;

  return function moduleAccessMiddleware(req, res, next) {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (isSuperAdmin(req.user)) {
      return next();
    }
    if (isNormalAdmin(req.user)) {
      if (hasAdminPermission(req.user, permKey)) {
        return next();
      }
      return res.status(403).json({ error: errorMessage });
    }
    if (allowRoles.includes(req.user.role)) {
      return next();
    }
    if (allowFlag && Boolean(req.user[allowFlag])) {
      return next();
    }
    if (typeof customCheck === 'function' && customCheck(req.user)) {
      return next();
    }
    return res.status(403).json({ error: errorMessage });
  };
}

/**
 * Legacy helper: Allows SUPER_ADMIN, PRINCIPAL, VICE_PRINCIPAL,
 * or Normal ADMIN who holds the specified permission (optional).
 */
function requirePrincipalOrVP(req, res, next) {
  if (!req.user || !['SUPER_ADMIN', 'PRINCIPAL', 'VICE_PRINCIPAL'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Access restricted to Super Admin, Principal, or Vice Principal.' });
  }
  return next();
}

const requireEpatrikaEditor = requireModuleAccess('manage_epatrika', {
  allowRoles: ['PRINCIPAL', 'VICE_PRINCIPAL'],
  allowFlag: 'is_epatrika_editor',
  errorMessage: 'E-Patrika editor permission required.',
});

const requireIctAccess = requireModuleAccess('manage_ict', {
  allowRoles: ['PRINCIPAL', 'VICE_PRINCIPAL', 'COMPUTER_OPERATOR'],
  customCheck: (user) => /ict|computer/i.test(user.subject || ''),
  errorMessage: 'ICT & Lab Tracker permission required.',
});

const requireIctManage = requireModuleAccess('manage_ict', {
  allowRoles: ['PRINCIPAL', 'VICE_PRINCIPAL'],
  errorMessage: 'ICT asset creation/deletion permission required.',
});

const requireStaffEditor = requireModuleAccess('manage_staff', {
  allowFlag: 'is_staff_editor',
  errorMessage: 'Staff Directory editor permission required.',
});

const requireMagazineEditor = requireModuleAccess('manage_magazine', {
  allowFlag: 'is_magazine_editor',
  errorMessage: 'Digital Magazine editor permission required.',
});

const requireNoticesAccess = requireModuleAccess('manage_notices', {
  allowRoles: ['PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'COMPUTER_OPERATOR'],
  errorMessage: 'Notice management permission required.',
});

const requireToppersAccess = requireModuleAccess('manage_toppers', {
  allowRoles: ['PRINCIPAL', 'VICE_PRINCIPAL'],
  errorMessage: 'Toppers management permission required.',
});

const requireStatsAccess = requireModuleAccess('manage_stats', {
  allowRoles: ['PRINCIPAL', 'VICE_PRINCIPAL'],
  errorMessage: 'School stats management permission required.',
});

const requireStudyMaterialsCreate = requireModuleAccess('manage_study_materials', {
  allowRoles: ['PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'COMPUTER_OPERATOR'],
  errorMessage: 'Study materials permission required.',
});

const requireStudyMaterialsDelete = requireModuleAccess('manage_study_materials', {
  allowRoles: ['PRINCIPAL', 'VICE_PRINCIPAL'],
  errorMessage: 'Study materials delete permission required.',
});

const requireGalleryCreate = requireModuleAccess('manage_gallery', {
  allowRoles: ['PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'COMPUTER_OPERATOR'],
  errorMessage: 'Photo gallery permission required.',
});

const requireGalleryDelete = requireModuleAccess('manage_gallery', {
  allowRoles: ['PRINCIPAL', 'VICE_PRINCIPAL'],
  errorMessage: 'Photo gallery delete permission required.',
});

const requireProxyAccess = requireModuleAccess('manage_proxy', {
  allowRoles: ['PRINCIPAL', 'VICE_PRINCIPAL'],
  errorMessage: 'Smart Proxy management permission required.',
});

const requireTimetableAccess = requireModuleAccess('manage_timetable', {
  allowRoles: ['PRINCIPAL', 'VICE_PRINCIPAL'],
  errorMessage: 'Timetable management permission required.',
});

const requireSqafUpload = requireModuleAccess('manage_sqaf', {
  allowRoles: ['PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'COMPUTER_OPERATOR'],
  errorMessage: 'SQAF vault permission required.',
});

const requireSqafDelete = requireModuleAccess('manage_sqaf', {
  allowRoles: ['PRINCIPAL', 'VICE_PRINCIPAL'],
  errorMessage: 'SQAF document delete permission required.',
});

const requireGrievancesAccess = requireModuleAccess('manage_grievances', {
  allowRoles: ['PRINCIPAL', 'VICE_PRINCIPAL'],
  errorMessage: 'Grievance inbox permission required.',
});

module.exports = {
  hydrateUserPermissions,
  verifyToken,
  requireSuperAdmin,
  requireAdmin,
  requirePrincipalOrVP,
  requireStaff,
  requireModuleAccess,
  requireEpatrikaEditor,
  requireIctAccess,
  requireIctManage,
  requireStaffEditor,
  requireMagazineEditor,
  requireNoticesAccess,
  requireToppersAccess,
  requireStatsAccess,
  requireStudyMaterialsCreate,
  requireStudyMaterialsDelete,
  requireGalleryCreate,
  requireGalleryDelete,
  requireProxyAccess,
  requireTimetableAccess,
  requireSqafUpload,
  requireSqafDelete,
  requireGrievancesAccess,
};
