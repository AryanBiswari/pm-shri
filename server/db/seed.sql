-- ============================================================================
-- SEED DATA: PM SHRI Government Girls Higher Secondary School, Dabra (MP)
-- UDISE+ Code: 23040120104
-- ============================================================================

BEGIN;

-- 1. STAFF & ROLES (Default Password for all seed accounts: 'Dabra@2026' -> bcrypt hash placeholder)
-- Note: Replace password_hash with a real bcrypt.hash('Dabra@2026', 10) in your Node seed runner if needed.
INSERT INTO users (name, email, password_hash, role, subject, is_epatrika_editor, active) VALUES
('Dr. Sunita Sharma', 'principal@pmshridabra.edu.in', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'PRINCIPAL', 'Administration', FALSE, TRUE),
('Smt. Rekha Verma', 'vp@pmshridabra.edu.in', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'VICE_PRINCIPAL', 'Hindi Literature', TRUE, TRUE),
('Aryan Biswari', 'computer.ict@pmshridabra.edu.in', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'TEACHER', 'Computer Science & ICT', TRUE, TRUE),
('Smt. Anjali Tiwari', 'physics@pmshridabra.edu.in', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'TEACHER', 'Physics', FALSE, TRUE),
('Smt. Kavita Rajput', 'maths@pmshridabra.edu.in', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'TEACHER', 'Mathematics', FALSE, TRUE),
('Ku. Pooja Agrawal', 'english@pmshridabra.edu.in', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'TEACHER', 'English', TRUE, TRUE);

-- 2. HOMEPAGE LIVE STATS (PM SHRI Ek Nazar Mein)
INSERT INTO school_stats (key, label_en, label_hi, value, unit) VALUES
('total_students', 'Total Girls Enrolled', 'कुल नामांकित छात्राएं', '1280', '+'),
('board_result', 'MP Board 10th & 12th Result', 'बोर्ड परीक्षा परिणाम', '96.4', '%'),
('ict_computers', 'Smart Classes & ICT Lab PCs', 'स्मार्ट क्लास व कंप्यूटर लैब', '45', ' Units'),
('green_score', 'PM SHRI Green Campus Score', 'हरित विद्यालय स्कोर (सोलर)', '94', '%');

-- 3. BILINGUAL NOTICES (Exam, Scholarship, Holiday, General)
INSERT INTO notices (category, title_en, title_hi, body_en, body_hi, is_urgent, attachment_url, created_by) VALUES
(
  'EXAM',
  'MP Board Class 10th & 12th Pre-Board Examination Time Table 2026-27',
  'म.प्र. बोर्ड कक्षा 10वीं एवं 12वीं प्री-बोर्ड परीक्षा समय-सारणी 2026-27',
  'All students of Class 10th and 12th are informed that Pre-Board examinations will commence from 15th December 2026 at 10:30 AM. Attendance is mandatory.',
  'कक्षा 10वीं एवं 12वीं की समस्त छात्राओं को सूचित किया जाता है कि प्री-बोर्ड परीक्षाएं 15 दिसंबर 2026 से प्रातः 10:30 बजे से प्रारंभ होंगी। समस्त छात्राओं की उपस्थिति अनिवार्य है।',
  TRUE,
  '/uploads/sample-preboard-timetable.pdf',
  1
),
(
  'SCHOLARSHIP',
  'Document Verification for Ladli Laxmi & Post-Matric Scholarship',
  'लाड़ली लक्ष्मी एवं पोस्ट-मैट्रिक छात्रवृत्ति हेतु दस्तावेज सत्यापन सूचना',
  'Eligible students from Classes 9th to 12th must submit their Samagra ID, Aadhaar-seeded Bank Passbook copy, and previous marksheet to the scholarship desk before 20th December.',
  'कक्षा 9वीं से 12वीं की पात्र छात्राएं अपनी समग्र आईडी, आधार से लिंक बैंक पासबुक की छायाप्रति एवं गत वर्ष की अंकसूची 20 दिसंबर से पूर्व छात्रवृत्ति प्रभारी के पास जमा करें।',
  TRUE,
  NULL,
  2
),
(
  'GENERAL',
  'District Level Science & ICT Exhibition Registration Open',
  'जिला स्तरीय विज्ञान एवं आईसीटी प्रदर्शनी हेतु पंजीयन प्रारंभ',
  'Interested students can submit their working science or computer model ideas to the STEM & ICT Lab coordinator by Friday.',
  'इच्छुक छात्राएं अपने विज्ञान अथवा कंप्यूटर वर्किंग मॉडल के प्रस्ताव शुक्रवार तक स्टेम एवं आईसीटी लैब प्रभारी के पास जमा कर सकती हैं।',
  FALSE,
  NULL,
  3
),
(
  'HOLIDAY',
  'Parent-Teacher Meeting (PTM) & Academic Progress Review',
  'अभिभावक-शिक्षक बैठक (PTM) एवं शैक्षणिक प्रगति समीक्षा',
  'Parents of all classes are cordially invited to attend the monthly PTM this Saturday from 11:00 AM to 2:00 PM in the school auditorium.',
  'समस्त कक्षाओं के अभिभावकों से अनुरोध है कि इस शनिवार प्रातः 11:00 से दोपहर 2:00 बजे तक विद्यालय सभागार में आयोजित अभिभावक-शिक्षक बैठक में अवश्य पधारें।',
  FALSE,
  NULL,
  1
);

