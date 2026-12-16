const fs = require('fs');
const path = require('path');
const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../db/pool');
const {
  verifyToken,
  requireAdmin,
  requirePrincipalOrVP,
  requireStaff,
  requireEpatrikaEditor,
  requireIctAccess,
  requireStaffEditor,
} = require('../middleware/auth');
const { handleSingleFile } = require('../middleware/upload');

const router = express.Router();

// All admin routes require valid JWT and staff/admin role
router.use(verifyToken, requireStaff);

// 0. System Admin: Full User Management (ADMIN only)
router.get('/users', requireAdmin, async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, email, phone, role, subject, qualification, is_epatrika_editor, is_staff_editor, active, created_at
       FROM users
       ORDER BY id ASC`
    );
    return res.json({ users: rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load users.' });
  }
});

router.post('/users', requireAdmin, async (req, res) => {
  try {
    const { name, email, phone, password, role, subject, qualification, is_epatrika_editor, is_staff_editor } = req.body || {};
    const allowedRoles = ['ADMIN', 'PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'COMPUTER_OPERATOR'];

    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'Name, email, password, and role are required.' });
    }
    if (!allowedRoles.includes(role.toUpperCase())) {
      return res.status(400).json({ error: 'Invalid role.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, phone, password_hash, role, subject, qualification, is_epatrika_editor, is_staff_editor, active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, true)
       RETURNING id, name, email, phone, role, subject, qualification, is_epatrika_editor, is_staff_editor, active, created_at`,
      [
        name.trim(),
        email.trim().toLowerCase(),
        (phone || '').trim(),
        passwordHash,
        role.toUpperCase(),
        subject || '',
        (qualification || '').trim(),
        Boolean(is_epatrika_editor),
        Boolean(is_staff_editor),
      ]
    );
    return res.status(201).json({ user: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'A user with this email already exists.' });
    }
    console.error('Create user error:', err);
    return res.status(500).json({ error: 'Failed to create user.' });
  }
});

router.patch('/users/:id', requireAdmin, async (req, res) => {
  try {
    const { name, email, phone, role, subject, qualification, is_epatrika_editor, is_staff_editor, active, password } = req.body || {};
    const allowedRoles = ['ADMIN', 'PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'COMPUTER_OPERATOR'];

    if (role && !allowedRoles.includes(role.toUpperCase())) {
      return res.status(400).json({ error: 'Invalid role.' });
    }

    const cleanEmail = email && email.trim() ? email.trim().toLowerCase() : null;
    const passwordHash = password && password.trim() ? await bcrypt.hash(password.trim(), 10) : null;
    const { rows } = await pool.query(
      `UPDATE users
       SET name = COALESCE($1, name),
           email = COALESCE($2, email),
           phone = COALESCE($3, phone),
           role = COALESCE($4, role),
           subject = COALESCE($5, subject),
           qualification = COALESCE($6, qualification),
           is_epatrika_editor = COALESCE($7, is_epatrika_editor),
           is_staff_editor = COALESCE($8, is_staff_editor),
           active = COALESCE($9, active),
           password_hash = COALESCE($10, password_hash)
       WHERE id = $11
       RETURNING id, name, email, phone, role, subject, qualification, is_epatrika_editor, is_staff_editor, active, created_at`,
      [
        name ? name.trim() : null,
        cleanEmail,
        phone !== undefined ? phone.trim() : null,
        role ? role.toUpperCase() : null,
        subject,
        qualification !== undefined ? qualification.trim() : null,
        is_epatrika_editor,
        is_staff_editor,
        active,
        passwordHash,
        req.params.id,
      ]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'User not found.' });
    return res.json({ user: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'A user with this email already exists.' });
    }
    console.error('Update user error:', err);
    return res.status(500).json({ error: 'Failed to update user.' });
  }
});

