const express = require('express');
const rateLimit = require('express-rate-limit');
const pool = require('../db/pool');
const { handleSingleFile, unlinkUploadedFile } = require('../middleware/upload');
const { DEFAULT_MAGAZINE_CONTENT } = require('../config/defaultMagazine');

const router = express.Router();

const epatrikaLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many E-Patrika submissions from this IP. Please try again later.' },
});

const grievanceLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions from this IP. Please try again later.' },
});

// Aggregated homepage payload
router.get('/home', async (_req, res) => {
  try {
    const [statsRes, urgentRes, noticesRes, toppersRes, epatrikaRes, galleryRes] = await Promise.all([
      pool.query('SELECT id, key, label_en, label_hi, value, unit FROM school_stats ORDER BY id ASC'),
      pool.query(
        `SELECT id, category, title_en, title_hi, created_at
         FROM notices
         WHERE is_urgent = true
         ORDER BY created_at DESC
         LIMIT 5`
      ),
      pool.query(
        `SELECT id, category, title_en, title_hi, body_en, body_hi, is_urgent, attachment_url, created_at
         FROM notices
         ORDER BY created_at DESC
         LIMIT 6`
      ),
      pool.query(
        `SELECT id, student_name, class_grade, stream, percentage, academic_year, photo_url
         FROM toppers
         ORDER BY percentage DESC, id ASC`
      ),
      pool.query(
        `SELECT id, student_name, class_grade, entry_type, title_en, title_hi, content, media_url, created_at
         FROM epatrika_entries
         WHERE status = 'APPROVED'
         ORDER BY created_at DESC
         LIMIT 6`
      ),
      pool.query(
        `SELECT id, event_title_en, event_title_hi, category, image_url, created_at
         FROM gallery
         WHERE image_url NOT LIKE '/assets/gallery-%'
         ORDER BY created_at DESC, id DESC`
      ),
    ]);

    return res.json({
      stats: statsRes.rows,
      urgentTicker: urgentRes.rows,
      notices: noticesRes.rows,
      toppers: toppersRes.rows,
      epatrikaHighlights: epatrikaRes.rows,
      gallery: galleryRes.rows,
    });
  } catch (err) {
    console.error('Public home error:', err);
    return res.status(500).json({ error: 'Failed to load homepage data.' });
  }
});

// Notices with optional category filter
router.get('/notices', async (req, res) => {
  try {
    const { category } = req.query;
    const params = [];
    let sql = `SELECT id, category, title_en, title_hi, body_en, body_hi, is_urgent, attachment_url, created_at
               FROM notices`;

    if (category && category !== 'ALL') {
      params.push(category.toUpperCase());
      sql += ' WHERE category = $1';
    }
    sql += ' ORDER BY is_urgent DESC, created_at DESC';

    const { rows } = await pool.query(sql, params);
    return res.json({ notices: rows });
  } catch (err) {
    console.error('Public notices error:', err);
    return res.status(500).json({ error: 'Failed to fetch notices.' });
  }
});

// MP Scholarship Finder
router.get('/scholarships', async (req, res) => {
  try {
    const { class_grade, category } = req.query;
    const conditions = [];
    const params = [];

    if (class_grade) {
      params.push(class_grade);
      conditions.push(`$${params.length} = ANY(eligible_classes)`);
    }
    if (category) {
      params.push(category.toUpperCase());
      conditions.push(`$${params.length} = ANY(categories)`);
    }

    let sql = `SELECT id, name_en, name_hi, eligible_classes, categories, criteria_en, criteria_hi, documents_en, documents_hi, portal_link
               FROM scholarships`;
    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    sql += ' ORDER BY id ASC';

    const { rows } = await pool.query(sql, params);
    return res.json({ scholarships: rows });
  } catch (err) {
    console.error('Public scholarships error:', err);
    return res.status(500).json({ error: 'Failed to fetch scholarships.' });
  }
});