-- 4. MADHYA PRADESH GIRLS' SCHOLARSHIPS (For 3-Click Scholarship Finder)
INSERT INTO scholarships (name_en, name_hi, eligible_classes, categories, criteria_en, criteria_hi, documents_en, documents_hi, portal_link) VALUES
(
  'Mukhyamantri Ladli Laxmi Yojana (Phase-2 Education)',
  'मुख्यमंत्री लाड़ली लक्ष्मी योजना (शैक्षणिक छात्रवृत्ति)',
  '9th,10th,11th,12th',
  'GENERAL,OBC,SC,ST',
  'Registered Ladli Laxmi beneficiaries enrolled regularly in Class 9th (Rs 4,000), Class 11th (Rs 6,000), and Class 12th (Rs 6,000).',
  'पंजीकृत लाड़ली लक्ष्मी बालिकाएं जो नियमित रूप से कक्षा 9वीं (₹4,000), 11वीं (₹6,000) एवं 12वीं (₹6,000) में अध्ययनरत हैं।',
  'Ladli Laxmi Certificate, Samagra ID, Aadhaar Card, School Enrollment Certificate',
  'लाड़ली लक्ष्मी प्रमाण-पत्र, समग्र आईडी, आधार कार्ड, शाला नियमित अध्ययन प्रमाण-पत्र',
  'https://ladlilaxmi.mp.gov.in'
),
(
  'Gaon Ki Beti Yojana (Higher Education Transition)',
  'गाँव की बेटी योजना (उच्च शिक्षा प्रोत्साहन)',
  '12th',
  'GENERAL,OBC,SC,ST',
  'Girl students residing in rural villages around Dabra who pass Class 12th in First Division (60%+) receive Rs 5,000 for college admission.',
  'ग्रामीण क्षेत्र (डबरा विकासखंड के ग्राम) की वे छात्राएं जिन्होंने कक्षा 12वीं प्रथम श्रेणी (60%+) से उत्तीर्ण की हो, उन्हें कॉलेज प्रवेश पर ₹5,000 प्रोत्साहन राशि मिलती है।',
  'Gaon Ki Beti Certificate (from Sarpanch/Sachiv), 12th Marksheet, Domicile Certificate, Bank Passbook',
  'गाँव की बेटी प्रमाण-पत्र (सरपंच/सचिव द्वारा), 12वीं अंकसूची, मूल निवासी प्रमाण-पत्र, बैंक पासबुक',
  'https://scholarshipportal.mp.nic.in'
),
(
  'Pratibha Kiran Yojana (Urban BPL Meritorious Girls)',
  'प्रतिभा किरण योजना (शहरी बीपीएल मेधावी छात्राएं)',
  '12th',
  'GENERAL,OBC,SC,ST',
  'Girl students from urban Dabra municipal limits living below poverty line (BPL) scoring 60%+ in Class 12th.',
  'डबरा नगरीय क्षेत्र की गरीबी रेखा से नीचे (BPL) जीवन यापन करने वाली छात्राएं जिन्होंने कक्षा 12वीं में 60% या अधिक अंक प्राप्त किए हों।',
  'BPL Ration Card, 12th Marksheet, Samagra ID, Income Certificate, Aadhaar Card',
  'बीपीएल राशन कार्ड, 12वीं अंकसूची, समग्र आईडी, आय प्रमाण-पत्र, आधार कार्ड',
  'https://scholarshipportal.mp.nic.in'
),
(
  'MP Post-Matric Scholarship (SC / ST / OBC)',
  'म.प्र. पोस्ट-मैट्रिक छात्रवृत्ति (अ.जा. / अ.ज.जा. / पिछड़ा वर्ग)',
  '11th,12th',
  'OBC,SC,ST',
  'Students belonging to SC, ST, or OBC categories in Class 11th & 12th meeting annual family income norms and 75% attendance.',
  'कक्षा 11वीं एवं 12वीं में अध्ययनरत अनुसूचित जाति, जनजाति एवं पिछड़ा वर्ग की छात्राएं जिनकी पारिवारिक आय निर्धारित सीमा में हो एवं 75% उपस्थिति हो।',
  'Digital Caste Certificate, Income Certificate, Samagra ID, Previous Marksheet, Aadhaar-Linked Bank Account',
  'डिजिटल जाति प्रमाण-पत्र, आय प्रमाण-पत्र, समग्र आईडी, गत वर्ष अंकसूची, आधार लिंक बैंक खाता',
  'https://www.tribal.mp.gov.in/MPTAAS'
);

