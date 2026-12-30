const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../db/pool');
const {
  verifyToken,
  requireSuperAdmin,
  requireStaff,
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
  hydrateUserPermissions,
} = require('../middleware/auth');
const {
  PERMISSION_DEFINITIONS,
  createEmptyPermissions,
  createAllPermissions,
  normalizePermissions,
  mergePermissions,
  hasAdminPermission,
  isSuperAdmin,
  isNormalAdmin,
} = require('../config/permissions');
const { handleSingleFile, unlinkUploadedFile } = require('../middleware/upload');
const { DEFAULT_MAGAZINE_CONTENT } = require('../config/defaultMagazine');

const router = express.Router();

const ALL_USER_ROLES = ['SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'COMPUTER_OPERATOR'];

function hasFullModulePrivilege(user, permKey) {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  if (isNormalAdmin(user)) return hasAdminPermission(user, permKey);
  return ['PRINCIPAL', 'VICE_PRINCIPAL'].includes(user.role);
}

function parsePositiveId(rawId) {
  const num = Number(rawId);
  if (!Number.isInteger(num) || num <= 0) {
    return null;
  }
  return num;
}

async function countActiveSuperAdmins(excludeId = null) {
  if (excludeId) {
    const res = await pool.query(
      "SELECT COUNT(*)::int AS cnt FROM users WHERE role = 'SUPER_ADMIN' AND active = true AND id <> $1",
      [excludeId]
    );
    return res.rows[0].cnt;
  }
  const res = await pool.query(
    "SELECT COUNT(*)::int AS cnt FROM users WHERE role = 'SUPER_ADMIN' AND active = true"
  );
  return res.rows[0].cnt;
}

function syncLegacyFlagsFromPermissions(perms) {
  return {
    is_epatrika_editor: Boolean(perms.manage_epatrika),
    is_staff_editor: Boolean(perms.manage_staff),
    is_magazine_editor: Boolean(perms.manage_magazine),
  };
}

// All admin routes require valid JWT and staff/admin role
router.use(verifyToken, requireStaff);

// Permission catalog for UI rendering
router.get('/permissions-catalog', (_req, res) => {
  return res.json({ permissions: PERMISSION_DEFINITIONS });
});

// 0. Super Admin: Full User & Permission Management (SUPER_ADMIN only)
router.get('/users', requireSuperAdmin, async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, email, phone, role, subject, qualification,
              is_epatrika_editor, is_staff_editor, is_magazine_editor,
              admin_permissions, active, created_at
       FROM users
       ORDER BY
         CASE role
           WHEN 'SUPER_ADMIN' THEN 1
           WHEN 'ADMIN' THEN 2
           WHEN 'PRINCIPAL' THEN 3
           WHEN 'VICE_PRINCIPAL' THEN 4
           WHEN 'TEACHER' THEN 5
           WHEN 'COMPUTER_OPERATOR' THEN 6
           ELSE 7
         END,
         id ASC`
    );
    return res.json({ users: rows.map(hydrateUserPermissions) });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load users.' });
  }
});

router.post('/users', requireSuperAdmin, async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      role,
      subject,
      qualification,
      is_epatrika_editor,
      is_staff_editor,
      is_magazine_editor,
      admin_permissions,
    } = req.body || {};

    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'Name, email, password, and role are required.' });
    }
    const normalizedRole = role.toUpperCase();
    if (!ALL_USER_ROLES.includes(normalizedRole)) {
      return res.status(400).json({ error: 'Invalid role.' });
    }

    let finalPerms = createEmptyPermissions();
    let epatrikaFlag = Boolean(is_epatrika_editor);
    let staffFlag = Boolean(is_staff_editor);
    let magazineFlag = Boolean(is_magazine_editor);

    if (normalizedRole === 'SUPER_ADMIN') {
      finalPerms = createAllPermissions();
      epatrikaFlag = true;
      staffFlag = true;
      magazineFlag = true;
    } else if (normalizedRole === 'ADMIN') {
      finalPerms = normalizePermissions(admin_permissions);
      const synced = syncLegacyFlagsFromPermissions(finalPerms);
      epatrikaFlag = synced.is_epatrika_editor;
      staffFlag = synced.is_staff_editor;
      magazineFlag = synced.is_magazine_editor;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      `INSERT INTO users (
         name, email, phone, password_hash, role, subject, qualification,
         is_epatrika_editor, is_staff_editor, is_magazine_editor, admin_permissions, active
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, true)
       RETURNING id, name, email, phone, role, subject, qualification,
                 is_epatrika_editor, is_staff_editor, is_magazine_editor, admin_permissions, active, created_at`,
      [
        name.trim(),
        email.trim().toLowerCase(),
        (phone || '').trim(),
        passwordHash,
        normalizedRole,
        subject || '',
        (qualification || '').trim(),
        epatrikaFlag,
        staffFlag,
        magazineFlag,
        JSON.stringify(finalPerms),
      ]
    );
    return res.status(201).json({ user: hydrateUserPermissions(rows[0]) });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'A user with this email already exists.' });
    }
    console.error('Create user error:', err);
    return res.status(500).json({ error: 'Failed to create user.' });
  }
});

router.patch('/users/:id', requireSuperAdmin, async (req, res) => {
  try {
    const userId = parsePositiveId(req.params.id);
    if (!userId) return res.status(400).json({ error: 'Invalid user ID.' });
    const {
      name,
      email,
      phone,
      role,
      subject,
      qualification,
      is_epatrika_editor,
      is_staff_editor,
      is_magazine_editor,
      admin_permissions,
      active,
      password,
    } = req.body || {};

    const existingRes = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);
    if (existingRes.rows.length === 0) return res.status(404).json({ error: 'User not found.' });
    const existing = existingRes.rows[0];

    const normalizedRole = role ? role.toUpperCase() : existing.role;
    if (!ALL_USER_ROLES.includes(normalizedRole)) {
      return res.status(400).json({ error: 'Invalid role.' });
    }

    // Prevent locking out the system by demoting or disabling the last active Super Admin
    if (
      existing.role === 'SUPER_ADMIN' &&
      (normalizedRole !== 'SUPER_ADMIN' || active === false)
    ) {
      const otherSuperCount = await countActiveSuperAdmins(userId);
      if (otherSuperCount === 0) {
        return res.status(400).json({ error: 'Cannot demote or disable the last active Super Admin.' });
      }
    }

    let nextPerms = normalizePermissions(existing.admin_permissions);
    let nextEpatrika = is_epatrika_editor !== undefined ? Boolean(is_epatrika_editor) : existing.is_epatrika_editor;
    let nextStaff = is_staff_editor !== undefined ? Boolean(is_staff_editor) : existing.is_staff_editor;
    let nextMagazine = is_magazine_editor !== undefined ? Boolean(is_magazine_editor) : existing.is_magazine_editor;

    if (normalizedRole === 'SUPER_ADMIN') {
      nextPerms = createAllPermissions();
      nextEpatrika = true;
      nextStaff = true;
      nextMagazine = true;
    } else if (normalizedRole === 'ADMIN') {
      nextPerms =
        admin_permissions !== undefined
          ? mergePermissions(existing.admin_permissions, admin_permissions)
          : normalizePermissions(existing.admin_permissions);
      const synced = syncLegacyFlagsFromPermissions(nextPerms);
      nextEpatrika = synced.is_epatrika_editor;
      nextStaff = synced.is_staff_editor;
      nextMagazine = synced.is_magazine_editor;
    } else if (admin_permissions !== undefined) {
      nextPerms = mergePermissions(existing.admin_permissions, admin_permissions);
    }

    const cleanEmail = email && email.trim() ? email.trim().toLowerCase() : null;
    const passwordHash = password && password.trim() ? await bcrypt.hash(password.trim(), 10) : null;
    const { rows } = await pool.query(
      `UPDATE users
       SET name = COALESCE($1, name),
           email = COALESCE($2, email),
           phone = COALESCE($3, phone),
           role = $4,
           subject = COALESCE($5, subject),
           qualification = COALESCE($6, qualification),
           is_epatrika_editor = $7,
           is_staff_editor = $8,
           is_magazine_editor = $9,
           admin_permissions = $10::jsonb,
           active = COALESCE($11, active),
           password_hash = COALESCE($12, password_hash)
       WHERE id = $13
       RETURNING id, name, email, phone, role, subject, qualification,
                 is_epatrika_editor, is_staff_editor, is_magazine_editor, admin_permissions, active, created_at`,
      [
        name ? name.trim() : null,
        cleanEmail,
        phone !== undefined ? phone.trim() : null,
        normalizedRole,
        subject,
        qualification !== undefined ? qualification.trim() : null,
        nextEpatrika,
        nextStaff,
        nextMagazine,
        JSON.stringify(nextPerms),
        active,
        passwordHash,
        userId,
      ]
    );
    return res.json({ user: hydrateUserPermissions(rows[0]) });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'A user with this email already exists.' });
    }
    console.error('Update user error:', err);
    return res.status(500).json({ error: 'Failed to update user.' });
  }
});

// Dedicated endpoint for Super Admin to grant/revoke granular powers for a Normal Admin
router.patch('/users/:id/permissions', requireSuperAdmin, async (req, res) => {
  try {
    const userId = parsePositiveId(req.params.id);
    if (!userId) return res.status(400).json({ error: 'Invalid user ID.' });

    const { permissions, replaceAll } = req.body || {};
    if (!permissions || typeof permissions !== 'object' || Array.isArray(permissions)) {
      return res.status(400).json({ error: 'Valid permissions object is required.' });
    }

    const existingRes = await pool.query(
      'SELECT id, role, admin_permissions FROM users WHERE id = $1',
      [userId]
    );
    if (existingRes.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }
    const target = existingRes.rows[0];
    if (target.role === 'SUPER_ADMIN') {
      return res.status(400).json({ error: 'Super Admin already holds all website permissions.' });
    }

    const nextPerms = replaceAll
      ? normalizePermissions(permissions)
      : mergePermissions(target.admin_permissions, permissions);
    const synced = syncLegacyFlagsFromPermissions(nextPerms);

    const { rows } = await pool.query(
      `UPDATE users
       SET admin_permissions = $1::jsonb,
           is_epatrika_editor = $2,
           is_staff_editor = $3,
           is_magazine_editor = $4
       WHERE id = $5
       RETURNING id, name, email, phone, role, subject, qualification,
                 is_epatrika_editor, is_staff_editor, is_magazine_editor, admin_permissions, active, created_at`,
      [
        JSON.stringify(nextPerms),
        synced.is_epatrika_editor,
        synced.is_staff_editor,
        synced.is_magazine_editor,
        userId,
      ]
    );
    return res.json({ user: hydrateUserPermissions(rows[0]) });
  } catch (err) {
    console.error('Update permissions error:', err);
    return res.status(500).json({ error: 'Failed to update admin permissions.' });
  }
});

router.delete('/users/:id', requireSuperAdmin, async (req, res) => {
  try {
    const userId = parsePositiveId(req.params.id);
    if (!userId) return res.status(400).json({ error: 'Invalid user ID.' });
    if (userId === Number(req.user.id)) {
      return res.status(400).json({ error: 'You cannot delete your own active Super Admin account.' });
    }
    const existingRes = await pool.query('SELECT role FROM users WHERE id = $1', [userId]);
    if (existingRes.rows.length === 0) return res.status(404).json({ error: 'User not found.' });
    if (existingRes.rows[0].role === 'SUPER_ADMIN') {
      const otherSuperCount = await countActiveSuperAdmins(userId);
      if (otherSuperCount === 0) {
        return res.status(400).json({ error: 'Cannot delete the last active Super Admin.' });
      }
    }
    const { rowCount } = await pool.query('DELETE FROM users WHERE id = $1', [userId]);
    if (rowCount === 0) return res.status(404).json({ error: 'User not found.' });
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete user.' });
  }
});

// 0b. Delegated Faculty & Staff Directory Management (Admin or delegated faculty)
const STAFF_DIRECTORY_ROLES = ['PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'COMPUTER_OPERATOR'];

// 0c. Digital Magazine Content Editor & Power Transfer (Admin or delegated Magazine Editor)
router.get('/magazine', requireMagazineEditor, async (req, res) => {
  try {
    const [magRes, staffRes, epatrikaRes] = await Promise.all([
      pool.query(
        `SELECT m.edition_key, m.content_json, m.updated_at, u.name AS updated_by_name, u.email AS updated_by_email
         FROM magazine_content m
         LEFT JOIN users u ON u.id = m.updated_by
         WHERE m.edition_key = $1`,
        ['udaan-2026-27']
      ),
      isSuperAdmin(req.user)
        ? pool.query(
            `SELECT id, name, email, role, subject, is_magazine_editor, is_epatrika_editor, is_staff_editor, active
             FROM users
             WHERE active = true
             ORDER BY id ASC`
          )
        : Promise.resolve({ rows: [] }),
      pool.query(
        `SELECT id, student_name, class_grade, entry_type, title_en, title_hi, content, media_url, status, created_at
         FROM epatrika_entries
         WHERE status = 'APPROVED'
         ORDER BY created_at DESC`
      ),
    ]);

    const row = magRes.rows[0];
    return res.json({
      editionKey: 'udaan-2026-27',
      content: row ? row.content_json : DEFAULT_MAGAZINE_CONTENT,
      updatedAt: row ? row.updated_at : null,
      updatedBy: row?.updated_by_name ? `${row.updated_by_name} (${row.updated_by_email})` : null,
      staff: staffRes.rows,
      epatrikaEntries: epatrikaRes.rows,
    });
  } catch (err) {
    console.error('Admin magazine GET error:', err);
    return res.status(500).json({ error: 'Failed to load magazine content.' });
  }
});

router.put('/magazine', requireMagazineEditor, async (req, res) => {
  try {
    const { content } = req.body || {};
    if (!content || typeof content !== 'object' || Array.isArray(content)) {
      return res.status(400).json({ error: 'Valid magazine content object is required.' });
    }

    const { rows } = await pool.query(
      `INSERT INTO magazine_content (edition_key, content_json, updated_by, updated_at)
       VALUES ($1, $2::jsonb, $3, NOW())
       ON CONFLICT (edition_key)
       DO UPDATE SET content_json = EXCLUDED.content_json,
                     updated_by = EXCLUDED.updated_by,
                     updated_at = NOW()
       RETURNING edition_key, content_json, updated_at`,
      ['udaan-2026-27', JSON.stringify(content), req.user.id]
    );

    return res.json({
      saved: true,
      editionKey: rows[0].edition_key,
      content: rows[0].content_json,
      updatedAt: rows[0].updated_at,
    });
  } catch (err) {
    console.error('Admin magazine PUT error:', err);
    return res.status(500).json({ error: 'Failed to save magazine content.' });
  }
});

router.post('/magazine/reset', requireMagazineEditor, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `INSERT INTO magazine_content (edition_key, content_json, updated_by, updated_at)
       VALUES ($1, $2::jsonb, $3, NOW())
       ON CONFLICT (edition_key)
       DO UPDATE SET content_json = EXCLUDED.content_json,
                     updated_by = EXCLUDED.updated_by,
                     updated_at = NOW()
       RETURNING edition_key, content_json, updated_at`,
      ['udaan-2026-27', JSON.stringify(DEFAULT_MAGAZINE_CONTENT), req.user.id]
    );
    return res.json({
      reset: true,
      content: rows[0].content_json,
      updatedAt: rows[0].updated_at,
    });
  } catch (err) {
    console.error('Admin magazine reset error:', err);
    return res.status(500).json({ error: 'Failed to reset magazine content.' });
  }
});

router.post(
  '/magazine/upload-image',
  requireMagazineEditor,
  handleSingleFile('image', { maxFileSize: 5 * 1024 * 1024, allowedTypes: ['image/jpeg', 'image/png', 'image/webp'] }),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'Image file is required.' });
      }
      return res.status(201).json({ url: `/uploads/images/${req.file.filename}` });
    } catch (err) {
      console.error('Magazine image upload error:', err);
      return res.status(500).json({ error: 'Failed to upload image.' });
    }
  }
);

// Transfer an E-Patrika entry into the Digital Magazine as a new customizable page
router.post('/magazine/transfer-epatrika', requireMagazineEditor, async (req, res) => {
  try {
    const entryId = Number(req.body?.entryId);
    if (!Number.isInteger(entryId) || entryId <= 0) {
      return res.status(400).json({ error: 'Valid E-Patrika entryId is required.' });
    }

    const entryRes = await pool.query(
      `SELECT id, student_name, class_grade, entry_type, title_en, title_hi, content, media_url, status
       FROM epatrika_entries
       WHERE id = $1`,
      [entryId]
    );
    const entry = entryRes.rows[0];
    if (!entry) {
      return res.status(404).json({ error: 'E-Patrika entry not found.' });
    }

    const magRes = await pool.query(
      'SELECT content_json FROM magazine_content WHERE edition_key = $1',
      ['udaan-2026-27']
    );
    const currentContent = magRes.rows[0]?.content_json
      ? { ...DEFAULT_MAGAZINE_CONTENT, ...magRes.rows[0].content_json }
      : { ...DEFAULT_MAGAZINE_CONTENT };
    const existingCustomPages = Array.isArray(currentContent.customPages)
      ? [...currentContent.customPages]
      : [];

    if (existingCustomPages.some((p) => Number(p?.sourceEntryId) === entryId)) {
      return res.status(409).json({
        error: 'This E-Patrika entry has already been transferred to the magazine.',
        alreadyTransferred: true,
      });
    }

    const entryType = String(entry.entry_type || 'FEATURE').toUpperCase();
    const typeMeta = {
      POEM: {
        sectionEn: 'E-Patrika Poetry',
        sectionHi: 'कविता व सृजन',
        badge: 'E-PATRIKA • POETRY',
        layout: 'poetry',
        accentColor: '#7b1e2b',
      },
      ESSAY: {
        sectionEn: 'E-Patrika Essay',
        sectionHi: 'निबंध व विचार',
        badge: 'E-PATRIKA • ESSAY',
        layout: entry.media_url ? 'photo-feature' : 'editorial',
        accentColor: '#1e6091',
      },
      SCIENCE_MODEL: {
        sectionEn: 'Science Model',
        sectionHi: 'विज्ञान मॉडल',
        badge: 'E-PATRIKA • INNOVATION',
        layout: entry.media_url ? 'photo-feature' : 'editorial',
        accentColor: '#15803d',
      },
      ARTWORK: {
        sectionEn: 'Student Artwork',
        sectionHi: 'छात्रा कलाकृति',
        badge: 'E-PATRIKA • ARTWORK',
        layout: entry.media_url ? 'photo-feature' : 'showcase',
        accentColor: '#b45309',
      },
    };
    const meta = typeMeta[entryType] || {
      sectionEn: 'Student Feature',
      sectionHi: 'ई-पत्रिका रचना',
      badge: `E-PATRIKA • ${entryType.replace(/_/g, ' ')}`,
      layout: entry.media_url ? 'photo-feature' : 'editorial',
      accentColor: '#7b1e2b',
    };

    const newPage = {
      id: `pg-${Date.now()}-${entry.id}`,
      sourceEntryId: entry.id,
      sectionEn: meta.sectionEn,
      sectionHi: meta.sectionHi,
      badge: meta.badge,
      title: entry.title_en || entry.title_hi || 'Student Feature',
      subtitleHi: entry.title_hi || '',
      layout: meta.layout,
      photo: entry.media_url || '',
      body: entry.content || '',
      bodyHi: '',
      author: `— ${entry.student_name}${entry.class_grade ? ` | ${entry.class_grade}` : ''}`,
      accentColor: meta.accentColor,
    };

    const nextContent = {
      ...currentContent,
      customPages: [...existingCustomPages, newPage],
    };

    const { rows } = await pool.query(
      `INSERT INTO magazine_content (edition_key, content_json, updated_by, updated_at)
       VALUES ($1, $2::jsonb, $3, NOW())
       ON CONFLICT (edition_key)
       DO UPDATE SET content_json = EXCLUDED.content_json,
                     updated_by = EXCLUDED.updated_by,
                     updated_at = NOW()
       RETURNING content_json, updated_at`,
      ['udaan-2026-27', JSON.stringify(nextContent), req.user.id]
    );

    const newPageNumber = 11 + nextContent.customPages.length;
    return res.status(201).json({
      transferred: true,
      page: newPage,
      pageNumber: newPageNumber,
      totalPages: 12 + nextContent.customPages.length,
      content: rows[0].content_json,
      updatedAt: rows[0].updated_at,
    });
  } catch (err) {
    console.error('Transfer E-Patrika to magazine error:', err);
    return res.status(500).json({ error: 'Failed to transfer E-Patrika entry to magazine.' });
  }
});

// Transfer/delegate Digital Magazine editor power to a staff member (Super Admin only)
router.post('/magazine/transfer-editor', requireSuperAdmin, async (req, res) => {
  const client = await pool.connect();
  try {
    const targetUserId = parsePositiveId(req.body?.targetUserId);
    if (!targetUserId) {
      return res.status(400).json({ error: 'Please select a valid staff member.' });
    }

    await client.query('BEGIN');
    const targetRes = await client.query(
      'SELECT id, name, email, role, active, admin_permissions FROM users WHERE id = $1',
      [targetUserId]
    );
    if (targetRes.rows.length === 0 || !targetRes.rows[0].active) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Target staff account not found or inactive.' });
    }

    const nextPerms = mergePermissions(targetRes.rows[0].admin_permissions, { manage_magazine: true });
    await client.query(
      `UPDATE users
       SET is_magazine_editor = TRUE,
           admin_permissions = $1::jsonb
       WHERE id = $2`,
      [JSON.stringify(nextPerms), targetUserId]
    );

    await client.query('COMMIT');
    return res.json({
      transferred: true,
      targetUser: targetRes.rows[0],
      revokedSelf: false,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Transfer magazine editor error:', err);
    return res.status(500).json({ error: 'Failed to transfer magazine editor permission.' });
  } finally {
    client.release();
  }
});

// Revoke Magazine editor power (Super Admin only)
router.post('/magazine/revoke-editor', requireSuperAdmin, async (req, res) => {
  try {
    const targetUserId = parsePositiveId(req.body?.targetUserId);
    if (!targetUserId) {
      return res.status(400).json({ error: 'Invalid staff member ID.' });
    }
    const existingRes = await pool.query('SELECT admin_permissions FROM users WHERE id = $1', [targetUserId]);
    if (existingRes.rows.length > 0) {
      const nextPerms = mergePermissions(existingRes.rows[0].admin_permissions, { manage_magazine: false });
      await pool.query(
        'UPDATE users SET is_magazine_editor = FALSE, admin_permissions = $1::jsonb WHERE id = $2',
        [JSON.stringify(nextPerms), targetUserId]
      );
    }
    return res.json({ revoked: true, targetUserId });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to revoke magazine editor permission.' });
  }
});

// Transfer ALL Super Admin (SUPER_ADMIN) authority to another active staff member (SUPER_ADMIN only, password verified)
router.post('/transfer-super-admin', requireSuperAdmin, async (req, res) => {
  const client = await pool.connect();
  try {
    const targetUserId = parsePositiveId(req.body?.targetUserId);
    const currentPassword = String(req.body?.currentPassword || '');
    const demoteToRole = String(req.body?.demoteToRole || 'ADMIN').toUpperCase();
    const allowedFallbackRoles = ['ADMIN', 'PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'COMPUTER_OPERATOR'];

    if (!targetUserId) {
      return res.status(400).json({ error: 'Please select a valid staff member to receive Super Admin power.' });
    }
    if (targetUserId === Number(req.user.id)) {
      return res.status(400).json({ error: 'You already hold Super Admin authority.' });
    }
    if (!allowedFallbackRoles.includes(demoteToRole)) {
      return res.status(400).json({ error: 'Invalid fallback role selected.' });
    }
    if (!currentPassword) {
      return res.status(400).json({ error: 'Your current password is required to confirm Super Admin transfer.' });
    }

    const meRes = await client.query('SELECT id, password_hash FROM users WHERE id = $1', [req.user.id]);
    if (meRes.rows.length === 0) {
      return res.status(404).json({ error: 'Current account not found.' });
    }
    const passwordOk = await bcrypt.compare(currentPassword, meRes.rows[0].password_hash);
    if (!passwordOk) {
      return res.status(401).json({ error: 'Incorrect password. Super Admin transfer cancelled.' });
    }

    await client.query('BEGIN');
    const targetRes = await client.query(
      'SELECT id, name, email, role, active FROM users WHERE id = $1',
      [targetUserId]
    );
    if (targetRes.rows.length === 0 || !targetRes.rows[0].active) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Selected staff account not found or inactive.' });
    }

    // Grant full Super Admin power to recipient
    await client.query(
      `UPDATE users
       SET role = 'SUPER_ADMIN',
           is_magazine_editor = TRUE,
           is_epatrika_editor = TRUE,
           is_staff_editor = TRUE,
           admin_permissions = $1::jsonb
       WHERE id = $2`,
      [JSON.stringify(createAllPermissions()), targetUserId]
    );

    // Step down outgoing Super Admin to chosen fallback role
    await client.query(
      `UPDATE users
       SET role = $1,
           is_magazine_editor = FALSE,
           is_staff_editor = FALSE,
           admin_permissions = $2::jsonb
       WHERE id = $3`,
      [demoteToRole, JSON.stringify(createEmptyPermissions()), req.user.id]
    );

    await client.query('COMMIT');
    return res.json({
      transferred: true,
      newSuperAdmin: targetRes.rows[0],
      demoteToRole,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Super Admin transfer error:', err);
    return res.status(500).json({ error: 'Failed to transfer Super Admin authority.' });
  } finally {
    client.release();
  }
});

router.get('/staff-directory', requireStaffEditor, async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, email, phone, role, subject, qualification, active
       FROM users
       WHERE role NOT IN ('SUPER_ADMIN', 'ADMIN')
       ORDER BY
         CASE role
           WHEN 'PRINCIPAL' THEN 1
           WHEN 'VICE_PRINCIPAL' THEN 2
           WHEN 'TEACHER' THEN 3
           WHEN 'COMPUTER_OPERATOR' THEN 4
           ELSE 5
         END,
         name ASC`
    );
    return res.json({ staff: rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load staff directory.' });
  }
});

