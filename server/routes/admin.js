const express = require('express');
const pool = require('../db/pool');
const {
  verifyToken,
  requirePrincipalOrVP,
  requireStaff,
  requireEpatrikaEditor,
} = require('../middleware/auth');
const { handleSingleFile } = require('../middleware/upload');

const router = express.Router();

// All admin routes require valid JWT and staff role
router.use(verifyToken, requireStaff);

// 1. Overview counts
router.get('/overview', async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const isPrincipalOrVP = ['PRINCIPAL', 'VICE_PRINCIPAL'].includes(req.user.role);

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
    const urgentFlag = is_urgent === true || is_urgent === 'true';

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
    const { rowCount } = await pool.query('DELETE FROM notices WHERE id = $1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Notice not found.' });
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

router.post('/toppers', handleSingleFile('file'), async (req, res) => {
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

router.delete('/toppers/:id', async (req, res) => {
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
    const { rows } = await pool.query('SELECT * FROM gallery ORDER BY created_at DESC');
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
    const { rowCount } = await pool.query('DELETE FROM gallery WHERE id = $1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Gallery item not found.' });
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

// 8. Smart Proxy Generator
router.get('/proxy/available', async (req, res) => {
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
                      sub_u.subject AS substitute_subject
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

router.post('/proxy/assign', async (req, res) => {
  try {
    const { date, period_number, class_grade, absent_teacher_id, substitute_teacher_id } = req.body || {};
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
    return res.status(201).json({ proxy: rows[0] });
  } catch (err) {
    console.error('Proxy assign error:', err);
    return res.status(500).json({ error: 'Failed to assign proxy.' });
  }
});

router.delete('/proxy/:id', async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM proxy_logs WHERE id = $1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Proxy log not found.' });
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete proxy log.' });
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

// 10. ICT & Computer Lab Asset Tracker
router.get('/ict-assets', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM ict_assets ORDER BY location ASC, asset_code ASC');
    return res.json({ assets: rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load ICT assets.' });
  }
});

router.post('/ict-assets', async (req, res) => {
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

router.patch('/ict-assets/:id', async (req, res) => {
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