-- 5. MP BOARD TOPPERS (Merit Wall)
INSERT INTO toppers (student_name, class_grade, stream, percentage, academic_year, photo_url) VALUES
('Ku. Nandini Kushwah', '12th', 'Science (Maths)', 95.80, '2025-26', '/uploads/topper-default.png'),
('Ku. Muskan Rawat', '12th', 'Science (Biology)', 94.40, '2025-26', '/uploads/topper-default.png'),
('Ku. Sakshi Sharma', '12th', 'Commerce', 93.20, '2025-26', '/uploads/topper-default.png'),
('Ku. Priyanshi Jatav', '10th', 'All Subjects', 96.60, '2025-26', '/uploads/topper-default.png');

-- 6. E-PATRIKA (Approved + Pending Submissions for Moderation Demo)
INSERT INTO epatrika_entries (student_name, class_grade, entry_type, title_en, title_hi, content, media_url, status, reviewed_by) VALUES
(
  'Ku. Ananya Sahu',
  '11th Science',
  'POEM',
  'Udaan: Daughters of Dabra',
  'उड़ान: डबरा की बेटियाँ',
  'किताबों के पंख लगाकर हम आसमान छूने निकली हैं, छोटे से शहर डबरा से बड़े सपने बुनने निकली हैं। विज्ञान, कला और कंप्यूटर से लिखेंगी नया इतिहास, पीएम श्री विद्यालय की बेटियाँ रचेंगी नया विश्वास।',
  NULL,
  'APPROVED',
  2
),
(
  'Ku. Roshni Baghel',
  '10th A',
  'SCIENCE_MODEL',
  'Automated Rainwater Harvesting & Soil Moisture Sensor',
  'स्वचालित वर्षा जल संचयन एवं मृदा नमी सेंसर मॉडल',
  'Using Arduino and a basic moisture sensor built in our PM SHRI ICT Lab, this model automatically diverts rooftop rainwater to recharge groundwater and alerts when the school herbal garden needs watering.',
  NULL,
  'APPROVED',
  3
),
(
  'Ku. Divya Parihar',
  '9th B',
  'ESSAY',
  'Digital Literacy for Every Girl',
  'हर बालिका के लिए डिजिटल साक्षरता',
  'आज के युग में कंप्यूटर और इंटरनेट केवल शहर तक सीमित नहीं हैं। हमारे विद्यालय की कंप्यूटर लैब ने हमें ई-गवर्नेंस, ऑनलाइन छात्रवृत्ति और सुरक्षित इंटरनेट उपयोग सिखाया है।',
  NULL,
  'PENDING',
  NULL
);