router.post('/staff-directory', requireStaffEditor, async (req, res) => {
  try {
    const { name, email, phone, password, role, subject, qualification } = req.body || {};
    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'Name, email, password, and role are required.' });
    }
    const normalizedRole = role.toUpperCase();
    if (!STAFF_DIRECTORY_ROLES.includes(normalizedRole)) {
      return res.status(400).json({ error: 'Invalid staff role.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, phone, password_hash, role, subject, qualification, active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, true)
       RETURNING id, name, email, phone, role, subject, qualification, active`,
      [
        name.trim(),
        email.trim().toLowerCase(),
        (phone || '').trim(),
        passwordHash,
        normalizedRole,
        (subject || '').trim(),
        (qualification || '').trim(),
      ]
    );
    return res.status(201).json({ member: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'A staff member with this email already exists.' });
    }
    console.error('Create staff directory member error:', err);
    return res.status(500).json({ error: 'Failed to add staff member.' });
  }
});

router.patch('/staff-directory/:id', requireStaffEditor, async (req, res) => {
  try {
    const memberId = parsePositiveId(req.params.id);
    if (!memberId) return res.status(400).json({ error: 'Invalid staff member ID.' });
    const { name, phone, role, subject, qualification, active } = req.body || {};
    const normalizedRole = role ? role.toUpperCase() : null;
    if (normalizedRole && !STAFF_DIRECTORY_ROLES.includes(normalizedRole)) {
      return res.status(400).json({ error: 'Invalid staff role.' });
    }

    const { rows } = await pool.query(
      `UPDATE users
       SET name = COALESCE($1, name),
           phone = COALESCE($2, phone),
           role = COALESCE($3, role),
           subject = COALESCE($4, subject),
           qualification = COALESCE($5, qualification),
           active = COALESCE($6, active)
       WHERE id = $7 AND role NOT IN ('SUPER_ADMIN', 'ADMIN')
       RETURNING id, name, email, phone, role, subject, qualification, active`,
      [
        name ? name.trim() : null,
        phone !== undefined ? phone.trim() : null,
        normalizedRole,
        subject !== undefined ? subject.trim() : null,
        qualification !== undefined ? qualification.trim() : null,
        active,
        memberId,
      ]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Staff member not found.' });
    return res.json({ member: rows[0] });
  } catch (err) {
    console.error('Update staff directory member error:', err);
    return res.status(500).json({ error: 'Failed to update staff member.' });
  }
});

router.delete('/staff-directory/:id', requireStaffEditor, async (req, res) => {
  try {
    const memberId = parsePositiveId(req.params.id);
    if (!memberId) return res.status(400).json({ error: 'Invalid staff member ID.' });
    if (memberId === Number(req.user.id)) {
      return res.status(400).json({ error: 'You cannot delete your own account.' });
    }
    const { rowCount } = await pool.query("DELETE FROM users WHERE id = $1 AND role NOT IN ('SUPER_ADMIN', 'ADMIN')", [memberId]);
    if (rowCount === 0) return res.status(404).json({ error: 'Staff member not found.' });
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete staff member.' });
  }
});

// 1. Overview counts
router.get('/overview', async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const canViewGrievances = hasFullModulePrivilege(req.user, 'manage_grievances');
    const canViewEpatrika = isSuperAdmin(req.user)
      || (isNormalAdmin(req.user) ? hasAdminPermission(req.user, 'manage_epatrika') : (['PRINCIPAL', 'VICE_PRINCIPAL'].includes(req.user.role) || Boolean(req.user.is_epatrika_editor)));
    const canViewIct = isSuperAdmin(req.user)
      || (isNormalAdmin(req.user) ? hasAdminPermission(req.user, 'manage_ict') : (['PRINCIPAL', 'VICE_PRINCIPAL', 'COMPUTER_OPERATOR'].includes(req.user.role) || /ict|computer/i.test(req.user.subject || '')));
    const canViewProxy = hasFullModulePrivilege(req.user, 'manage_proxy');
    const canViewSqaf = isSuperAdmin(req.user)
      || (isNormalAdmin(req.user) ? hasAdminPermission(req.user, 'manage_sqaf') : true);

    const [pendingEpatrika, faultyIct, todayProxies, sqafCount, grievanceRes, adminStatsRes] = await Promise.all([
      canViewEpatrika
        ? pool.query("SELECT COUNT(*)::int AS cnt FROM epatrika_entries WHERE status = 'PENDING'")
        : Promise.resolve({ rows: [{ cnt: null }] }),
      canViewIct
        ? pool.query("SELECT COUNT(*)::int AS cnt FROM ict_assets WHERE status = 'NEEDS_REPAIR'")
        : Promise.resolve({ rows: [{ cnt: null }] }),
      canViewProxy || !isNormalAdmin(req.user)
        ? pool.query('SELECT COUNT(*)::int AS cnt FROM proxy_logs WHERE date = $1', [today])
        : Promise.resolve({ rows: [{ cnt: null }] }),
      canViewSqaf
        ? pool.query('SELECT COUNT(DISTINCT pillar)::int AS pillars, COUNT(*)::int AS total_docs FROM sqaf_vault')
        : Promise.resolve({ rows: [{ pillars: null, total_docs: null }] }),
      canViewGrievances
        ? pool.query('SELECT COUNT(*)::int AS cnt FROM grievances WHERE is_resolved = false')
        : Promise.resolve({ rows: [{ cnt: null }] }),
      isSuperAdmin(req.user)
        ? pool.query(
            `SELECT
               COUNT(*) FILTER (WHERE role = 'SUPER_ADMIN' AND active = true)::int AS super_admins,
               COUNT(*) FILTER (WHERE role = 'ADMIN' AND active = true)::int AS normal_admins,
               COUNT(*) FILTER (WHERE active = true)::int AS active_users
             FROM users`
          )
        : Promise.resolve({ rows: [null] }),
    ]);

    return res.json({
      pendingEpatrikaCount: pendingEpatrika.rows[0].cnt,
      faultyIctCount: faultyIct.rows[0].cnt,
      todayProxyCount: todayProxies.rows[0].cnt,
      sqafPillarsCovered: sqafCount.rows[0].pillars,
      sqafTotalDocs: sqafCount.rows[0].total_docs,
      unresolvedGrievancesCount: grievanceRes.rows[0].cnt,
      adminSummary: adminStatsRes.rows[0],
    });
  } catch (err) {
    console.error('Admin overview error:', err);
    return res.status(500).json({ error: 'Failed to load dashboard overview.' });
  }
});

// Active staff/teachers list
router.get('/teachers', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, email, role, subject, is_epatrika_editor
       FROM users
       WHERE active = true
       ORDER BY name ASC`
    );
    return res.json({ teachers: rows });
  } catch (err) {
    console.error('Admin teachers error:', err);
    return res.status(500).json({ error: 'Failed to load staff list.' });
  }
});

