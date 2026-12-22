import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

export default function AdmissionsTab({ asPageHeading = true }) {
  const { lang } = useLanguage();
  const HeadingTag = asPageHeading ? 'h1' : 'h2';

  const streams = [
    {
      title_en: 'Classes 9th & 10th (High School)',
      title_hi: 'कक्षा 9वीं एवं 10वीं (हाई स्कूल)',
      desc_en: 'NCERT-aligned curriculum with Hindi, English, Maths, Science, Social Science, Sanskrit, and Vocational IT/ITES or Beauty & Wellness.',
      desc_hi: 'हिंदी, अंग्रेज़ी, गणित, विज्ञान, सामाजिक विज्ञान, संस्कृत तथा व्यावसायिक शिक्षा (आईटी/आईटीईएस एवं ब्यूटी एंड वेलनेस) के साथ एनसीईआरटी पाठ्यक्रम।',
    },
    {
      title_en: 'Classes 11th & 12th — Science (Bio / Maths)',
      title_hi: 'कक्षा 11वीं एवं 12वीं — विज्ञान (जीव / गणित)',
      desc_en: 'Physics, Chemistry, Biology or Mathematics supported by dedicated practical laboratories and smart interactive classrooms.',
      desc_hi: 'भौतिकी, रसायन, जीवविज्ञान या गणित — सुसज्जित प्रायोगिक प्रयोगशालाओं और स्मार्ट इंटरैक्टिव क्लासरूम के साथ।',
    },
    {
      title_en: 'Classes 11th & 12th — Arts & Commerce',
      title_hi: 'कक्षा 11वीं एवं 12वीं — कला एवं वाणिज्य',
      desc_en: 'Strong foundation in Humanities, Accountancy, Business Studies, Economics, and career guidance for CUET, Nursing, and competitive exams.',
      desc_hi: 'मानविकी, लेखाशास्त्र, व्यवसाय अध्ययन, अर्थशास्त्र तथा सीयूईटी, नर्सिंग एवं प्रतियोगी परीक्षाओं हेतु करियर मार्गदर्शन।',
    },
  ];

  const documents = lang === 'hi'
    ? [
        'समग्र आईडी (Samagra ID) एवं आधार कार्ड की प्रति',
        'पिछली कक्षा की अंकसूची एवं स्थानांतरण प्रमाण-पत्र (TC)',
        'जाति एवं मूल निवासी प्रमाण-पत्र (यदि लागू हो)',
        'छात्रा का बैंक खाता विवरण एवं पासपोर्ट आकार के 2 फ़ोटो',
      ]
    : [
        'Samagra ID and Aadhaar Card copy',
        'Previous class marksheet and Transfer Certificate (TC)',
        'Caste & Domicile certificate (if applicable)',
        'Student bank passbook copy and 2 passport-size photographs',
      ];

  return (
    <section className="container section">
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <span className="badge badge-info" style={{ marginBottom: '0.5rem' }}>
          {lang === 'hi' ? 'यूडाइस+ कोड: 23040120104 • निःशुल्क शासकीय शिक्षा' : 'UDISE+ Code: 23040120104 • Free Govt. Education'}
        </span>
        <HeadingTag className="section-title">
          {lang === 'hi'
            ? 'प्रवेश प्रक्रिया एवं छात्रा योजनाएं (कक्षा 9–12)'
            : 'Admissions & Girls Welfare Schemes (Classes 9–12)'}
        </HeadingTag>
        <p className="section-subtitle" style={{ marginBottom: '1rem' }}>
          {lang === 'hi'
            ? 'पीएम श्री शासकीय कन्या उच्च विद्यालय डबरा (जिला ग्वालियर, म.प्र.) में सत्र प्रवेश, संकाय चयन एवं राज्य शासन की निःशुल्क योजनाओं की जानकारी।'
            : 'Admission guidelines, academic streams, and free Madhya Pradesh government welfare schemes at PM SHRI Govt Girls High School, Dabra (Gwalior, MP).'}
        </p>

        <div className="grid grid-3" style={{ gap: '1rem' }}>
          {streams.map((s) => (
            <article key={s.title_en} className="notice-item">
              <h2 style={{ margin: '0 0 0.45rem', fontSize: '1.05rem', color: 'var(--primary)' }}>
                {lang === 'hi' ? s.title_hi : s.title_en}
              </h2>
              <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-muted)' }}>
                {lang === 'hi' ? s.desc_hi : s.desc_en}
              </p>
            </article>
          ))}
        </div>
      </div>

      <div className="grid grid-2" style={{ gap: '1.5rem' }}>
        <div className="card">
          <h2 style={{ marginTop: 0, color: 'var(--primary)' }}>
            {lang === 'hi' ? 'प्रवेश हेतु आवश्यक दस्तावेज़' : 'Documents Required for Admission'}
          </h2>
          <ul style={{ margin: 0, paddingLeft: '1.25rem', lineHeight: 1.8 }}>
            {documents.map((doc) => (
              <li key={doc}>{doc}</li>
            ))}
          </ul>
        </div>

        <div className="card">
          <h2 style={{ marginTop: 0, color: 'var(--primary)' }}>
            {lang === 'hi' ? 'छात्रवृत्ति एवं सहायता' : 'Scholarships & Guidance'}
          </h2>
          <p style={{ color: 'var(--text-muted)', marginTop: 0 }}>
            {lang === 'hi'
              ? 'पात्र छात्राओं को निःशुल्क पाठ्य-पुस्तकें, साइकिल योजना, मेधावी छात्रवृत्ति एवं म.प्र. छात्रवृत्ति पोर्टल सहायता विद्यालय द्वारा प्रदान की जाती है।'
              : 'Eligible students receive free NCERT textbooks, Bicycle Scheme support, merit scholarships, and complete MP Scholarship Portal assistance.'}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
            <Link to="/scholarships" className="btn btn-primary btn-sm">
              {lang === 'hi' ? 'छात्रवृत्ति खोजें' : 'Explore Scholarships'}
            </Link>
            <Link to="/contact" className="btn btn-outline btn-sm">
              {lang === 'hi' ? 'विद्यालय से संपर्क करें' : 'Contact School Office'}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