router.delete('/users/:id', requireAdmin, async (req, res) => {
  try {
    if (Number(req.params.id) === Number(req.user.id)) {
      return res.status(400).json({ error: 'You cannot delete your own active admin account.' });
    }
    const { rowCount } = await pool.query('DELETE FROM users WHERE id = $1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: 'User not found.' });
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete user.' });
  }
});

// 0b. Delegated Faculty & Staff Directory Management (Admin or delegated faculty)
const STAFF_DIRECTORY_ROLES = ['PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'COMPUTER_OPERATOR'];

router.get('/staff-directory', requireStaffEditor, async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, email, phone, role, subject, qualification, active
       FROM users
       WHERE role <> 'ADMIN'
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
       WHERE id = $7 AND role <> 'ADMIN'
       RETURNING id, name, email, phone, role, subject, qualification, active`,
      [
        name ? name.trim() : null,
        phone !== undefined ? phone.trim() : null,
        normalizedRole,
        subject !== undefined ? subject.trim() : null,
        qualification !== undefined ? qualification.trim() : null,
        active,
        req.params.id,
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
    if (Number(req.params.id) === Number(req.user.id)) {
      return res.status(400).json({ error: 'You cannot delete your own account.' });
    }
    const { rowCount } = await pool.query("DELETE FROM users WHERE id = $1 AND role <> 'ADMIN'", [req.params.id]);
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
    const isPrincipalOrVP = ['ADMIN', 'PRINCIPAL', 'VICE_PRINCIPAL'].includes(req.user.role);

    const [pendingEpatrika, faultyIct, todayProxies, sqafCount, grievanceRes] = await Promise.all([
      pool.query("SELECT COUNT(*)::int AS cnt FROM epatrika_entries WHERE status = 'PENDING'"),
      pool.query("SELECT COUNT(*)::int AS cnt FROM ict_assets WHERE status = 'NEEDS_REPAIR'"),
      pool.query('SELECT COUNT(*)::int AS cnt FROM proxy_logs WHERE date = $1', [today]),
      pool.query('SELECT COUNT(DISTINCT pillar)::int AS pillars, COUNT(*)::int AS total_docs FROM sqaf_vault'),
      isPrincipalOrVP
        ? pool.query('SELECT COUNT(*)::int AS cnt FROM grievances WHERE is_resolved = false')
        : Promise.resolve({ rows: [{ cnt: null }] }),
    ]);

    return res.json({
      pendingEpatrikaCount: pendingEpatrika.rows[0].cnt,
      faultyIctCount: faultyIct.rows[0].cnt,
      todayProxyCount: todayProxies.rows[0].cnt,
      sqafPillarsCovered: sqafCount.rows[0].pillars,
      sqafTotalDocs: sqafCount.rows[0].total_docs,
      unresolvedGrievancesCount: grievanceRes.rows[0].cnt,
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
router.get('/notices', async (_req, res) => {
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

router.post('/notices', handleSingleFile('file'), async (req, res) => {
  try {
    const { category, title_en, title_hi, body_en, body_hi, is_urgent } = req.body || {};
    if (!category || !title_en || !body_en) {
      return res.status(400).json({ error: 'Category, English title, and English body are required.' });
    }
    const isTeacher = req.user.role === 'TEACHER';
    const urgentFlag = isTeacher ? false : (is_urgent === true || is_urgent === 'true');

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
    console.error('Create notice error:', err);
    return res.status(500).json({ error: 'Failed to create notice.' });
  }
});

router.put('/notices/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { category, title_en, title_hi, body_en, body_hi, is_urgent } = req.body || {};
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
      [category, title_en, title_hi, body_en, body_hi, is_urgent, id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Notice not found.' });
    return res.json({ notice: rows[0] });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update notice.' });
  }
});

router.delete('/notices/:id', async (req, res) => {
  try {
    if (req.user.role === 'TEACHER') {
      const check = await pool.query('SELECT created_by FROM notices WHERE id = $1', [req.params.id]);
      if (check.rowCount === 0) return res.status(404).json({ error: 'Notice not found.' });
      if (Number(check.rows[0].created_by) !== Number(req.user.id)) {
        return res.status(403).json({ error: 'Teachers can only delete notices they created.' });
      }
    }
    const { rowCount } = await pool.query('DELETE FROM notices WHERE id = $1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Notice not found.' });
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete notice.' });
  }
});

// 3. Toppers CRUD (Principal / VP / Admin)
router.get('/toppers', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM toppers ORDER BY academic_year DESC, percentage DESC');
    return res.json({ toppers: rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch toppers.' });
  }
});

router.post('/toppers', requirePrincipalOrVP, handleSingleFile('file'), async (req, res) => {
  try {
    const { student_name, class_grade, stream, percentage, academic_year } = req.body || {};
    if (!student_name || !class_grade || !percentage || !academic_year) {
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
    console.error('Create topper error:', err);
    return res.status(500).json({ error: 'Failed to add topper.' });
  }
});

router.delete('/toppers/:id', requirePrincipalOrVP, async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM toppers WHERE id = $1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Topper not found.' });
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

router.put('/stats/:id', requirePrincipalOrVP, async (req, res) => {
  try {
    const { value, unit, label_en, label_hi } = req.body || {};
    const { rows } = await pool.query(
      `UPDATE school_stats
       SET value = COALESCE($1, value),
           unit = COALESCE($2, unit),
           label_en = COALESCE($3, label_en),
           label_hi = COALESCE($4, label_hi)
       WHERE id = $5
       RETURNING *`,
      [value, unit, label_en, label_hi, req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Stat record not found.' });
    return res.json({ stat: rows[0] });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update stat.' });
  }
});

// 5. Study Materials CRUD
router.get('/study-materials', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM study_materials ORDER BY created_at DESC');
    return res.json({ materials: rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch study materials.' });
  }
});

router.post('/study-materials', handleSingleFile('file'), async (req, res) => {
  try {
    const { class_grade, subject, material_type, title_en, title_hi, file_url } = req.body || {};
    const finalUrl = req.uploadedFileUrl || file_url;
    if (!class_grade || !subject || !material_type || !title_en || !finalUrl) {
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
    console.error('Create study material error:', err);
    return res.status(500).json({ error: 'Failed to add study material.' });
  }
});

router.delete('/study-materials/:id', async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM study_materials WHERE id = $1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Study material not found.' });
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete study material.' });
  }
});

// 6. Gallery CRUD
router.get('/gallery', async (_req, res) => {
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

router.post('/gallery', handleSingleFile('file'), async (req, res) => {
  try {
    const { event_title_en, event_title_hi, category, image_url } = req.body || {};
    const finalUrl = req.uploadedFileUrl || image_url;
    if (!event_title_en || !category || !finalUrl) {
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
    console.error('Create gallery error:', err);
    return res.status(500).json({ error: 'Failed to add gallery photo.' });
  }
});

router.delete('/gallery/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('DELETE FROM gallery WHERE id = $1 RETURNING image_url', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Gallery item not found.' });

    const imgUrl = rows[0].image_url || '';
    if (imgUrl.startsWith('/uploads/images/')) {
      const filePath = path.join(__dirname, '..', imgUrl.replace(/^\//, ''));
      fs.promises.unlink(filePath).catch(() => {});
    }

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
    const { status } = req.body || {};
    if (!['APPROVED', 'REJECTED', 'PENDING'].includes((status || '').toUpperCase())) {
      return res.status(400).json({ error: 'Status must be APPROVED, REJECTED, or PENDING.' });
    }
    const { rows } = await pool.query(
      `UPDATE epatrika_entries
       SET status = $1, reviewed_by = $2
       WHERE id = $3
       RETURNING *`,
      [status.toUpperCase(), req.user.id, req.params.id]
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

router.get('/proxy/available', requirePrincipalOrVP, async (req, res) => {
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
    const params = [];
    let sql = `SELECT p.*,
                      abs_u.name AS absent_teacher_name,
                      sub_u.name AS substitute_teacher_name,
                      sub_u.subject AS substitute_subject,
                      sub_u.phone AS substitute_phone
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

router.post('/proxy/assign', requirePrincipalOrVP, async (req, res) => {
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

router.delete('/proxy/:id', requirePrincipalOrVP, async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM proxy_logs WHERE id = $1', [req.params.id]);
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

router.get('/timetable', requirePrincipalOrVP, async (req, res) => {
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

router.post('/timetable', requirePrincipalOrVP, async (req, res) => {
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

router.patch('/timetable/:id', requirePrincipalOrVP, async (req, res) => {
  try {
    const check = await validateTimetablePayload(req.body || {});
    if (check.error) return res.status(check.status).json({ error: check.error });
    const { day_of_week, period_number, class_grade, subject, teacher_id } = check.data;

    const { rows } = await pool.query(
      `UPDATE timetable
       SET day_of_week = $1, period_number = $2, class_grade = $3, subject = $4, teacher_id = $5
       WHERE id = $6
       RETURNING *`,
      [day_of_week, period_number, class_grade, subject, teacher_id, req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Timetable slot not found.' });
    return res.json({ slot: rows[0] });
  } catch (err) {
    return sendTimetableError(res, err, 'Failed to update timetable slot.');
  }
});

router.delete('/timetable/:id', requirePrincipalOrVP, async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM timetable WHERE id = $1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Timetable slot not found.' });
    return res.json({ deleted: true });
  } catch (err) {
    console.error('Admin timetable delete error:', err);
    return res.status(500).json({ error: 'Failed to delete timetable slot.' });
  }
});

// 9. SQAF & PM SHRI Inspection Vault
router.get('/sqaf', async (req, res) => {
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

router.post('/sqaf', handleSingleFile('file'), async (req, res) => {
  try {
    const { pillar, doc_title_en, doc_title_hi, academic_year, file_url } = req.body || {};
    const finalUrl = req.uploadedFileUrl || file_url;
    if (!pillar || !doc_title_en || !academic_year || !finalUrl) {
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
    console.error('SQAF upload error:', err);
    return res.status(500).json({ error: 'Failed to upload SQAF document.' });
  }
});

router.delete('/sqaf/:id', requirePrincipalOrVP, async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM sqaf_vault WHERE id = $1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Document not found.' });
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

router.post('/ict-assets', requirePrincipalOrVP, async (req, res) => {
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
    const { status, remarks } = req.body || {};
    const { rows } = await pool.query(
      `UPDATE ict_assets
       SET status = COALESCE($1, status),
           remarks = COALESCE($2, remarks),
           updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [status ? status.toUpperCase() : null, remarks, req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'ICT asset not found.' });
    return res.json({ asset: rows[0] });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update ICT asset.' });
  }
});

router.delete('/ict-assets/:id', requirePrincipalOrVP, async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM ict_assets WHERE id = $1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: 'ICT asset not found.' });
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete ICT asset.' });
  }
});

// 11. Anonymous Grievance Inbox (Principal / VP ONLY)
router.get('/grievances', requirePrincipalOrVP, async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM grievances ORDER BY is_resolved ASC, created_at DESC');
    return res.json({ grievances: rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load grievances.' });
  }
});

router.patch('/grievances/:id', requirePrincipalOrVP, async (req, res) => {
  try {
    const { is_resolved, admin_note } = req.body || {};
    const { rows } = await pool.query(
      `UPDATE grievances
       SET is_resolved = COALESCE($1, is_resolved),
           admin_note = COALESCE($2, admin_note)
       WHERE id = $3
       RETURNING *`,
      [is_resolved, admin_note, req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Grievance not found.' });
    return res.json({ grievance: rows[0] });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update grievance.' });
  }
});

module.exports = router;