// 2. Notices CRUD
router.get('/notices', requireNoticesAccess, async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT n.*, u.name AS author_name
       FROM notices n
       LEFT JOIN users u ON u.id = n.created_by
       ORDER BY n.created_at DESC`
    );
    return res.json({ notices: rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load notices.' });
  }
});

router.post('/notices', requireNoticesAccess, handleSingleFile('file'), async (req, res) => {
  try {
    const { category, title_en, title_hi, body_en, body_hi, is_urgent } = req.body || {};
    if (!category || !title_en || !body_en) {
      unlinkUploadedFile(req.uploadedFileUrl);
      return res.status(400).json({ error: 'Category, English title, and English body are required.' });
    }
    const urgentFlag = hasFullModulePrivilege(req.user, 'manage_notices')
      ? is_urgent === true || is_urgent === 'true'
      : false;

    const { rows } = await pool.query(
      `INSERT INTO notices (category, title_en, title_hi, body_en, body_hi, is_urgent, attachment_url, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        category.toUpperCase(),
        title_en.trim(),
        (title_hi || title_en).trim(),
        body_en.trim(),
        (body_hi || body_en).trim(),
        urgentFlag,
        req.uploadedFileUrl || null,
        req.user.id,
      ]
    );
    return res.status(201).json({ notice: rows[0] });
  } catch (err) {
    unlinkUploadedFile(req.uploadedFileUrl);
    console.error('Create notice error:', err);
    return res.status(500).json({ error: 'Failed to create notice.' });
  }
});

