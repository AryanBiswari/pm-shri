const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const pool = require('./pool');
const { createAllPermissions, STARTER_NORMAL_ADMIN_PERMISSIONS } = require('../config/permissions');

async function ensureDatabaseExists() {
  const dbName = process.env.PGDATABASE || 'pmshri_dabra';
  const adminClient = new Client({
    host: process.env.PGHOST || 'localhost',
    port: Number(process.env.PGPORT) || 5432,
    database: 'postgres',
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || 'postgres',
  });

  try {
    await adminClient.connect();
    const res = await adminClient.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [dbName]
    );
    if (res.rowCount === 0) {
      // Safe identifier quoting for database creation
      const safeName = dbName.replace(/[^a-zA-Z0-9_]/g, '');
      await adminClient.query(`CREATE DATABASE "${safeName}"`);
      console.log(`Created database "${safeName}".`);
    }
  } finally {
    await adminClient.end();
  }
}

async function seedData() {
  const { rows: userCheck } = await pool.query('SELECT COUNT(*)::int AS cnt FROM users');
  if (userCheck[0].cnt > 0) {
    console.log('Database already seeded. Skipping seed step.');
    return;
  }

  console.log('Seeding bilingual data for PM SHRI GGHS Dabra (UDISE+ 23040120104)...');

  const adminHash = await bcrypt.hash('Admin@123', 10);
  const normalAdminHash = await bcrypt.hash('NormalAdmin@123', 10);
  const principalHash = await bcrypt.hash('Principal@123', 10);
  const staffHash = await bcrypt.hash('Staff@123', 10);

  // 1. Users
  const userRows = await pool.query(
    `INSERT INTO users (name, email, password_hash, role, subject, is_epatrika_editor, is_staff_editor, is_magazine_editor, admin_permissions, active)
     VALUES
      ($1, $2, $3, 'SUPER_ADMIN', 'Full Website & System Control', true, true, true, $25::jsonb, true),
      ($4, $5, $6, 'PRINCIPAL', 'Administration', true, false, false, '{}'::jsonb, true),
      ($7, $8, $9, 'VICE_PRINCIPAL', 'Mathematics', true, false, false, '{}'::jsonb, true),
      ($10, $11, $12, 'TEACHER', 'Physics', true, false, false, '{}'::jsonb, true),
      ($13, $14, $15, 'TEACHER', 'Hindi Literature', true, false, false, '{}'::jsonb, true),
      ($16, $17, $18, 'TEACHER', 'Computer Science / ICT', false, false, false, '{}'::jsonb, true),
      ($19, $20, $21, 'TEACHER', 'Biology', false, false, false, '{}'::jsonb, true),
      ($22, $23, $24, 'TEACHER', 'English', false, false, false, '{}'::jsonb, true),
      ($26, $27, $28, 'ADMIN', 'Delegated Website Administration', false, false, false, $29::jsonb, true)
     RETURNING id, name, role`,
    [
      'Super Administrator', 'admin@pmshridabra.edu.in', adminHash,
      'Dr. Dayanand Bhargava', 'principal@pmshridabra.edu.in', principalHash,
      'Shri Rajesh Tiwari', 'vp@pmshridabra.edu.in', staffHash,
      'Smt. Kavita Verma', 'kavita.verma@pmshridabra.edu.in', staffHash,
      'Smt. Meenakshi Jain', 'meenakshi.jain@pmshridabra.edu.in', staffHash,
      'Ku. Priya Saxena', 'priya.saxena@pmshridabra.edu.in', staffHash,
      'Smt. Anjali Dubey', 'anjali.dubey@pmshridabra.edu.in', staffHash,
      'Shri Deepak Chauhan', 'deepak.chauhan@pmshridabra.edu.in', staffHash,
      JSON.stringify(createAllPermissions()),
      'Normal Administrator', 'normaladmin@pmshridabra.edu.in', normalAdminHash,
      JSON.stringify(STARTER_NORMAL_ADMIN_PERMISSIONS),
    ]
  );

  const principalId = userRows.rows[1].id;
  const vpId = userRows.rows[2].id;
  const physicsId = userRows.rows[3].id;
  const hindiId = userRows.rows[4].id;
  const ictId = userRows.rows[5].id;
  const bioId = userRows.rows[6].id;
  const engId = userRows.rows[7].id;

  // 2. School Stats
  await pool.query(
    `INSERT INTO school_stats (key, label_en, label_hi, value, unit) VALUES
      ('total_girls', 'Total Girls Enrolled', 'कुल नामांकित छात्राएं', '1,185', 'Students'),
      ('board_pass_pct', 'MP Board Pass Rate', 'एमपी बोर्ड परीक्षा परिणाम', '96.4', '%'),
      ('smart_ict', 'Smart Classes & ICT PCs', 'स्मार्ट क्लास व आईसीटी कंप्यूटर', '24', 'Units'),
      ('green_campus', 'PM SHRI Green Campus Score', 'पीएम श्री हरित परिसर स्कोर', '92', '/ 100')`
  );

  // 3. Notices
  await pool.query(
    `INSERT INTO notices (category, title_en, title_hi, body_en, body_hi, is_urgent, attachment_url, created_by) VALUES
      ('EXAM',
       'MP Board Class 10th & 12th Pre-Board Time Table Released',
       'एमपी बोर्ड कक्षा 10वीं एवं 12वीं प्री-बोर्ड समय-सारणी जारी',
       'Pre-Board examinations will commence from 15th January. All students must report by 10:00 AM in proper school uniform with admit cards.',
       'प्री-बोर्ड परीक्षाएं 15 जनवरी से प्रारंभ होंगी। सभी छात्राएं प्रवेश पत्र एवं पूर्ण गणवेश में प्रातः 10:00 बजे उपस्थित हों।',
       true, NULL, $1),
      ('SCHOLARSHIP',
       'Gaon Ki Beti & Pratibha Kiran Renewal / Fresh Verification',
       'गांव की बेटी एवं प्रतिभा किरण छात्रवृत्ति सत्यापन सूचना',
       'Class 12th passed students (60%+ marks) and eligible applicants must submit Samagra ID, Aadhaar, and bank passbook copy to the scholarship desk by Friday.',
       'कक्षा 12वीं उत्तीर्ण (60%+ अंक) एवं पात्र छात्राएं समग्र आईडी, आधार व बैंक पासबुक की छायाप्रति शुक्रवार तक छात्रवृत्ति पटल पर जमा करें।',
       true, NULL, $1),
      ('GENERAL',
       'Self-Defense & Rani Lakshmibai Martial Arts Camp',
       'आत्मरक्षा एवं रानी लक्ष्मीबाई मार्शल आर्ट प्रशिक्षण शिविर',
       'Weekly self-defense training for Classes 9th to 12th is held every Tuesday and Thursday at 2:30 PM on the school ground.',
       'कक्षा 9वीं से 12वीं की छात्राओं के लिए साप्ताहिक आत्मरक्षा प्रशिक्षण प्रत्येक मंगलवार एवं गुरुवार दोपहर 2:30 बजे विद्यालय मैदान में आयोजित होता है।',
       false, NULL, $2),
      ('HOLIDAY',
       'Winter Vacation & Republic Day Rehearsal Notice',
       'शीतकालीन अवकाश एवं गणतंत्र दिवस पूर्वाभ्यास सूचना',
       'NCC cadets and cultural team participants are requested to attend morning practice sessions from 9:00 AM to 11:00 AM as scheduled.',
       'एनसीसी कैडेट्स एवं सांस्कृतिक दल की छात्राएं निर्धारित कार्यक्रम के अनुसार प्रातः 9:00 से 11:00 बजे तक अभ्यास में उपस्थित रहें।',
       false, NULL, $1)`,
    [principalId, vpId]
  );

  // 4. Scholarships (MP Schemes)
  await pool.query(
    `INSERT INTO scholarships (name_en, name_hi, eligible_classes, categories, criteria_en, criteria_hi, documents_en, documents_hi, portal_link) VALUES
      ('Gaon Ki Beti Yojana',
       'गांव की बेटी योजना',
       ARRAY['12th'],
       ARRAY['GENERAL', 'OBC', 'SC', 'ST'],
       'Girl students residing in rural areas who pass Class 12th with First Division (60% or above) are eligible for Rs. 500/month (10 months) for higher studies.',
       'ग्रामीण क्षेत्र की वे छात्राएं जिन्होंने कक्षा 12वीं प्रथम श्रेणी (60% या अधिक) से उत्तीर्ण की है, उच्च शिक्षा हेतु ₹500 प्रतिमाह (10 माह) की पात्र हैं।',
       'Class 12th Marksheet, Rural Residence Certificate (Gaon Ki Beti Praman Patra), Samagra ID, Aadhaar Card, Bank Passbook.',
       'कक्षा 12वीं की अंकसूची, ग्रामीण निवास प्रमाण पत्र, समग्र आईडी, आधार कार्ड, बैंक पासबुक।',
       'https://scholarshipportal.mp.nic.in/'),
      ('Pratibha Kiran Yojana',
       'प्रतिभा किरण योजना',
       ARRAY['12th'],
       ARRAY['GENERAL', 'OBC', 'SC', 'ST'],
       'Urban BPL girl students passing Class 12th with 60%+ marks receive financial assistance for college education.',
       'शहरी गरीबी रेखा (BPL) परिवार की छात्राएं जिन्होंने कक्षा 12वीं 60%+ अंकों से उत्तीर्ण की है, कॉलेज शिक्षा हेतु सहायता की पात्र हैं।',
       'BPL Ration Card, Class 12th Marksheet, Samagra ID, Aadhaar Card, Bank Passbook, Passport Photo.',
       'बीपीएल राशन कार्ड, कक्षा 12वीं अंकसूची, समग्र आईडी, आधार कार्ड, बैंक पासबुक, पासपोर्ट फोटो।',
       'https://scholarshipportal.mp.nic.in/'),
      ('Ladli Laxmi Yojana (School Scholarship)',
       'लाड़ली लक्ष्मी योजना (विद्यालय छात्रवृत्ति)',
       ARRAY['9th', '10th', '11th', '12th'],
       ARRAY['GENERAL', 'OBC', 'SC', 'ST'],
       'Registered Ladli Laxmi beneficiaries enrolled in Classes 9th, 10th, 11th, and 12th receive annual scholarship installments upon regular attendance.',
       'कक्षा 9वीं, 10वीं, 11वीं व 12वीं में नियमित अध्ययनरत पंजीकृत लाड़ली लक्ष्मी बालिकाओं को वार्षिक छात्रवृत्ति किस्त प्राप्त होती है।',
       'Ladli Laxmi Certificate, Samagra ID, Previous Class Pass Marksheet, School Attendance Verification.',
       'लाड़ली लक्ष्मी प्रमाण पत्र, समग्र आईडी, पिछली कक्षा की अंकसूची, विद्यालय उपस्थिति सत्यापन।',
       'https://ladlilaxmi.mp.gov.in/'),
      ('MP Post-Matric Scholarship (SC / ST / OBC)',
       'म.प्र. पोस्ट-मैट्रिक छात्रवृत्ति (SC / ST / OBC)',
       ARRAY['11th', '12th'],
       ARRAY['SC', 'ST', 'OBC'],
       'Students belonging to SC, ST, or OBC categories in Classes 11th & 12th within prescribed family income limits.',
       'कक्षा 11वीं एवं 12वीं में अध्ययनरत अनुसूचित जाति, जनजाति एवं पिछड़ा वर्ग की छात्राएं निर्धारित आय सीमा के अंतर्गत पात्र हैं।',
       'Digital Caste Certificate, Income Certificate, Samagra ID, Aadhaar Card, Previous Marksheet, Bank Passbook.',
       'डिजिटल जाति प्रमाण पत्र, आय प्रमाण पत्र, समग्र आईडी, आधार कार्ड, पिछली अंकसूची, बैंक पासबुक।',
       'https://shikshaportal.mp.gov.in/')`
  );

  // 5. Toppers
  await pool.query(
    `INSERT INTO toppers (student_name, class_grade, stream, percentage, academic_year, photo_url) VALUES
      ('Ku. Ananya Kushwah', '12th', 'Science (Bio)', 95.60, '2025-26', NULL),
      ('Ku. Ritu Sharma', '12th', 'Science (Maths)', 94.20, '2025-26', NULL),
      ('Ku. Neha Jatav', '12th', 'Arts & Humanities', 92.80, '2025-26', NULL),
      ('Ku.Pooja Yadav', '10th', 'General', 96.40, '2025-26', NULL),
      ('Ku. Sakshi Verma', '10th', 'General', 94.80, '2025-26', NULL)`
  );

  // 6. E-Patrika Entries
  await pool.query(
    `INSERT INTO epatrika_entries (student_name, class_grade, entry_type, title_en, title_hi, content, media_url, status, reviewed_by) VALUES
      ('Ku. Muskan Lodhi', '11th Bio', 'POEM',
       'Daughters of New India',
       'नव भारत की बेटियाँ',
       'पंख नहीं पर हौसले हैं हमारे पास, विज्ञान और ज्ञान से रचेंगे नया इतिहास। डबरा की गलियों से गूंजेगा हमारा नाम, मेहनत और लगन से पूरे होंगे हर अरमान।',
       NULL, 'APPROVED', $1),
      ('Ku. Divya Rathore', '10th A', 'SCIENCE_MODEL',
       'Solar Water Purifier for Rural Homes',
       'ग्रामीण घरों हेतु सौर जल शोधक मॉडल',
       'A low-cost solar distillation unit built using recycled glass, black-painted tray, and activated charcoal to provide clean drinking water.',
       NULL, 'APPROVED', $2),
      ('Ku. Sandhya Baghel', '12th Arts', 'ESSAY',
       'Digital Literacy for Every Girl',
       'प्रत्येक बालिका के लिए डिजिटल साक्षरता',
       'With PM SHRI ICT labs, girls in semi-urban towns like Dabra can learn coding, access NCERT resources, and prepare for national competitive exams.',
       NULL, 'APPROVED', $1),
      ('Ku. Komal Parihar', '9th B', 'POEM',
       'Green Campus Pledge',
       'हरित विद्यालय संकल्प',
       'एक पौधा हर छात्रा लगाए, विद्यालय को हरित स्वर्ग बनाए।',
       NULL, 'PENDING', NULL)`,
    [hindiId, physicsId]
  );

  // 7. Timetable (Monday–Saturday, designed so free teachers exist for Smart Proxy testing)
  await pool.query(
    `INSERT INTO timetable (day_of_week, period_number, class_grade, subject, teacher_id) VALUES
      ('Monday', 1, '10th A', 'Mathematics', $1),
      ('Monday', 1, '12th Bio', 'Biology', $5),
      ('Monday', 1, '11th Sci', 'Physics', $2),
      ('Monday', 1, '9th A', 'Hindi', $3),
      ('Monday', 2, '10th A', 'Physics', $2),
      ('Monday', 2, '12th Bio', 'English', $6),
      ('Monday', 2, '9th A', 'ICT / Computer', $4),
      ('Monday', 3, '10th A', 'Hindi', $3),
      ('Monday', 3, '12th Bio', 'Physics', $2),
      ('Monday', 3, '11th Sci', 'Biology', $5),
      ('Tuesday', 1, '10th A', 'English', $6),
      ('Tuesday', 1, '12th Bio', 'Physics', $2),
      ('Tuesday', 2, '10th A', 'ICT / Computer', $4),
      ('Tuesday', 2, '11th Sci', 'Mathematics', $1),
      ('Wednesday', 1, '10th A', 'Biology', $5),
      ('Wednesday', 2, '12th Bio', 'Hindi', $3),
      ('Thursday', 1, '10th A', 'Mathematics', $1),
      ('Friday', 1, '10th A', 'Physics', $2),
      ('Saturday', 1, '10th A', 'ICT / Computer', $4)`,
    [vpId, physicsId, hindiId, ictId, bioId, engId]
  );

  // 8. SQAF Vault
  await pool.query(
    `INSERT INTO sqaf_vault (pillar, doc_title_en, doc_title_hi, file_url, academic_year, uploaded_by) VALUES
      ('INFRASTRUCTURE', 'Building Safety & Structural Stability Certificate', 'भवन सुरक्षा एवं संरचनात्मक स्थिरता प्रमाण पत्र', '/uploads/sample-building-safety.pdf', '2025-26', $1),
      ('SAFETY_AUDIT', 'Fire Safety NOC & Girls Safety Committee Report', 'अग्नि सुरक्षा एनओसी एवं बालिका सुरक्षा समिति रिपोर्ट', '/uploads/sample-safety-audit.pdf', '2025-26', $1),
      ('ICT_LAB', 'PM SHRI Smart Class & Computer Lab Inventory Register', 'पीएम श्री स्मार्ट क्लास व कंप्यूटर लैब स्टॉक पंजिका', '/uploads/sample-ict-inventory.pdf', '2025-26', $2),
      ('SMC_RECORDS', 'SMDC / SMC Quarterly Meeting Minutes (Q3)', 'एसएमडीसी / शाला प्रबंधन समिति बैठक कार्यवृत्त', '/uploads/sample-smc-minutes.pdf', '2025-26', $1),
      ('LIBRARY', 'School Library Book Stock & Reading Corner Log', 'विद्यालय पुस्तकालय पुस्तक पंजिका', '/uploads/sample-library-log.pdf', '2025-26', $2)`,
    [principalId, vpId]
  );

  // 9. ICT Assets
  await pool.query(
    `INSERT INTO ict_assets (asset_code, item_name, location, status, remarks) VALUES
      ('ICT-PC-01', 'Desktop Workstation #01 (i5 / 8GB)', 'Computer Lab', 'WORKING', 'Updated with LibreOffice & Python'),
      ('ICT-PC-02', 'Desktop Workstation #02 (i5 / 8GB)', 'Computer Lab', 'WORKING', 'Connected to LAN'),
      ('ICT-PC-03', 'Desktop Workstation #03 (i5 / 8GB)', 'Computer Lab', 'NEEDS_REPAIR', 'SMPS power supply replacement needed'),
      ('SMART-01', '75-inch Interactive Flat Panel (Room 12)', 'Smart Class', 'WORKING', 'MP Vimarsh e-content loaded'),
      ('SMART-02', 'Classroom Projector & Audio System (Room 8)', 'Smart Class', 'NEEDS_REPAIR', 'HDMI cable & lamp check pending')`
  );

  // 10. Study Materials
  await pool.query(
    `INSERT INTO study_materials (class_grade, subject, material_type, title_en, title_hi, file_url) VALUES
      ('10th', 'Science', 'BLUEPRINT', 'MP Board Class 10 Science Blueprint 2025-26', 'एमपी बोर्ड कक्षा 10 विज्ञान ब्लूप्रिंट 2025-26', 'https://mpbse.nic.in/'),
      ('12th', 'Biology', 'PYQ', 'Class 12 Biology Last 5 Years Question Papers', 'कक्षा 12 जीवविज्ञान विगत 5 वर्षों के प्रश्नपत्र', 'https://vimarsh.mp.gov.in/'),
      ('10th', 'Mathematics', 'NCERT_BOOK', 'NCERT Class 10 Mathematics (Hindi Medium)', 'एनसीईआरटी कक्षा 10 गणित (हिंदी माध्यम)', 'https://ncert.nic.in/textbook.php'),
      ('12th', 'All Streams', 'CAREER_GUIDE', 'CUET, NEET & MP B.Sc Nursing Career Guide for Girls', 'सीयूईटी, नीट एवं एमपी बी.एससी नर्सिंग करियर गाइड', 'https://ncert.nic.in/')`
  );

  // 11. Grievances (Anonymous)
  await pool.query(
    `INSERT INTO grievances (category, message, is_resolved, admin_note) VALUES
      ('FACILITY', 'Drinking water cooler near Block B needs filter cleaning.', true, 'RO filter serviced and cleaned by maintenance staff.'),
      ('SAFETY', 'Requesting extra solar street light near the rear cycle stand.', false, '')`
  );

  // 12. Gallery
  await pool.query(
    `INSERT INTO gallery (event_title_en, event_title_hi, category, image_url) VALUES
      ('PM SHRI Science & Innovation Exhibition 2026', 'पीएम श्री विज्ञान एवं नवाचार प्रदर्शनी 2026', 'STEM', '/assets/gallery-science.webp'),
      ('Annual Sports & Self-Defense Demonstration', 'वार्षिक क्रीड़ा एवं आत्मरक्षा प्रदर्शन', 'SPORTS', '/assets/gallery-sports.webp'),
      ('ICT Computer Lab Coding Workshop', 'आईसीटी कंप्यूटर लैब कोडिंग कार्यशाला', 'DIGITAL', '/assets/gallery-ict.webp'),
      ('Ek Ped Maa Ke Naam - Green Campus Drive', 'एक पेड़ माँ के नाम - हरित परिसर अभियान', 'ECO', '/assets/gallery-eco.webp')`
  );

  console.log('Seed completed successfully.');
}

