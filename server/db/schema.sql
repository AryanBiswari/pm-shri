-- PM SHRI Government Girls Higher Secondary School, Dabra (MP)
-- UDISE+ Code: 23040120104
-- PostgreSQL Normalized Schema

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('SUPER_ADMIN', 'ADMIN', 'PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'COMPUTER_OPERATOR')),
  subject VARCHAR(80),
  qualification VARCHAR(160) DEFAULT '',
  phone VARCHAR(20) DEFAULT '',
  is_epatrika_editor BOOLEAN NOT NULL DEFAULT FALSE,
  is_staff_editor BOOLEAN NOT NULL DEFAULT FALSE,
  is_magazine_editor BOOLEAN NOT NULL DEFAULT FALSE,
  admin_permissions JSONB NOT NULL DEFAULT '{}'::jsonb,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS school_stats (
  id SERIAL PRIMARY KEY,
  key VARCHAR(60) UNIQUE NOT NULL,
  label_en VARCHAR(120) NOT NULL,
  label_hi VARCHAR(120) NOT NULL,
  value VARCHAR(40) NOT NULL,
  unit VARCHAR(40) DEFAULT ''
);

CREATE TABLE IF NOT EXISTS notices (
  id SERIAL PRIMARY KEY,
  category VARCHAR(20) NOT NULL CHECK (category IN ('EXAM', 'SCHOLARSHIP', 'HOLIDAY', 'GENERAL')),
  title_en VARCHAR(220) NOT NULL,
  title_hi VARCHAR(220) NOT NULL,
  body_en TEXT NOT NULL,
  body_hi TEXT NOT NULL,
  is_urgent BOOLEAN NOT NULL DEFAULT FALSE,
  attachment_url TEXT,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS scholarships (
  id SERIAL PRIMARY KEY,
  name_en VARCHAR(180) NOT NULL,
  name_hi VARCHAR(180) NOT NULL,
  eligible_classes TEXT[] NOT NULL,
  categories TEXT[] NOT NULL,
  criteria_en TEXT NOT NULL,
  criteria_hi TEXT NOT NULL,
  documents_en TEXT NOT NULL,
  documents_hi TEXT NOT NULL,
  portal_link TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS toppers (
  id SERIAL PRIMARY KEY,
  student_name VARCHAR(120) NOT NULL,
  class_grade VARCHAR(10) NOT NULL CHECK (class_grade IN ('10th', '12th')),
  stream VARCHAR(60) DEFAULT 'General',
  percentage NUMERIC(5,2) NOT NULL CHECK (percentage >= 0 AND percentage <= 100),
  academic_year VARCHAR(20) NOT NULL,
  photo_url TEXT
);

CREATE TABLE IF NOT EXISTS epatrika_entries (
  id SERIAL PRIMARY KEY,
  student_name VARCHAR(120) NOT NULL,
  class_grade VARCHAR(20) NOT NULL,
  entry_type VARCHAR(20) NOT NULL CHECK (entry_type IN ('POEM', 'ART', 'ESSAY', 'SCIENCE_MODEL')),
  title_en VARCHAR(200) NOT NULL,
  title_hi VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  media_url TEXT,
  status VARCHAR(16) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  reviewed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS timetable (
  id SERIAL PRIMARY KEY,
  day_of_week VARCHAR(15) NOT NULL CHECK (day_of_week IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday')),
  period_number INTEGER NOT NULL CHECK (period_number BETWEEN 1 AND 8),
  class_grade VARCHAR(20) NOT NULL,
  subject VARCHAR(80) NOT NULL,
  teacher_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE (day_of_week, period_number, class_grade),
  UNIQUE (day_of_week, period_number, teacher_id)
);

CREATE TABLE IF NOT EXISTS proxy_logs (
  id SERIAL PRIMARY KEY,
  date DATE NOT NULL,
  period_number INTEGER NOT NULL CHECK (period_number BETWEEN 1 AND 8),
  class_grade VARCHAR(20) NOT NULL,
  absent_teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  substitute_teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (date, period_number, class_grade)
);

CREATE TABLE IF NOT EXISTS sqaf_vault (
  id SERIAL PRIMARY KEY,
  pillar VARCHAR(30) NOT NULL CHECK (pillar IN ('INFRASTRUCTURE', 'ICT_LAB', 'SAFETY_AUDIT', 'SMC_RECORDS', 'LIBRARY')),
  doc_title_en VARCHAR(200) NOT NULL,
  doc_title_hi VARCHAR(200) NOT NULL,
  file_url TEXT NOT NULL,
  academic_year VARCHAR(20) NOT NULL,
  uploaded_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ict_assets (
  id SERIAL PRIMARY KEY,
  asset_code VARCHAR(50) UNIQUE NOT NULL,
  item_name VARCHAR(120) NOT NULL,
  location VARCHAR(40) NOT NULL CHECK (location IN ('Computer Lab', 'Smart Class')),
  status VARCHAR(20) NOT NULL DEFAULT 'WORKING' CHECK (status IN ('WORKING', 'NEEDS_REPAIR')),
  remarks TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS study_materials (
  id SERIAL PRIMARY KEY,
  class_grade VARCHAR(20) NOT NULL,
  subject VARCHAR(80) NOT NULL,
  material_type VARCHAR(20) NOT NULL CHECK (material_type IN ('NCERT_BOOK', 'BLUEPRINT', 'PYQ', 'CAREER_GUIDE')),
  title_en VARCHAR(200) NOT NULL,
  title_hi VARCHAR(200) NOT NULL,
  file_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS grievances (
  id SERIAL PRIMARY KEY,
  category VARCHAR(20) NOT NULL CHECK (category IN ('SAFETY', 'ACADEMIC', 'FACILITY', 'SUGGESTION')),
  message TEXT NOT NULL,
  is_resolved BOOLEAN NOT NULL DEFAULT FALSE,
  admin_note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gallery (
  id SERIAL PRIMARY KEY,
  event_title_en VARCHAR(200) NOT NULL,
  event_title_hi VARCHAR(200) NOT NULL,
  category VARCHAR(60) NOT NULL,
  image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helpful indexes for common queries
CREATE INDEX IF NOT EXISTS idx_notices_category_created ON notices (category, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_epatrika_status ON epatrika_entries (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_timetable_day_period ON timetable (day_of_week, period_number);
CREATE INDEX IF NOT EXISTS idx_proxy_logs_date ON proxy_logs (date DESC);
CREATE INDEX IF NOT EXISTS idx_sqaf_pillar ON sqaf_vault (pillar, academic_year);
CREATE INDEX IF NOT EXISTS idx_grievances_resolved ON grievances (is_resolved, created_at DESC);