router.put('/notices/:id', requireNoticesAccess, async (req, res) => {
  try {
    const noticeId = parsePositiveId(req.params.id);
    if (!noticeId) {
      return res.status(400).json({ error: 'Invalid notice ID.' });
    }

    const { category, title_en, title_hi, body_en, body_hi, is_urgent } = req.body || {};
    const privileged = hasFullModulePrivilege(req.user, 'manage_notices');

    const existingRes = await pool.query('SELECT created_by, is_urgent FROM notices WHERE id = $1', [noticeId]);
    if (existingRes.rowCount === 0) {
      return res.status(404).json({ error: 'Notice not found.' });
    }

    if (!privileged && Number(existingRes.rows[0].created_by) !== Number(req.user.id)) {
      return res.status(403).json({ error: 'You can only edit notices you created.' });
    }

    let urgentUpdate = null;
    if (is_urgent !== undefined) {
      const wantsUrgent = is_urgent === true || is_urgent === 'true';
      if (!privileged && wantsUrgent) {
        return res.status(403).json({ error: 'Only authorized admins, Principal, or Vice Principal can mark a notice as urgent.' });
      }
      urgentUpdate = privileged ? wantsUrgent : null;
    }

    const { rows } = await pool.query(
      `UPDATE notices
       SET category = COALESCE($1, category),
           title_en = COALESCE($2, title_en),
           title_hi = COALESCE($3, title_hi),
           body_en = COALESCE($4, body_en),
           body_hi = COALESCE($5, body_hi),
           is_urgent = COALESCE($6, is_urgent)
       WHERE id = $7
       RETURNING *`,
      [
        category ? category.toUpperCase() : null,
        title_en !== undefined ? title_en : null,
        title_hi !== undefined ? title_hi : null,
        body_en !== undefined ? body_en : null,
        body_hi !== undefined ? body_hi : null,
        urgentUpdate,
        noticeId,
      ]
    );
    return res.json({ notice: rows[0] });
  } catch (err) {
    console.error('Update notice error:', err);
    return res.status(500).json({ error: 'Failed to update notice.' });
  }
});