-- 7. SAMPLE TIMETABLE (Used by Smart Proxy Generator)
INSERT INTO timetable (day_of_week, period_number, class_grade, subject, teacher_id) VALUES
('Monday', 1, '12th Science', 'Physics', 4),
('Monday', 1, '10th A', 'Mathematics', 5),
('Monday', 1, '11th Arts', 'English', 6),
('Monday', 2, '12th Science', 'Computer Science', 3),
('Monday', 2, '10th A', 'Hindi', 2),
('Monday', 3, '11th Science', 'Physics', 4),
('Monday', 3, '9th A', 'ICT Practical', 3);
-- Note: On Monday Period 1, Teacher ID 3 (Computer Science) is free -> Auto-suggested for Proxy!

-- 8. ICT & COMPUTER LAB ASSET TRACKER
INSERT INTO ict_assets (asset_code, item_name, location, status, remarks) VALUES
('PMSHRI-DAB-PC01', 'Desktop Workstation (i5 / 8GB / Ubuntu+Win11)', 'Computer Lab', 'WORKING', 'All practical software installed'),
('PMSHRI-DAB-PC02', 'Desktop Workstation (i5 / 8GB / Ubuntu+Win11)', 'Computer Lab', 'WORKING', 'Connected to LAN'),
('PMSHRI-DAB-PC03', 'Desktop Workstation (i5 / 8GB)', 'Computer Lab', 'NEEDS_REPAIR', 'Keyboard & SMPS replacement requested'),
('PMSHRI-DAB-SB01', '75-inch Interactive Flat Panel Smart Board', 'Smart Class Room 1', 'WORKING', 'HDMI & Touch calibrated');

-- 9. SQAF & PM SHRI MANDATORY DISCLOSURE VAULT
INSERT INTO sqaf_vault (pillar, doc_title_en, doc_title_hi, file_url, academic_year, uploaded_by) VALUES
('SAFETY_AUDIT', 'Annual Fire & Building Structural Safety Certificate 2026', 'वार्षिक अग्नि एवं भवन संरचना सुरक्षा प्रमाण-पत्र 2026', '/uploads/sqaf-safety-2026.pdf', '2026-27', 1),
('ICT_LAB', 'PM SHRI ICT Lab & Smart Classroom Utilization Register', 'पीएम श्री आईसीटी लैब एवं स्मार्ट क्लास उपयोग पंजिका', '/uploads/sqaf-ict-log.pdf', '2026-27', 3),
('SMC_RECORDS', 'School Management & Development Committee (SMDC) Resolution', 'शाला प्रबंधन एवं विकास समिति (SMDC) बैठक कार्यवाही विवरण', '/uploads/sqaf-smdc.pdf', '2026-27', 1);

-- 10. ANONYMOUS GRIEVANCE / SURAKSHA BOX SAMPLE
INSERT INTO grievances (category, message, is_resolved, admin_note) VALUES
('FACILITY', 'Water cooler near Block-B science lab needs filter servicing before summer.', FALSE, NULL),
('SAFETY', 'Streetlight outside the main gate turns off early in the evening during winter.', TRUE, 'Coordinated with Nagar Palika Dabra; LED light repaired.');

COMMIT;