// Live Digital Magazine content (Udaan 2026-27)
router.get('/magazine', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT edition_key, content_json, updated_at
       FROM magazine_content
       WHERE edition_key = $1`,
      ['udaan-2026-27']
    );
    if (rows.length === 0) {
      return res.json({ editionKey: 'udaan-2026-27', content: DEFAULT_MAGAZINE_CONTENT, updatedAt: null });
    }
    return res.json({
      editionKey: rows[0].edition_key,
      content: rows[0].content_json,
      updatedAt: rows[0].updated_at,
    });
  } catch (err) {
    console.error('Public magazine GET error:', err);
    return res.json({ editionKey: 'udaan-2026-27', content: DEFAULT_MAGAZINE_CONTENT, updatedAt: null });
  }
});

// Approved E-Patrika entries
router.get('/epatrika', async (req, res) => {
  try {
    const { entry_type } = req.query;
    const params = [];
    let sql = `SELECT id, student_name, class_grade, entry_type, title_en, title_hi, content, media_url, created_at
               FROM epatrika_entries
               WHERE status = 'APPROVED'`;

    if (entry_type && entry_type !== 'ALL') {
      params.push(entry_type.toUpperCase());
      sql += ` AND entry_type = $${params.length}`;
    }
    sql += ' ORDER BY created_at DESC';

    const { rows } = await pool.query(sql, params);
    return res.json({ entries: rows });
  } catch (err) {
    console.error('Public epatrika GET error:', err);
    return res.status(500).json({ error: 'Failed to fetch E-Patrika entries.' });
  }
});

// Student E-Patrika submission (always saved as PENDING)
router.post(
  '/epatrika',
  epatrikaLimiter,
  handleSingleFile('file', { maxFileSize: 5 * 1024 * 1024 }),
  async (req, res) => {
    try {
      const { student_name, class_grade, entry_type, title_en, title_hi, content } = req.body || {};
      const allowedTypes = ['POEM', 'ART', 'ESSAY', 'SCIENCE_MODEL'];

      if (!student_name || !class_grade || !entry_type || !content) {
        unlinkUploadedFile(req.uploadedFileUrl);
        return res.status(400).json({ error: 'Student name, class, entry type, and content are required.' });
      }
      if (!allowedTypes.includes(entry_type.toUpperCase())) {
        unlinkUploadedFile(req.uploadedFileUrl);
        return res.status(400).json({ error: 'Invalid E-Patrika entry type.' });
      }

      const safeTitleEn = (title_en || title_hi || 'Student Creative Entry').trim();
      const safeTitleHi = (title_hi || title_en || 'छात्रा रचनात्मक प्रविष्टि').trim();

      const { rows } = await pool.query(
        `INSERT INTO epatrika_entries (student_name, class_grade, entry_type, title_en, title_hi, content, media_url, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'PENDING')
         RETURNING id, student_name, class_grade, entry_type, title_en, title_hi, status, created_at`,
        [
          student_name.trim(),
          class_grade.trim(),
          entry_type.toUpperCase(),
          safeTitleEn,
          safeTitleHi,
          content.trim(),
          req.uploadedFileUrl || null,
        ]
      );

      return res.status(201).json({
        message: 'Submission received and queued for teacher review.',
        entry: rows[0],
      });
    } catch (err) {
      unlinkUploadedFile(req.uploadedFileUrl);
      console.error('Public epatrika POST error:', err);
      return res.status(500).json({ error: 'Failed to submit E-Patrika entry.' });
    }
  }
);

// MP Board Study Materials & Career Corner
router.get('/study-materials', async (req, res) => {
  try {
    const { class_grade, material_type } = req.query;
    const conditions = [];
    const params = [];

    if (class_grade && class_grade !== 'ALL') {
      params.push(class_grade);
      conditions.push(`class_grade = $${params.length}`);
    }
    if (material_type && material_type !== 'ALL') {
      params.push(material_type.toUpperCase());
      conditions.push(`material_type = $${params.length}`);
    }

    let sql = `SELECT id, class_grade, subject, material_type, title_en, title_hi, file_url, created_at
               FROM study_materials`;
    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    sql += ' ORDER BY class_grade ASC, id DESC';

    const { rows } = await pool.query(sql, params);
    return res.json({ materials: rows });
  } catch (err) {
    console.error('Public study-materials error:', err);
    return res.status(500).json({ error: 'Failed to fetch study materials.' });
  }
});

// Class-wise Timetable Viewer
router.get('/timetable', async (req, res) => {
  try {
    const { class_grade, day_of_week } = req.query;
    const conditions = [];
    const params = [];

    if (class_grade && class_grade !== 'ALL') {
      params.push(class_grade);
      conditions.push(`t.class_grade = $${params.length}`);
    }
    if (day_of_week && day_of_week !== 'ALL') {
      params.push(day_of_week);
      conditions.push(`t.day_of_week = $${params.length}`);
    }

    let sql = `SELECT t.id, t.day_of_week, t.period_number, t.class_grade, t.subject, u.name AS teacher_name
               FROM timetable t
               LEFT JOIN users u ON u.id = t.teacher_id`;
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
    console.error('Public timetable error:', err);
    return res.status(500).json({ error: 'Failed to fetch timetable.' });
  }
});

// Anonymous Suraksha & Sujhav Box (strictly no IP/student login stored)
router.post('/grievances', grievanceLimiter, async (req, res) => {
  try {
    const { category, message } = req.body || {};
    const allowed = ['SAFETY', 'ACADEMIC', 'FACILITY', 'SUGGESTION'];

    if (!category || !message || !message.trim()) {
      return res.status(400).json({ error: 'Category and message are required.' });
    }
    if (!allowed.includes(category.toUpperCase())) {
      return res.status(400).json({ error: 'Invalid grievance category.' });
    }

    const { rows } = await pool.query(
      `INSERT INTO grievances (category, message)
       VALUES ($1, $2)
       RETURNING id, category, created_at`,
      [category.toUpperCase(), message.trim()]
    );

    return res.status(201).json({
      message: 'Submitted anonymously to the Principal desk.',
      grievance: rows[0],
    });
  } catch (err) {
    console.error('Public grievance POST error:', err);
    return res.status(500).json({ error: 'Failed to submit feedback.' });
  }
});

// Mandatory Public Disclosure / SQAF
router.get('/sqaf-public', async (req, res) => {
  try {
    const { pillar, academic_year } = req.query;
    const conditions = [];
    const params = [];

    if (pillar && pillar !== 'ALL') {
      params.push(pillar.toUpperCase());
      conditions.push(`pillar = $${params.length}`);
    }
    if (academic_year && academic_year !== 'ALL') {
      params.push(academic_year);
      conditions.push(`academic_year = $${params.length}`);
    }

    let sql = `SELECT id, pillar, doc_title_en, doc_title_hi, file_url, academic_year, created_at
               FROM sqaf_vault`;
    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    sql += ' ORDER BY pillar ASC, created_at DESC';

    const { rows } = await pool.query(sql, params);
    return res.json({ documents: rows });
  } catch (err) {
    console.error('Public sqaf error:', err);
    return res.status(500).json({ error: 'Failed to fetch public disclosure documents.' });
  }
});

// Public Staff Directory & Class-wise Enrolment (for Academics & Staff tab)
router.get('/staff-academics', async (_req, res) => {
  try {
    const { rows: staff } = await pool.query(
      `SELECT id, name, role, subject, qualification
       FROM users
       WHERE active = true AND role NOT IN ('SUPER_ADMIN', 'ADMIN')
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

    const enrolment = [
      { class_grade: 'Class 9th', sections: 'A, B, C, D', streams: 'General', girls_count: 315 },
      { class_grade: 'Class 10th', sections: 'A, B, C, D', streams: 'General', girls_count: 298 },
      { class_grade: 'Class 11th', sections: 'Bio, Maths, Arts, Commerce', streams: 'Science / Arts / Comm.', girls_count: 292 },
      { class_grade: 'Class 12th', sections: 'Bio, Maths, Arts, Commerce', streams: 'Science / Arts / Comm.', girls_count: 280 },
    ];

    return res.json({ staff, enrolment });
  } catch (err) {
    console.error('Public staff-academics error:', err);
    return res.status(500).json({ error: 'Failed to load staff and enrolment data.' });
  }
});

module.exports = router;