router.delete('/notices/:id', requireNoticesAccess, async (req, res) => {
  try {
    const noticeId = parsePositiveId(req.params.id);
    if (!noticeId) {
      return res.status(400).json({ error: 'Invalid notice ID.' });
    }

    if (!hasFullModulePrivilege(req.user, 'manage_notices')) {
      const check = await pool.query('SELECT created_by FROM notices WHERE id = $1', [noticeId]);
      if (check.rowCount === 0) return res.status(404).json({ error: 'Notice not found.' });
      if (Number(check.rows[0].created_by) !== Number(req.user.id)) {
        return res.status(403).json({ error: 'You can only delete notices you created.' });
      }
    }

    const { rows } = await pool.query('DELETE FROM notices WHERE id = $1 RETURNING attachment_url', [noticeId]);
    if (rows.length === 0) return res.status(404).json({ error: 'Notice not found.' });
    unlinkUploadedFile(rows[0].attachment_url);
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete notice.' });
  }
});

// 3. Toppers CRUD
router.get('/toppers', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM toppers ORDER BY academic_year DESC, percentage DESC');
    return res.json({ toppers: rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch toppers.' });
  }
});

router.post('/toppers', requireToppersAccess, handleSingleFile('file'), async (req, res) => {
  try {
    const { student_name, class_grade, stream, percentage, academic_year } = req.body || {};
    if (!student_name || !class_grade || !percentage || !academic_year) {
      unlinkUploadedFile(req.uploadedFileUrl);
      return res.status(400).json({ error: 'Student name, class, percentage, and academic year are required.' });
    }
    const { rows } = await pool.query(
      `INSERT INTO toppers (student_name, class_grade, stream, percentage, academic_year, photo_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [student_name.trim(), class_grade, stream || 'General', Number(percentage), academic_year, req.uploadedFileUrl || null]
    );
    return res.status(201).json({ topper: rows[0] });
  } catch (err) {
    unlinkUploadedFile(req.uploadedFileUrl);
    console.error('Create topper error:', err);
    return res.status(500).json({ error: 'Failed to add topper.' });
  }
});

router.delete('/toppers/:id', requireToppersAccess, async (req, res) => {
  try {
    const topperId = parsePositiveId(req.params.id);
    if (!topperId) return res.status(400).json({ error: 'Invalid topper ID.' });
    const { rows } = await pool.query('DELETE FROM toppers WHERE id = $1 RETURNING photo_url', [topperId]);
    if (rows.length === 0) return res.status(404).json({ error: 'Topper not found.' });
    unlinkUploadedFile(rows[0].photo_url);
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete topper.' });
  }
});

// 4. School Stats Update
router.get('/stats', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM school_stats ORDER BY id ASC');
    return res.json({ stats: rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch stats.' });
  }
});

router.put('/stats/:id', requireStatsAccess, async (req, res) => {
  try {
    const statId = parsePositiveId(req.params.id);
    if (!statId) return res.status(400).json({ error: 'Invalid stat ID.' });
    const { value, unit, label_en, label_hi } = req.body || {};
    const { rows } = await pool.query(
      `UPDATE school_stats
       SET value = COALESCE($1, value),
           unit = COALESCE($2, unit),
           label_en = COALESCE($3, label_en),
           label_hi = COALESCE($4, label_hi)
       WHERE id = $5
       RETURNING *`,
      [value, unit, label_en, label_hi, statId]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Stat record not found.' });
    return res.json({ stat: rows[0] });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update stat.' });
  }
});

// 5. Study Materials CRUD
router.get('/study-materials', requireStudyMaterialsCreate, async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM study_materials ORDER BY created_at DESC');
    return res.json({ materials: rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch study materials.' });
  }
});

router.post('/study-materials', requireStudyMaterialsCreate, handleSingleFile('file'), async (req, res) => {
  try {
    const { class_grade, subject, material_type, title_en, title_hi, file_url } = req.body || {};
    const finalUrl = req.uploadedFileUrl || file_url;
    if (!class_grade || !subject || !material_type || !title_en || !finalUrl) {
      unlinkUploadedFile(req.uploadedFileUrl);
      return res.status(400).json({ error: 'Class, subject, type, title, and file or URL are required.' });
    }
    const { rows } = await pool.query(
      `INSERT INTO study_materials (class_grade, subject, material_type, title_en, title_hi, file_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [class_grade, subject.trim(), material_type.toUpperCase(), title_en.trim(), (title_hi || title_en).trim(), finalUrl]
    );
    return res.status(201).json({ material: rows[0] });
  } catch (err) {
    unlinkUploadedFile(req.uploadedFileUrl);
    console.error('Create study material error:', err);
    return res.status(500).json({ error: 'Failed to add study material.' });
  }
});

router.delete('/study-materials/:id', requireStudyMaterialsDelete, async (req, res) => {
  try {
    const materialId = parsePositiveId(req.params.id);
    if (!materialId) return res.status(400).json({ error: 'Invalid study material ID.' });
    const { rows } = await pool.query('DELETE FROM study_materials WHERE id = $1 RETURNING file_url', [materialId]);
    if (rows.length === 0) return res.status(404).json({ error: 'Study material not found.' });

    unlinkUploadedFile(rows[0].file_url);
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete study material.' });
  }
});

// 6. Gallery CRUD
router.get('/gallery', requireGalleryCreate, async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT * FROM gallery
       WHERE image_url NOT LIKE '/assets/gallery-%'
       ORDER BY created_at DESC, id DESC`
    );
    return res.json({ gallery: rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch gallery.' });
  }
});

router.post('/gallery', requireGalleryCreate, handleSingleFile('file'), async (req, res) => {
  try {
    const { event_title_en, event_title_hi, category, image_url } = req.body || {};
    const finalUrl = req.uploadedFileUrl || image_url;
    if (!event_title_en || !category || !finalUrl) {
      unlinkUploadedFile(req.uploadedFileUrl);
      return res.status(400).json({ error: 'Event title, category, and compressed image file are required.' });
    }
    const { rows } = await pool.query(
      `INSERT INTO gallery (event_title_en, event_title_hi, category, image_url)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [event_title_en.trim(), (event_title_hi || event_title_en).trim(), category.trim().toUpperCase(), finalUrl]
    );
    return res.status(201).json({ item: rows[0] });
  } catch (err) {
    unlinkUploadedFile(req.uploadedFileUrl);
    console.error('Create gallery error:', err);
    return res.status(500).json({ error: 'Failed to add gallery photo.' });
  }
});

