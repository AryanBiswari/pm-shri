const bcrypt = require('bcryptjs');
const pool = require('./pool');
const { DEFAULT_MAGAZINE_CONTENT } = require('../config/defaultMagazine');
const { createAllPermissions, STARTER_NORMAL_ADMIN_PERMISSIONS } = require('../config/permissions');

const INITIAL_ALBUM_ITEMS = [
  { category: 'NATIONAL', event_title_en: 'Har Ghar Tiranga Patriotic Assembly', event_title_hi: 'हर घर तिरंगा देशभक्ति सभा', image_url: '/assets/album/tiranga-assembly.webp' },
  { category: 'NATIONAL', event_title_en: 'Independence Day Floral Tribute (15 Aug)', event_title_hi: 'स्वतंत्रता दिवस पुष्पांजलि समारोह', image_url: '/assets/album/aug15-tribute.webp' },
  { category: 'CULTURAL', event_title_en: 'Guru Purnima Mahotsav in Smart Class', event_title_hi: 'स्मार्ट क्लास में गुरु पूर्णिमा महोत्सव', image_url: '/assets/album/guru-purnima.webp' },
  { category: 'CULTURAL', event_title_en: "Teachers' Day Celebration", event_title_hi: 'शिक्षक दिवस समारोह', image_url: '/assets/album/teachers-day.webp' },
  { category: 'STEM', event_title_en: 'Biology Lab Anatomy & Plant Cell Study', event_title_hi: 'जीवविज्ञान प्रयोगशाला अभ्यास', image_url: '/assets/album/bio-lab.webp' },
  { category: 'STEM', event_title_en: 'Chemistry Lab Practical Session', event_title_hi: 'रसायन विज्ञान प्रयोगशाला सत्र', image_url: '/assets/album/lab-titration-2.webp' },
  { category: 'ECO_VISITS', event_title_en: 'Green Campus Tree Plantation Drive', event_title_hi: 'हरित परिसर वृक्षारोपण अभियान', image_url: '/assets/album/green-plantation.webp' },
  { category: 'ECO_VISITS', event_title_en: 'Vocational Industrial Visit — IT / ITES', event_title_hi: 'व्यावसायिक औद्योगिक भ्रमण — आईटी/आईटीईएस', image_url: '/assets/album/visit-it.webp' },
  { category: 'ECO_VISITS', event_title_en: 'Vocational Industrial Visit — Beauty & Wellness', event_title_hi: 'औद्योगिक भ्रमण — ब्यूटी एंड वेलनेस', image_url: '/assets/album/visit-beauty.webp' },
  { category: 'ECO_VISITS', event_title_en: 'Career & Polytechnic Guidance Seminar', event_title_hi: 'करियर एवं पॉलिटेक्निक मार्गदर्शन सेमिनार', image_url: '/assets/album/career-seminar.webp' },
  { category: 'WELFARE', event_title_en: 'Free Bicycle Distribution Scheme', event_title_hi: 'निःशुल्क साइकिल वितरण योजना', image_url: '/assets/album/bicycle-scheme.webp' },
  { category: 'WELFARE', event_title_en: 'Nasha Mukt Bharat Abhiyan Pledge', event_title_hi: 'नशा मुक्त भारत अभियान प्रतिज्ञा', image_url: '/assets/album/nasha-mukt-hall.webp' },
  { category: 'WELFARE', event_title_en: 'Nasha Mukt Bharat Certificate Honor', event_title_hi: 'नशा मुक्त भारत प्रमाण-पत्र सम्मान', image_url: '/assets/album/nasha-mukt-cert.webp' },
  { category: 'CULTURAL', event_title_en: 'Mere Sapno Ka Bharat Competition', event_title_hi: 'मेरे सपनों का भारत प्रतियोगिता सम्मान', image_url: '/assets/album/sapno-ka-bharat.webp' },
  { category: 'CULTURAL', event_title_en: 'Viksit Bharat & Swachh Bharat Posters', event_title_hi: 'विकसित भारत एवं स्वच्छ भारत पोस्टर', image_url: '/assets/album/viksit-bharat-stage.webp' },
  { category: 'CULTURAL', event_title_en: 'Classroom Art & Drawing Activity', event_title_hi: 'कक्षा चित्रकला एवं सृजन गतिविधि', image_url: '/assets/album/art-class.webp' },
  { category: 'WELFARE', event_title_en: 'Inter-School Sports Ground Meet', event_title_hi: 'अंतर-विद्यालयीन क्रीड़ा प्रतियोगिता', image_url: '/assets/album/sports-ground.webp' },
  { category: 'WELFARE', event_title_en: 'Morning Courtyard Assembly', event_title_hi: 'प्रातःकालीन प्रांगण प्रार्थना सभा', image_url: '/assets/album/morning-queue.webp' },
  { category: 'WELFARE', event_title_en: 'SMC & Parent-Community Meeting', event_title_hi: 'शाला प्रबंधन समिति एवं अभिभावक बैठक', image_url: '/assets/album/smc-meeting.webp' },
  { category: 'WELFARE', event_title_en: 'Students at School Gate (Sevarth Jaiye)', event_title_hi: 'विद्यालय मुख्य द्वार — सेवार्थ जाइए', image_url: '/assets/album/school-gate.webp' },
  { category: 'CULTURAL', event_title_en: 'Maa Saraswati Vandana', event_title_hi: 'माँ सरस्वती वंदना', image_url: '/assets/album/saraswati-vandana.webp' },
];