async function init() {
  try {
    await ensureDatabaseExists();
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await pool.query(schemaSql);
    // Ensure existing databases also accept SUPER_ADMIN, ADMIN, phone, editor flags, and admin_permissions
    await pool.query(`
      ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
      ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'COMPUTER_OPERATOR'));
      ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(20) DEFAULT '';
      ALTER TABLE users ADD COLUMN IF NOT EXISTS is_staff_editor BOOLEAN NOT NULL DEFAULT FALSE;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS is_magazine_editor BOOLEAN NOT NULL DEFAULT FALSE;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS admin_permissions JSONB NOT NULL DEFAULT '{}'::jsonb;
    `);
    const adminHash = await bcrypt.hash('Admin@123', 10);
    const normalAdminHash = await bcrypt.hash('NormalAdmin@123', 10);
    await pool.query(
      `INSERT INTO users (name, email, password_hash, role, subject, is_epatrika_editor, is_staff_editor, is_magazine_editor, admin_permissions, active)
       VALUES ($1, $2, $3, 'SUPER_ADMIN', 'Full Website & System Control', true, true, true, $4::jsonb, true)
       ON CONFLICT (email) DO NOTHING`,
      ['Super Administrator', 'admin@pmshridabra.edu.in', adminHash, JSON.stringify(createAllPermissions())]
    );
    await pool.query(
      `INSERT INTO users (name, email, password_hash, role, subject, is_epatrika_editor, is_staff_editor, is_magazine_editor, admin_permissions, active)
       VALUES ($1, $2, $3, 'ADMIN', 'Delegated Website Administration', false, false, false, $4::jsonb, true)
       ON CONFLICT (email) DO NOTHING`,
      ['Normal Administrator', 'normaladmin@pmshridabra.edu.in', normalAdminHash, JSON.stringify(STARTER_NORMAL_ADMIN_PERMISSIONS)]
    );
    console.log('PostgreSQL schema applied.');
    await seedData();
  } catch (err) {
    console.error('Database initialization failed:', err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  init();
}

module.exports = { init };