router.delete('/gallery/:id', requireGalleryDelete, async (req, res) => {
  try {
    const galleryId = parsePositiveId(req.params.id);
    if (!galleryId) return res.status(400).json({ error: 'Invalid gallery item ID.' });
    const { rows } = await pool.query('DELETE FROM gallery WHERE id = $1 RETURNING image_url', [galleryId]);
    if (rows.length === 0) return res.status(404).json({ error: 'Gallery item not found.' });

    unlinkUploadedFile(rows[0].image_url);
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete gallery item.' });
  }
});

// 7. E-Patrika Moderation
router.get('/epatrika', requireEpatrikaEditor, async (req, res) => {
  try {
    const { status } = req.query;
    const params = [];
    let sql = `SELECT e.*, u.name AS reviewer_name
               FROM epatrika_entries e
               LEFT JOIN users u ON u.id = e.reviewed_by`;
    if (status && status !== 'ALL') {
      params.push(status.toUpperCase());
      sql += ' WHERE e.status = $1';
    }
    sql += ' ORDER BY e.created_at DESC';

    const { rows } = await pool.query(sql, params);
    return res.json({ entries: rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load E-Patrika moderation queue.' });
  }
});

router.patch('/epatrika/:id/moderate', requireEpatrikaEditor, async (req, res) => {
  try {
    const entryId = parsePositiveId(req.params.id);
    if (!entryId) return res.status(400).json({ error: 'Invalid E-Patrika entry ID.' });
    const { status } = req.body || {};
    if (!['APPROVED', 'REJECTED', 'PENDING'].includes((status || '').toUpperCase())) {
      return res.status(400).json({ error: 'Status must be APPROVED, REJECTED, or PENDING.' });
    }
    const { rows } = await pool.query(
      `UPDATE epatrika_entries
       SET status = $1, reviewed_by = $2
       WHERE id = $3
       RETURNING *`,
      [status.toUpperCase(), req.user.id, entryId]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'E-Patrika entry not found.' });
    return res.json({ entry: rows[0] });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to moderate E-Patrika entry.' });
  }
});

// 8. Teacher Read-Only Timetable & Proxy Alerts + Smart Proxy Generator (Principal/VP/Admin)
router.get('/my-schedule', async (req, res) => {
  try {
    const [ttRes, proxyRes] = await Promise.all([
      pool.query(
        `SELECT id, day_of_week, period_number, class_grade, subject
         FROM timetable
         WHERE teacher_id = $1
         ORDER BY
           CASE day_of_week
             WHEN 'Monday' THEN 1
             WHEN 'Tuesday' THEN 2
             WHEN 'Wednesday' THEN 3
             WHEN 'Thursday' THEN 4
             WHEN 'Friday' THEN 5
             WHEN 'Saturday' THEN 6
           END,
           period_number ASC`,
        [req.user.id]
      ),
      pool.query(
        `SELECT p.id, p.date, p.period_number, p.class_grade, abs_u.name AS absent_teacher_name
         FROM proxy_logs p
         JOIN users abs_u ON abs_u.id = p.absent_teacher_id
         WHERE p.substitute_teacher_id = $1 AND p.date >= CURRENT_DATE
         ORDER BY p.date ASC, p.period_number ASC`,
        [req.user.id]
      ),
    ]);

    return res.json({ timetable: ttRes.rows, proxyAlerts: proxyRes.rows });
  } catch (err) {
    console.error('My schedule error:', err);
    return res.status(500).json({ error: 'Failed to load your timetable and proxy alerts.' });
  }
});

router.get('/proxy/available', requireProxyAccess, async (req, res) => {
  try {
    const { day, period, date, absent_teacher_id } = req.query;
    if (!day || !period) {
      return res.status(400).json({ error: 'Query parameters "day" and "period" are required.' });
    }

    const periodNum = Number(period);
    const params = [day, periodNum];
    let proxyExclusion = '';

    if (date) {
      params.push(date);
      proxyExclusion = `AND u.id NOT IN (
        SELECT substitute_teacher_id FROM proxy_logs WHERE date = $3 AND period_number = $2
      )`;
    }

    const availableRes = await pool.query(
      `SELECT u.id, u.name, u.subject, u.role
       FROM users u
       WHERE u.active = true
         AND u.role IN ('TEACHER', 'VICE_PRINCIPAL')
         AND u.id NOT IN (
           SELECT teacher_id FROM timetable
           WHERE day_of_week = $1 AND period_number = $2 AND teacher_id IS NOT NULL
         )
         ${proxyExclusion}
       ORDER BY u.name ASC`,
      params
    );

    let absentSchedule = [];
    if (absent_teacher_id) {
      const schedRes = await pool.query(
        `SELECT id, day_of_week, period_number, class_grade, subject
         FROM timetable
         WHERE day_of_week = $1 AND teacher_id = $2
         ORDER BY period_number ASC`,
        [day, Number(absent_teacher_id)]
      );
      absentSchedule = schedRes.rows;
    }

    return res.json({
      day,
      period: periodNum,
      availableTeachers: availableRes.rows,
      absentSchedule,
    });
  } catch (err) {
    console.error('Proxy available error:', err);
    return res.status(500).json({ error: 'Failed to find available teachers for proxy.' });
  }
});

router.get('/proxy/logs', async (req, res) => {
  try {
    const { date } = req.query;
    const includePhone = hasFullModulePrivilege(req.user, 'manage_proxy');
    const params = [];
    let sql = `SELECT p.*,
                      abs_u.name AS absent_teacher_name,
                      sub_u.name AS substitute_teacher_name,
                      sub_u.subject AS substitute_subject${includePhone ? ',\n                      sub_u.phone AS substitute_phone' : ''}
               FROM proxy_logs p
               JOIN users abs_u ON abs_u.id = p.absent_teacher_id
               JOIN users sub_u ON sub_u.id = p.substitute_teacher_id`;
    if (date) {
      params.push(date);
      sql += ' WHERE p.date = $1';
    }
    sql += ' ORDER BY p.date DESC, p.period_number ASC';

    const { rows } = await pool.query(sql, params);
    return res.json({ logs: rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load proxy logs.' });
  }
});

router.post('/proxy/assign', requireProxyAccess, async (req, res) => {
  try {
    const { date, period_number, class_grade, absent_teacher_id, substitute_teacher_id, lang } = req.body || {};
    if (!date || !period_number || !class_grade || !absent_teacher_id || !substitute_teacher_id) {
      return res.status(400).json({ error: 'All proxy assignment fields are required.' });
    }
    if (Number(absent_teacher_id) === Number(substitute_teacher_id)) {
      return res.status(400).json({ error: 'Substitute teacher cannot be the same as the absent teacher.' });
    }

    const { rows } = await pool.query(
      `INSERT INTO proxy_logs (date, period_number, class_grade, absent_teacher_id, substitute_teacher_id)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (date, period_number, class_grade)
       DO UPDATE SET absent_teacher_id = EXCLUDED.absent_teacher_id,
                     substitute_teacher_id = EXCLUDED.substitute_teacher_id
       RETURNING *`,
      [date, Number(period_number), class_grade, Number(absent_teacher_id), Number(substitute_teacher_id)]
    );

    // Prepare mobile notification (optional Fast2SMS gateway + WhatsApp/SMS links)
    const teacherLookup = await pool.query(
      'SELECT id, name, phone FROM users WHERE id = ANY($1::int[])',
      [[Number(absent_teacher_id), Number(substitute_teacher_id)]]
    );
    const absentTeacher = teacherLookup.rows.find((u) => u.id === Number(absent_teacher_id)) || { name: 'Colleague' };
    const subTeacher = teacherLookup.rows.find((u) => u.id === Number(substitute_teacher_id)) || { name: 'Teacher', phone: '' };

    const alertMessage =
      lang === 'hi'
        ? `पीएम श्री शा.क.उ.मा.वि. डबरा — प्रॉक्सी सूचना: आदरणीय ${subTeacher.name}, कृपया दिनांक ${date} को कालखंड ${period_number} में कक्षा ${class_grade} का अध्यापन करें, क्योंकि ${absentTeacher.name} आज अनुपलब्ध हैं।`
        : `PM SHRI GGHS Dabra — Proxy Alert: Dear ${subTeacher.name}, please teach Class ${class_grade} in Period ${period_number} on ${date} because ${absentTeacher.name} is unavailable today.`;
    const digits = (subTeacher.phone || '').replace(/\D/g, '');
    const waDigits = digits.length === 10 ? `91${digits}` : digits;

    let smsStatus = digits ? 'READY_FOR_WHATSAPP_OR_SMS' : 'NO_PHONE_ON_FILE';
    if (process.env.FAST2SMS_API_KEY && digits.length >= 10) {
      try {
        const smsRes = await fetch('https://www.fast2sms.com/dev/bulkV2', {
          method: 'POST',
          headers: {
            authorization: process.env.FAST2SMS_API_KEY,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            route: 'q',
            message: alertMessage,
            numbers: digits.slice(-10),
          }),
        });
        smsStatus = smsRes.ok ? 'SENT_VIA_SMS_GATEWAY' : 'GATEWAY_ERROR_USE_WHATSAPP';
      } catch {
        smsStatus = 'GATEWAY_ERROR_USE_WHATSAPP';
      }
    }

    return res.status(201).json({
      proxy: rows[0],
      notification: {
        phone: subTeacher.phone || '',
        message: alertMessage,
        smsStatus,
        whatsappUrl: waDigits
          ? `https://wa.me/${waDigits}?text=${encodeURIComponent(alertMessage)}`
          : `https://wa.me/?text=${encodeURIComponent(alertMessage)}`,
        smsUrl: digits
          ? `sms:${digits}?body=${encodeURIComponent(alertMessage)}`
          : `sms:?body=${encodeURIComponent(alertMessage)}`,
      },
    });
  } catch (err) {
    console.error('Proxy assign error:', err);
    return res.status(500).json({ error: 'Failed to assign proxy.' });
  }
});

router.delete('/proxy/:id', requireProxyAccess, async (req, res) => {
  try {
    const proxyId = parsePositiveId(req.params.id);
    if (!proxyId) return res.status(400).json({ error: 'Invalid proxy log ID.' });
    const { rowCount } = await pool.query('DELETE FROM proxy_logs WHERE id = $1', [proxyId]);
    if (rowCount === 0) return res.status(404).json({ error: 'Proxy log not found.' });
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete proxy log.' });
  }
});

// 8b. Timetable Management for Teachers (Admin, Principal, Vice Principal)
const VALID_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

async function validateTimetablePayload({ day_of_week, period_number, class_grade, subject, teacher_id }) {
  const periodNum = Number(period_number);
  const teacherIdNum = Number(teacher_id);
  const cleanClass = (class_grade || '').trim();
  const cleanSubject = (subject || '').trim();

  if (!VALID_DAYS.includes(day_of_week)) {
    return { error: 'Valid day_of_week (Monday–Saturday) is required.', status: 400 };
  }
  if (!Number.isInteger(periodNum) || periodNum < 1 || periodNum > 8) {
    return { error: 'period_number must be an integer between 1 and 8.', status: 400 };
  }
  if (!cleanClass || !cleanSubject || !Number.isInteger(teacherIdNum) || teacherIdNum <= 0) {
    return { error: 'class_grade, subject, and teacher_id are required.', status: 400 };
  }

  const { rows: teacherRows } = await pool.query(
    `SELECT id, role, active FROM users WHERE id = $1`,
    [teacherIdNum]
  );
  if (teacherRows.length === 0 || !teacherRows[0].active) {
    return { error: 'Selected teacher was not found or is inactive.', status: 404 };
  }
  if (!['TEACHER', 'VICE_PRINCIPAL'].includes(teacherRows[0].role)) {
    return { error: 'Timetable slots can only be assigned to Teachers or Vice Principal.', status: 400 };
  }

  return {
    data: {
      day_of_week,
      period_number: periodNum,
      class_grade: cleanClass,
      subject: cleanSubject,
      teacher_id: teacherIdNum,
    },
  };
}

function sendTimetableError(res, err, fallbackMsg) {
  if (err && err.code === '23505') {
    const detail = `${err.constraint || ''} ${err.detail || ''}`.toLowerCase();
    if (detail.includes('teacher_id')) {
      return res.status(409).json({
        error: 'This teacher is already assigned to another class in the selected day and period.',
      });
    }
    return res.status(409).json({
      error: 'This class already has a teacher assigned in the selected day and period.',
    });
  }
  console.error(fallbackMsg, err);
  return res.status(500).json({ error: fallbackMsg });
}

router.get('/timetable', requireTimetableAccess, async (req, res) => {
  try {
    const { teacher_id, day_of_week, class_grade } = req.query;
    const conditions = [];
    const params = [];

    if (teacher_id && teacher_id !== 'ALL') {
      params.push(Number(teacher_id));
      conditions.push(`t.teacher_id = $${params.length}`);
    }
    if (day_of_week && day_of_week !== 'ALL') {
      params.push(day_of_week);
      conditions.push(`t.day_of_week = $${params.length}`);
    }
    if (class_grade && class_grade !== 'ALL') {
      params.push(class_grade);
      conditions.push(`t.class_grade = $${params.length}`);
    }

    let sql = `SELECT t.id, t.day_of_week, t.period_number, t.class_grade, t.subject, t.teacher_id,
                      u.name AS teacher_name, u.role AS teacher_role, u.subject AS teacher_subject
               FROM timetable t
               JOIN users u ON u.id = t.teacher_id`;
    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    sql += ` ORDER BY
      CASE t.day_of_week
        WHEN 'Monday' THEN 1
        WHEN 'Tuesday' THEN 2
        WHEN 'Wednesday' THEN 3
        WHEN 'Thursday' THEN 4
        WHEN 'Friday' THEN 5
        WHEN 'Saturday' THEN 6
      END,
      t.period_number ASC,
      t.class_grade ASC`;

    const { rows } = await pool.query(sql, params);
    return res.json({ timetable: rows });
  } catch (err) {
    console.error('Admin timetable list error:', err);
    return res.status(500).json({ error: 'Failed to load timetable.' });
  }
});

router.post('/timetable', requireTimetableAccess, async (req, res) => {
  try {
    const check = await validateTimetablePayload(req.body || {});
    if (check.error) return res.status(check.status).json({ error: check.error });
    const { day_of_week, period_number, class_grade, subject, teacher_id } = check.data;

    const { rows } = await pool.query(
      `INSERT INTO timetable (day_of_week, period_number, class_grade, subject, teacher_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [day_of_week, period_number, class_grade, subject, teacher_id]
    );
    return res.status(201).json({ slot: rows[0] });
  } catch (err) {
    return sendTimetableError(res, err, 'Failed to create timetable slot.');
  }
});

router.patch('/timetable/:id', requireTimetableAccess, async (req, res) => {
  try {
    const slotId = parsePositiveId(req.params.id);
    if (!slotId) return res.status(400).json({ error: 'Invalid timetable slot ID.' });
    const check = await validateTimetablePayload(req.body || {});
    if (check.error) return res.status(check.status).json({ error: check.error });
    const { day_of_week, period_number, class_grade, subject, teacher_id } = check.data;

    const { rows } = await pool.query(
      `UPDATE timetable
       SET day_of_week = $1, period_number = $2, class_grade = $3, subject = $4, teacher_id = $5
       WHERE id = $6
       RETURNING *`,
      [day_of_week, period_number, class_grade, subject, teacher_id, slotId]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Timetable slot not found.' });
    return res.json({ slot: rows[0] });
  } catch (err) {
    return sendTimetableError(res, err, 'Failed to update timetable slot.');
  }
});

router.delete('/timetable/:id', requireTimetableAccess, async (req, res) => {
  try {
    const slotId = parsePositiveId(req.params.id);
    if (!slotId) return res.status(400).json({ error: 'Invalid timetable slot ID.' });
    const { rowCount } = await pool.query('DELETE FROM timetable WHERE id = $1', [slotId]);
    if (rowCount === 0) return res.status(404).json({ error: 'Timetable slot not found.' });
    return res.json({ deleted: true });
  } catch (err) {
    console.error('Admin timetable delete error:', err);
    return res.status(500).json({ error: 'Failed to delete timetable slot.' });
  }
});

// 9. SQAF & PM SHRI Inspection Vault
router.get('/sqaf', requireSqafUpload, async (req, res) => {
  try {
    const { pillar, academic_year } = req.query;
    const conditions = [];
    const params = [];

    if (pillar && pillar !== 'ALL') {
      params.push(pillar.toUpperCase());
      conditions.push(`s.pillar = $${params.length}`);
    }
    if (academic_year && academic_year !== 'ALL') {
      params.push(academic_year);
      conditions.push(`s.academic_year = $${params.length}`);
    }

    let sql = `SELECT s.*, u.name AS uploaded_by_name
               FROM sqaf_vault s
               LEFT JOIN users u ON u.id = s.uploaded_by`;
    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    sql += ' ORDER BY s.pillar ASC, s.created_at DESC';

    const { rows } = await pool.query(sql, params);
    return res.json({ documents: rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load SQAF vault.' });
  }
});

router.post('/sqaf', requireSqafUpload, handleSingleFile('file'), async (req, res) => {
  try {
    const { pillar, doc_title_en, doc_title_hi, academic_year, file_url } = req.body || {};
    const finalUrl = req.uploadedFileUrl || file_url;
    if (!pillar || !doc_title_en || !academic_year || !finalUrl) {
      unlinkUploadedFile(req.uploadedFileUrl);
      return res.status(400).json({ error: 'Pillar, document title, academic year, and file are required.' });
    }
    const { rows } = await pool.query(
      `INSERT INTO sqaf_vault (pillar, doc_title_en, doc_title_hi, file_url, academic_year, uploaded_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [pillar.toUpperCase(), doc_title_en.trim(), (doc_title_hi || doc_title_en).trim(), finalUrl, academic_year, req.user.id]
    );
    return res.status(201).json({ document: rows[0] });
  } catch (err) {
    unlinkUploadedFile(req.uploadedFileUrl);
    console.error('SQAF upload error:', err);
    return res.status(500).json({ error: 'Failed to upload SQAF document.' });
  }
});

router.delete('/sqaf/:id', requireSqafDelete, async (req, res) => {
  try {
    const docId = parsePositiveId(req.params.id);
    if (!docId) return res.status(400).json({ error: 'Invalid document ID.' });
    const { rows } = await pool.query('DELETE FROM sqaf_vault WHERE id = $1 RETURNING file_url', [docId]);
    if (rows.length === 0) return res.status(404).json({ error: 'Document not found.' });
    unlinkUploadedFile(rows[0].file_url);
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete SQAF document.' });
  }
});

// 10. ICT & Computer Lab Asset Tracker (Admin / Principal / VP / ICT Teacher)
router.get('/ict-assets', requireIctAccess, async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM ict_assets ORDER BY location ASC, asset_code ASC');
    return res.json({ assets: rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load ICT assets.' });
  }
});

router.post('/ict-assets', requireIctManage, async (req, res) => {
  try {
    const { asset_code, item_name, location, status, remarks } = req.body || {};
    if (!asset_code || !item_name || !location) {
      return res.status(400).json({ error: 'Asset code, item name, and location are required.' });
    }
    const { rows } = await pool.query(
      `INSERT INTO ict_assets (asset_code, item_name, location, status, remarks)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [asset_code.trim(), item_name.trim(), location, (status || 'WORKING').toUpperCase(), remarks || '']
    );
    return res.status(201).json({ asset: rows[0] });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create ICT asset.' });
  }
});

router.patch('/ict-assets/:id', requireIctAccess, async (req, res) => {
  try {
    const assetId = parsePositiveId(req.params.id);
    if (!assetId) return res.status(400).json({ error: 'Invalid ICT asset ID.' });
    const { status, remarks } = req.body || {};
    const { rows } = await pool.query(
      `UPDATE ict_assets
       SET status = COALESCE($1, status),
           remarks = COALESCE($2, remarks),
           updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [status ? status.toUpperCase() : null, remarks, assetId]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'ICT asset not found.' });
    return res.json({ asset: rows[0] });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update ICT asset.' });
  }
});

router.delete('/ict-assets/:id', requireIctManage, async (req, res) => {
  try {
    const assetId = parsePositiveId(req.params.id);
    if (!assetId) return res.status(400).json({ error: 'Invalid ICT asset ID.' });
    const { rowCount } = await pool.query('DELETE FROM ict_assets WHERE id = $1', [assetId]);
    if (rowCount === 0) return res.status(404).json({ error: 'ICT asset not found.' });
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete ICT asset.' });
  }
});

// 11. Anonymous Grievance Inbox (Super Admin / Principal / VP / Authorized Normal Admin)
router.get('/grievances', requireGrievancesAccess, async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM grievances ORDER BY is_resolved ASC, created_at DESC');
    return res.json({ grievances: rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load grievances.' });
  }
});

router.patch('/grievances/:id', requireGrievancesAccess, async (req, res) => {
  try {
    const grievanceId = parsePositiveId(req.params.id);
    if (!grievanceId) return res.status(400).json({ error: 'Invalid grievance ID.' });
    const { is_resolved, admin_note } = req.body || {};
    const { rows } = await pool.query(
      `UPDATE grievances
       SET is_resolved = COALESCE($1, is_resolved),
           admin_note = COALESCE($2, admin_note)
       WHERE id = $3
       RETURNING *`,
      [is_resolved, admin_note, grievanceId]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Grievance not found.' });
    return res.json({ grievance: rows[0] });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update grievance.' });
  }
});

module.exports = router;