/**
 * Ensures incremental schema columns and one-time seed migrations exist
 * on an already-initialized database without overwriting admin edits/deletes.
 */
async function ensureSchema() {
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS qualification VARCHAR(160) DEFAULT ''`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_staff_editor BOOLEAN NOT NULL DEFAULT FALSE`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_magazine_editor BOOLEAN NOT NULL DEFAULT FALSE`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS admin_permissions JSONB NOT NULL DEFAULT '{}'::jsonb`);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS magazine_content (
      edition_key VARCHAR(64) PRIMARY KEY,
      content_json JSONB NOT NULL,
      updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query(
    `INSERT INTO magazine_content (edition_key, content_json)
     VALUES ($1, $2::jsonb)
     ON CONFLICT (edition_key) DO NOTHING`,
    ['udaan-2026-27', JSON.stringify(DEFAULT_MAGAZINE_CONTENT)]
  );
  await pool.query(`
    ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
    ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'COMPUTER_OPERATOR'));
  `);
  await pool.query(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
       name VARCHAR(120) PRIMARY KEY,
       applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     )`
  );

  // One-time migration: establish Two-Admin RBAC (SUPER_ADMIN + Normal ADMIN)
  const { rowCount: rbacDone } = await pool.query(
    'SELECT 1 FROM schema_migrations WHERE name = $1',
    ['two_admin_rbac_v1']
  );
  if (rbacDone === 0) {
    const allPermsJson = JSON.stringify(createAllPermissions());
    const starterPermsJson = JSON.stringify(STARTER_NORMAL_ADMIN_PERMISSIONS);

    // Promote primary existing admin to SUPER_ADMIN (preserving their existing password)
    const promoted = await pool.query(
      `UPDATE users
       SET role = 'SUPER_ADMIN',
           is_epatrika_editor = TRUE,
           is_staff_editor = TRUE,
           is_magazine_editor = TRUE,
           admin_permissions = $1::jsonb
       WHERE LOWER(email) = 'admin@pmshridabra.edu.in'
       RETURNING id`,
      [allPermsJson]
    );

    // Fallback: if no user had that exact email, promote any existing ADMIN row so a SUPER_ADMIN always exists
    if (promoted.rowCount === 0) {
      await pool.query(
        `UPDATE users
         SET role = 'SUPER_ADMIN',
             is_epatrika_editor = TRUE,
             is_staff_editor = TRUE,
             is_magazine_editor = TRUE,
             admin_permissions = $1::jsonb
         WHERE id = (SELECT id FROM users WHERE role = 'ADMIN' ORDER BY id ASC LIMIT 1)`,
        [allPermsJson]
      );
    }

    // Seed a dedicated Normal Admin account with starter delegated permissions
    const normalAdminHash = await bcrypt.hash('NormalAdmin@123', 10);
    await pool.query(
      `INSERT INTO users (
         name, email, password_hash, role, subject,
         is_epatrika_editor, is_staff_editor, is_magazine_editor,
         admin_permissions, active
       )
       VALUES ($1, $2, $3, 'ADMIN', 'Delegated Website Administration', false, false, false, $4::jsonb, true)
       ON CONFLICT (email) DO NOTHING`,
      ['Normal Administrator', 'normaladmin@pmshridabra.edu.in', normalAdminHash, starterPermsJson]
    );

    await pool.query(
      'INSERT INTO schema_migrations (name) VALUES ($1) ON CONFLICT (name) DO NOTHING',
      ['two_admin_rbac_v1']
    );
  }

  const { rowCount } = await pool.query(
    'SELECT 1 FROM schema_migrations WHERE name = $1',
    ['seed_album_items_v1']
  );

  if (rowCount === 0) {
    // Seed curated album items once so admin can view and delete any of them
    for (const item of INITIAL_ALBUM_ITEMS) {
      await pool.query(
        `INSERT INTO gallery (event_title_en, event_title_hi, category, image_url)
         SELECT $1, $2, $3, $4
         WHERE NOT EXISTS (SELECT 1 FROM gallery WHERE image_url = $4)`,
        [item.event_title_en, item.event_title_hi, item.category, item.image_url]
      );
    }
    await pool.query(
      'INSERT INTO schema_migrations (name) VALUES ($1) ON CONFLICT (name) DO NOTHING',
      ['seed_album_items_v1']
    );
  }
}

module.exports = { ensureSchema, INITIAL_ALBUM_ITEMS };
