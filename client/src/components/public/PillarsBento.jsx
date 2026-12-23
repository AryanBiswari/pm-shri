import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import Tilt3D from '../common/Tilt3D';

const LAB_CATEGORIES = [
  { key: 'all', icon: '✨', en: 'All Labs', hi: 'सभी लैब' },
  { key: 'digital', icon: '💻', en: 'Digital & ICT', hi: 'डिजिटल एवं आईसीटी' },
  { key: 'stem', icon: '🔬', en: 'STEM & Science', hi: 'विज्ञान एवं STEM' },
  { key: 'vocational', icon: '🛠️', en: 'Vocational & Art', hi: 'व्यावसायिक एवं कला' },
  { key: 'wellness', icon: '🌿', en: 'Green & Wellness', hi: 'हरित एवं सुरक्षा' },
];

const NEP_LABS = [
  {
    id: 'ict',
    category: 'digital',
    icon: '💻',
    image: '/assets/featured/pillar-ict.webp',
    badge_en: 'Classes 9–12 • 24+ PCs',
    badge_hi: 'कक्षा 9–12 • 24+ कंप्यूटर',
    title_en: 'Digital, ICT & Coding Lab',
    title_hi: 'डिजिटल, आईसीटी एवं कोडिंग लैब',
    summary_en: 'Smart interactive boards, high-speed ICT lab & Python coding modules.',
    summary_hi: 'स्मार्ट इंटरैक्टिव बोर्ड, आईसीटी कंप्यूटर लैब एवं पायथन कोडिंग प्रशिक्षण।',
    details_en:
      'Equipped with 24+ computing units, interactive flat panels, MP Vimarsh e-content, and hands-on Python, HTML & office productivity workshops designed for 21st-century digital fluency.',
    details_hi:
      'कक्षा 9वीं से 12वीं की छात्राओं के लिए 24+ कंप्यूटर इकाइयां, इंटरैक्टिव पैनल, एमपी विमर्श ई-सामग्री तथा पायथन, एचटीएमएल व डिजिटल साक्षरता अभ्यास।',
    highlights_en: ['Smart Interactive Panels', 'Python & Digital Literacy', 'MP Vimarsh E-Content'],
    highlights_hi: ['स्मार्ट इंटरैक्टिव पैनल', 'पायथन एवं डिजिटल साक्षरता', 'एमपी विमर्श ई-सामग्री'],
  },
  {
    id: 'chem-physics',
    category: 'stem',
    icon: '🧪',
    image: '/assets/album/lab-titration-2.webp',
    badge_en: 'Hands-On Practicals',
    badge_hi: 'प्रायोगिक शिक्षण',
    title_en: 'Chemistry & Physics Lab',
    title_hi: 'रसायन एवं भौतिकी प्रयोगशाला',
    summary_en: 'Titration, optics, electricity & MP Board experimental learning.',
    summary_hi: 'अनुमापन (Titration), प्रकाशिकी, विद्युत एवं एमपी बोर्ड प्रायोगिक कार्य।',
    details_en:
      'Dedicated apparatus for MP Board practicals, titration setups, solar energy models, science exhibition mentoring, and conceptual Olympiad preparation rooted in inquiry-based learning.',
    details_hi:
      'एमपी बोर्ड प्रायोगिक परीक्षाओं, अनुमापन प्रयोगों, सौर ऊर्जा मॉडल, विज्ञान प्रदर्शनी मार्गदर्शन तथा ओलंपियाड तैयारी हेतु सुसज्जित प्रयोगशालाएं।',
    highlights_en: ['Titration & Chemical Safety', 'Solar & Circuits Kits', 'Science Exhibition Prep'],
    highlights_hi: ['अनुमापन एवं सुरक्षा अभ्यास', 'सौर ऊर्जा व परिपथ किट', 'विज्ञान प्रदर्शनी तैयारी'],
  },
  {
    id: 'bio-lab',
    category: 'stem',
    icon: '🧬',
    image: '/assets/album/bio-lab.webp',
    badge_en: 'Life Sciences',
    badge_hi: 'जीव विज्ञान',
    title_en: 'Biology & Life Science Lab',
    title_hi: 'जीवविज्ञान एवं जीवन विज्ञान लैब',
    summary_en: 'Compound microscopes, specimen study, botany & health science.',
    summary_hi: 'संयुक्त सूक्ष्मदर्शी, नमूना अध्ययन, वनस्पति एवं स्वास्थ्य विज्ञान।',
    details_en:
      'Students observe plant and animal cells under microscopes, study human anatomy models, explore local biodiversity, and build awareness around nutrition and preventive healthcare.',
    details_hi:
      'छात्राएं सूक्ष्मदर्शी से कोशिका संरचना देखती हैं, मानव शरीर रचना मॉडल का अध्ययन करती हैं तथा स्थानीय जैव-विविधता एवं पोषण के प्रति जागरूक बनती हैं।',
    highlights_en: ['Microscopy & Slides', 'Anatomy & Flora Models', 'Nutrition Awareness'],
    highlights_hi: ['सूक्ष्मदर्शी एवं स्लाइड्स', 'मानव रचना एवं पादप मॉडल', 'पोषण जागरूकता'],
  },
  {
    id: 'voc-it',
    category: 'vocational',
    icon: '🖥️',
    image: '/assets/album/visit-it.webp',
    badge_en: 'Vocational Trade',
    badge_hi: 'व्यावसायिक ट्रेड',
    title_en: 'IT / ITES Vocational & Field Lab',
    title_hi: 'आईटी / आईटीईएस व्यावसायिक लैब',
    summary_en: 'Industry exposure visits, data entry, cyber safety & career skills.',
    summary_hi: 'उद्योग भ्रमण, डेटा एंट्री, साइबर सुरक्षा एवं रोजगारपरक कौशल।',
    details_en:
      'Aligned with NEP 2020 vocational integration, students gain real-world exposure through IT industry visits, spreadsheet workflows, resume building, and safe internet citizenship.',
    details_hi:
      'एनईपी 2020 व्यावसायिक शिक्षा के अंतर्गत छात्राएं आईटी भ्रमण, स्प्रेडशीट कार्य, बायोडाटा निर्माण और साइबर सुरक्षा के व्यावहारिक कौशल सीखती हैं।',
    highlights_en: ['Industry Exposure Visits', 'Office & Data Skills', 'Cyber Safety Training'],
    highlights_hi: ['औद्योगिक भ्रमण अनुभव', 'ऑफिस एवं डेटा कौशल', 'साइबर सुरक्षा प्रशिक्षण'],
  },
  {
    id: 'voc-beauty',
    category: 'vocational',
    icon: '💄',
    image: '/assets/album/visit-beauty.webp',
    badge_en: 'Self-Reliance Skill',
    badge_hi: 'आत्मनिर्भर कौशल',
    title_en: 'Beauty & Wellness Skill Lab',
    title_hi: 'ब्यूटी एवं वेलनेस कौशल लैब',
    summary_en: 'Practical vocational workshops promoting hygiene, wellness & entrepreneurship.',
    summary_hi: 'स्वच्छता, वेलनेस एवं उद्यमिता को बढ़ावा देने वाली व्यावसायिक कार्यशालाएं।',
    details_en:
      'Hands-on training in personal grooming, hygiene standards, skin & hair care basics, and small-business entrepreneurship—empowering young women with practical livelihood skills.',
    details_hi:
      'व्यक्तिगत स्वच्छता, त्वचा व केश देखभाल की मूल बातें तथा लघु उद्यमिता का प्रायोगिक प्रशिक्षण, जिससे छात्राएं आत्मनिर्भर बन सकें।',
    highlights_en: ['Hygiene & Grooming', 'Field Exposure Sessions', 'Entrepreneurship Basics'],
    highlights_hi: ['स्वच्छता एवं ग्रूमिंग', 'प्रायोगिक क्षेत्र भ्रमण', 'उद्यमिता के आधार'],
  },
  {
    id: 'art-studio',
    category: 'vocational',
    icon: '🎨',
    image: '/assets/album/art-class.webp',
    badge_en: 'Joyful Learning',
    badge_hi: 'आनंददायी शिक्षा',
    title_en: 'Art, Craft & Culture Studio',
    title_hi: 'कला, शिल्प एवं संस्कृति स्टूडियो',
    summary_en: 'Art-integrated learning through painting, rangoli, folk art & design.',
    summary_hi: 'चित्रकला, रंगोली, लोककला एवं डिज़ाइन द्वारा कला-समेकित शिक्षण।',
    details_en:
      'Integrates Madhya Pradesh folk traditions, creative poster-making, calligraphy, and visual storytelling directly into classroom subjects—building imagination and cultural pride.',
    details_hi:
      'मध्य प्रदेश की लोककला परंपराओं, पोस्टर निर्माण, सुलेख एवं दृश्य कहानी कहने की कला को विषयों से जोड़कर रचनात्मकता और सांस्कृतिक गौरव विकसित किया जाता है।',
    highlights_en: ['Art-Integrated Projects', 'MP Folk Traditions', 'Exhibition & E-Patrika'],
    highlights_hi: ['कला-समेकित प्रोजेक्ट', 'म.प्र. लोककला परंपराएं', 'प्रदर्शनी एवं ई-पत्रिका'],
  },
  {
    id: 'eco-lab',
    category: 'wellness',
    icon: '🌿',
    image: '/assets/album/green-plantation.webp',
    badge_en: '92/100 Green Score',
    badge_hi: '92/100 हरित स्कोर',
    title_en: 'Eco-Club & Green Campus Lab',
    title_hi: 'इको-क्लब एवं हरित परिसर लैब',
    summary_en: 'Ek Ped Maa Ke Naam, plantation drives, composting & sustainability.',
    summary_hi: 'एक पेड़ माँ के नाम, वृक्षारोपण, खाद निर्माण एवं पर्यावरण संरक्षण।',
    details_en:
      'Students actively lead seasonal plantation drives, campus cleanliness audits, plastic-free pledges, and water conservation projects connecting science with climate responsibility.',
    details_hi:
      'छात्राएं मौसमी वृक्षारोपण, परिसर स्वच्छता, प्लास्टिक-मुक्त संकल्प एवं जल संरक्षण अभियानों का नेतृत्व करके पर्यावरण के प्रति जिम्मेदारी निभाती हैं।',
    highlights_en: ['Ek Ped Maa Ke Naam', 'Biodiversity & Flora', 'Zero-Waste Habits'],
    highlights_hi: ['एक पेड़ माँ के नाम', 'जैव-विविधता संरक्षण', 'कचरा-मुक्त आदतें'],
  },
  {
    id: 'safety-health',
    category: 'wellness',
    icon: '🛡️',
    image: '/assets/featured/pillar-safety.webp',
    badge_en: 'Safe Campus • 1098',
    badge_hi: 'सुरक्षित परिसर • 1098',
    title_en: "Girls' Safety & Life Skills Hub",
    title_hi: 'बालिका सुरक्षा एवं जीवन कौशल केंद्र',
    summary_en: 'Surakshit Bachpan, POCSO awareness, self-defense & wellness support.',
    summary_hi: 'सुरक्षित बचपन, पॉक्सो जागरूकता, आत्मरक्षा प्रशिक्षण एवं स्वास्थ्य सहायता।',
    details_en:
      'Campus-wide CCTV monitoring, Surakshit Bachpan & POCSO Act awareness workshops, Rani Lakshmibai self-defense sessions, sanitary pad vending machine & incinerator, and Girls Safety Committee.',
    details_hi:
      'संपूर्ण परिसर में सीसीटीवी कैमरे, सुरक्षित बचपन एवं पॉक्सो जागरूकता कार्यशाला, रानी लक्ष्मीबाई आत्मरक्षा प्रशिक्षण, सेनेटरी पैड वेंडिंग मशीन व बालिका सुरक्षा समिति।',
    highlights_en: ['Self-Defense Workshops', 'POCSO & 1098 Awareness', 'Health & Hygiene Support'],
    highlights_hi: ['आत्मरक्षा कार्यशाला', 'पॉक्सो एवं 1098 जागरूकता', 'स्वास्थ्य एवं स्वच्छता'],
  },
  {
    id: 'sports-ncc',
    category: 'wellness',
    icon: '🏅',
    image: '/assets/album/sports-ground.webp',
    badge_en: 'Fitness & Leadership',
    badge_hi: 'फिटनेस एवं नेतृत्व',
    title_en: 'Sports, Yoga, NCC & Red Cross',
    title_hi: 'खेलकूद, योग, एनसीसी एवं रेड क्रॉस',
    summary_en: 'Athletics, Kho-Kho, Kabaddi, morning Yoga & community leadership.',
    summary_hi: 'एथलेटिक्स, खो-खो, कबड्डी, प्रातःकालीन योग एवं सामुदायिक नेतृत्व।',
    details_en:
      'District and division-level sports coaching, Red Cross & Scout/Guide honors, morning Yoga & mindfulness routines, and team-building tournaments aligned with holistic fitness.',
    details_hi:
      'जिला व संभाग स्तरीय खेल प्रशिक्षण, रेड क्रॉस व स्काउट-गाइड सम्मान, प्रातःकालीन योग तथा समग्र फिटनेस हेतु टीम प्रतियोगिताएं।',
    highlights_en: ['District-Level Athletics', 'Daily Yoga & Wellness', 'Scout/Guide & Red Cross'],
    highlights_hi: ['जिला स्तरीय एथलेटिक्स', 'नियमित योग एवं स्वास्थ्य', 'स्काउट-गाइड व रेड क्रॉस'],
  },
];

const CURRICULAR_STAGES = [
  {
    id: 'foundational',
    years: '5',
    badge_en: 'Ages 3–8 • Pre-School + Class 1–2',
    badge_hi: 'आयु 3–8 वर्ष • पूर्व-प्राथमिक + कक्षा 1–2',
    title_en: 'Foundational Stage',
    title_hi: 'बुनियादी (Foundational) स्तर',
    desc_en:
      'Play-based, activity-led joyful discovery focusing on foundational literacy, numeracy (FLN), curiosity, and socio-emotional habits.',
    desc_hi:
      'खेल एवं गतिविधि आधारित आनंददायी सीखना, जिसमें बुनियादी साक्षरता, संख्यात्मकता (FLN) और जिज्ञासा पर ध्यान दिया जाता है।',
    activeHere: false,
  },
  {
    id: 'preparatory',
    years: '3',
    badge_en: 'Ages 8–11 • Class 3–5',
    badge_hi: 'आयु 8–11 वर्ष • कक्षा 3–5',
    title_en: 'Preparatory Stage',
    title_hi: 'प्रारंभिक (Preparatory) स्तर',
    desc_en:
      'Interactive classrooms, storytelling, light textbooks, and discovery-based exploration across languages, math, science, and arts.',
    desc_hi:
      'संवादात्मक कक्षाएं, कहानी वाचन, भाषा, गणित, विज्ञान एवं कला में खोज-आधारित रोचक अध्ययन।',
    activeHere: false,
  },
  {
    id: 'middle',
    years: '3',
    badge_en: 'Ages 11–14 • Class 6–8',
    badge_hi: 'आयु 11–14 वर्ष • कक्षा 6–8',
    title_en: 'Middle Stage',
    title_hi: 'मध्य (Middle) स्तर',
    desc_en:
      'Experiential learning with subject experts, introduction to coding, vocational crafts, and 10 Bagless Days with local exposure.',
    desc_hi:
      'विषय शिक्षकों के साथ अनुभवात्मक शिक्षण, कोडिंग की शुरुआत, व्यावसायिक शिल्प एवं 10 बस्ता-रहित (Bagless) दिवस।',
    activeHere: false,
  },
  {
    id: 'secondary',
    years: '4',
    badge_en: 'Ages 14–18 • Class 9–12',
    badge_hi: 'आयु 14–18 वर्ष • कक्षा 9–12',
    title_en: 'Secondary Stage',
    title_hi: 'माध्यमिक (Secondary) स्तर',
    desc_en:
      'Critical thinking, deeper STEM labs, vocational trades (IT/ITES, Beauty & Wellness), board readiness, and career guidance right here at PM SHRI GGHS Dabra.',
    desc_hi:
      'गहन चिंतन, आधुनिक STEM लैब, व्यावसायिक ट्रेड (आईटी/आईटीईएस, ब्यूटी एंड वेलनेस), बोर्ड तैयारी एवं करियर मार्गदर्शन — पीएम श्री कन्या उ.मा.वि. डबरा में सक्रिय।',
    activeHere: true,
  },
];

const NEP_PILLARS = [
  {
    icon: '📊',
    title_en: 'Holistic Progress Card',
    title_hi: 'समग्र प्रगति कार्ड (HPC)',
    desc_en: '360° evaluation covering academics, self/peer reflection, projects, and life skills instead of rote exams.',
    desc_hi: 'रटने की बजाय अकादमिक, स्व-मूल्यांकन, प्रोजेक्ट और जीवन कौशल पर आधारित 360° मूल्यांकन।',
  },
  {
    icon: '🎒',
    title_en: '10 Bagless Days',
    title_hi: '10 बस्ता-रहित दिवस',
    desc_en: 'Fun, hands-on days with vocational visits, local artisans, science fairs, and eco-club fieldwork.',
    desc_hi: 'व्यावसायिक भ्रमण, स्थानीय कलाकारों से संवाद, विज्ञान मेला और इको-क्लब गतिविधियों के आनंददायी दिन।',
  },
  {
    icon: '🗣️',
    title_en: 'Bilingual & Indian Roots',
    title_hi: 'द्विभाषी एवं भारतीय ज्ञान',
    desc_en: 'Learning effortlessly in Hindi & English while celebrating Indian Knowledge Systems (IKS) and culture.',
    desc_hi: 'हिंदी और अंग्रेजी में सहज शिक्षण के साथ भारतीय ज्ञान प्रणाली और संस्कृति से जुड़ाव।',
  },
  {
    icon: '🧠',
    title_en: 'Competency & Inquiry',
    title_hi: 'दक्षता एवं जिज्ञासा आधारित',
    desc_en: 'Students learn to ask "Why?" and "How?" through experiments, debates, quizzes, and real-life problem solving.',
    desc_hi: 'प्रयोग, वाद-विवाद, क्विज़ और वास्तविक समस्याओं के समाधान द्वारा "क्यों?" और "कैसे?" सीखने पर ज़ोर।',
  },
  {
    icon: '💼',
    title_en: 'Vocational Readiness',
    title_hi: 'व्यावसायिक दक्षता',
    desc_en: 'Practical exposure in IT/ITES, Beauty & Wellness, and financial & digital literacy for future independence.',
    desc_hi: 'भविष्य की आत्मनिर्भरता हेतु आईटी/आईटीईएस, ब्यूटी एंड वेलनेस तथा डिजिटल-वित्तीय साक्षरता।',
  },
  {
    icon: '🤝',
    title_en: 'Equity, Safety & Values',
    title_hi: 'समानता, सुरक्षा एवं मूल्य',
    desc_en: 'Inclusive, gender-equitable campus nurturing empathy, leadership, green citizenship, and confidence.',
    desc_hi: 'सहानुभूति, नेतृत्व, हरित नागरिकता और आत्मविश्वास को बढ़ावा देने वाला सुरक्षित एवं समावेशी परिसर।',
  },
];

const MINI_CHALLENGES = [
  {
    id: 'code',
    icon: '⚡',
    tag_en: 'ICT Challenge',
    tag_hi: 'आईसीटी चुनौती',
    title_en: 'Code a 5-Line Python Greeting',
    title_hi: '5 लाइन में पायथन शुभकामना लिखें',
    desc_en: 'Ask a classmate’s name and print a custom motivational quote using Python in the computer lab.',
    desc_hi: 'कंप्यूटर लैब में पायथन से किसी सहेली का नाम पूछकर एक प्रेरक संदेश प्रिंट करें।',
  },
  {
    id: 'green',
    icon: '🌱',
    tag_en: 'Eco Challenge',
    tag_hi: 'इको चुनौती',
    title_en: 'Adopt & Track One Sapling',
    title_hi: 'एक पौधा लगाएं और देखभाल करें',
    desc_en: 'Plant a sapling under "Ek Ped Maa Ke Naam", note its weekly growth, and share a photo for E-Patrika.',
    desc_hi: '"एक पेड़ माँ के नाम" के तहत पौधा लगाएं, साप्ताहिक वृद्धि लिखें और ई-पत्रिका के लिए फ़ोटो साझा करें।',
  },
  {
    id: 'art',
    icon: '🖌️',
    tag_en: 'Art Integration',
    tag_hi: 'कला समावेशन',
    title_en: 'Design a 1-Page Science Poster',
    title_hi: '1 पेज का विज्ञान पोस्टर बनाएं',
    desc_en: 'Turn any chapter (Solar System, Cell Structure, or Water Cycle) into a colorful mind-map poster.',
    desc_hi: 'सौरमंडल, कोशिका या जल-चक्र जैसे किसी अध्याय को रंगीन माइंड-मैप पोस्टर में बदलें।',
  },
  {
    id: 'speak',
    icon: '🎤',
    tag_en: 'Communication',
    tag_hi: 'संवाद कौशल',
    title_en: '60-Second Concept Explainer',
    title_hi: '60 सेकंड में अवधारणा समझाएं',
    desc_en: 'Pick one concept from your favourite subject and explain it clearly in 60 seconds during assembly or class.',
    desc_hi: 'अपने पसंदीदा विषय की एक अवधारणा चुनकर कक्षा या प्रार्थना सभा में 60 सेकंड में सरलता से समझाएं।',
  },
];

const NEP_QUIZ = [
  {
    q_en: 'What is the new school curricular structure introduced by NEP 2020?',
    q_hi: 'एनईपी 2020 द्वारा शुरू की गई नई स्कूली शिक्षा संरचना क्या है?',
    options_en: ['10+2', '5+3+3+4', '8+4', '6+3+3'],
    options_hi: ['10+2', '5+3+3+4', '8+4', '6+3+3'],
    answer: 1,
    exp_en: 'NEP 2020 replaces 10+2 with the 5+3+3+4 structure covering ages 3 to 18.',
    exp_hi: 'एनईपी 2020 ने 10+2 के स्थान पर 3 से 18 वर्ष के लिए 5+3+3+4 संरचना लागू की है।',
  },
  {
    q_en: 'How many "Bagless Days" per year does NEP 2020 recommend for experiential learning?',
    q_hi: 'एनईपी 2020 में अनुभवात्मक शिक्षण हेतु प्रति वर्ष कितने "बस्ता-रहित दिवस" (Bagless Days) सुझाए गए हैं?',
    options_en: ['5 days', '10 days', '20 days', '30 days'],
    options_hi: ['5 दिन', '10 दिन', '20 दिन', '30 दिन'],
    answer: 1,
    exp_en: 'At least 10 bagless days encourage hands-on exposure to vocational crafts, science, and arts.',
    exp_hi: 'छात्राओं को व्यावसायिक शिल्प, विज्ञान व कला के व्यावहारिक अनुभव हेतु कम से कम 10 बस्ता-रहित दिवस होते हैं।',
  },
  {
    q_en: 'What does HPC stand for in NEP 2020 student assessment?',
    q_hi: 'एनईपी 2020 मूल्यांकन में HPC का पूर्ण रूप क्या है?',
    options_en: [
      'High Performance Class',
      'Holistic Progress Card',
      'Heavy Project Curriculum',
      'Hindi Proficiency Certificate',
    ],
    options_hi: [
      'हाई परफॉर्मेंस क्लास',
      'समग्र प्रगति कार्ड (Holistic Progress Card)',
      'हैवी प्रोजेक्ट करिकुलम',
      'हिंदी दक्षता प्रमाणपत्र',
    ],
    answer: 1,
    exp_en: 'The Holistic Progress Card tracks cognitive, socio-emotional, and practical growth in 360°.',
    exp_hi: 'समग्र प्रगति कार्ड (HPC) छात्राओं के बौद्धिक, सामाजिक-भावनात्मक और व्यावहारिक विकास का 360° आकलन करता है।',
  },
  {
    q_en: 'Which stage of NEP 2020 covers Classes 9 to 12?',
    q_hi: 'एनईपी 2020 का कौन-सा स्तर कक्षा 9 से 12 को कवर करता है?',
    options_en: ['Foundational Stage', 'Preparatory Stage', 'Middle Stage', 'Secondary Stage'],
    options_hi: ['बुनियादी स्तर', 'प्रारंभिक स्तर', 'मध्य स्तर', 'माध्यमिक (Secondary) स्तर'],
    answer: 3,
    exp_en: 'The 4-year Secondary Stage (Classes 9–12, ages 14–18) focuses on multidisciplinary & vocational depth.',
    exp_hi: '4-वर्षीय माध्यमिक स्तर (कक्षा 9–12) बहुविषयक समझ और व्यावसायिक दक्षता पर केंद्रित है।',
  },
  {
    q_en: 'Which vocational trades are highlighted at PM SHRI GGHS Dabra?',
    q_hi: 'पीएम श्री कन्या उ.मा.वि. डबरा में कौन-से व्यावसायिक ट्रेड संचालित हैं?',
    options_en: [
      'IT/ITES & Beauty and Wellness',
      'Aviation & Marine Engineering',
      'Mining & Metallurgy',
      'Architecture Only',
    ],
    options_hi: [
      'आईटी/आईटीईएस एवं ब्यूटी एंड वेलनेस',
      'विमानन एवं समुद्री अभियांत्रिकी',
      'खनन एवं धातुकर्म',
      'केवल वास्तुकला',
    ],
    answer: 0,
    exp_en: 'Our school integrates IT/ITES and Beauty & Wellness with real field visits and practical training.',
    exp_hi: 'विद्यालय में आईटी/आईटीईएस एवं ब्यूटी एंड वेलनेस के साथ क्षेत्रीय भ्रमण व प्रायोगिक प्रशिक्षण दिया जाता है।',
  },
];

export default function PillarsBento({ asPageHeading = false }) {
  const { lang, pick } = useLanguage();
  const [activeCategory, setActiveCategory] = useState('all');
  const [openId, setOpenId] = useState('ict');
  const [activeStage, setActiveStage] = useState('secondary');

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const HeadingTag = asPageHeading ? 'h1' : 'h2';

  const filteredLabs =
    activeCategory === 'all'
      ? NEP_LABS
      : NEP_LABS.filter((lab) => lab.category === activeCategory);

  const currentStage =
    CURRICULAR_STAGES.find((stage) => stage.id === activeStage) || CURRICULAR_STAGES[3];

  const currentQuestion = NEP_QUIZ[quizIndex];
  const quizOptions = lang === 'hi' ? currentQuestion.options_hi : currentQuestion.options_en;

  const handleSelectAnswer = (optionIdx) => {
    if (selectedOption !== null) return;
    setSelectedOption(optionIdx);
    if (optionIdx === currentQuestion.answer) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizIndex + 1 < NEP_QUIZ.length) {
      setQuizIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setQuizDone(true);
    }
  };

  const handleRestartQuiz = () => {
    setQuizIndex(0);
    setSelectedOption(null);
    setScore(0);
    setQuizDone(false);
  };

  return (
    <section className="container section">
      {/* Engaging NEP 2020 Hero Banner */}
      <div className="nep-hero reveal">
        <div className="nep-hero-content">
          <span className="nep-badge">
            🇮🇳 {lang === 'hi' ? 'एनईपी 2020 आदर्श परिसर • पीएम श्री पहल' : 'NEP 2020 Exemplar Campus • PM SHRI Initiative'}
          </span>
          <HeadingTag className="nep-hero-title">
            {lang === 'hi'
              ? 'एनईपी 2020 लैब एवं अनुभवात्मक शिक्षण केंद्र'
              : 'NEP 2020 Labs & Experiential Learning Hub'}
          </HeadingTag>
          <p className="nep-hero-subtitle">
            {lang === 'hi'
              ? 'रटने से आगे बढ़कर प्रयोग, कोडिंग, व्यावसायिक कौशल, कला और खेलकूद के माध्यम से 21वीं सदी की आत्मनिर्भर बालिकाओं का निर्माण।'
              : 'Moving beyond rote learning into hands-on science, coding, vocational skills, art-integration, and joyful holistic discovery.'}
          </p>
          <div className="nep-kpi-row">
            <div className="nep-kpi">
              <strong>9</strong>
              <span>{lang === 'hi' ? 'आधुनिक लैब व स्टूडियो' : 'Labs & Studios'}</span>
            </div>
            <div className="nep-kpi">
              <strong>24+</strong>
              <span>{lang === 'hi' ? 'आईसीटी कंप्यूटर इकाइयां' : 'ICT Computers'}</span>
            </div>
            <div className="nep-kpi">
              <strong>2</strong>
              <span>{lang === 'hi' ? 'व्यावसायिक ट्रेड' : 'Vocational Trades'}</span>
            </div>
            <div className="nep-kpi">
              <strong>10</strong>
              <span>{lang === 'hi' ? 'बस्ता-रहित दिवस/वर्ष' : 'Bagless Days/Yr'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter + Interactive Lab Grid */}
      <div className="nep-section-head">
        <div>
          <h2 className="section-title" style={{ marginBottom: '0.25rem' }}>
            {lang === 'hi' ? 'हमारी एनईपी 2020 प्रयोगशालाएं और सुविधाएं' : 'Explore Our NEP 2020 Labs & Facilities'}
          </h2>
          <p className="section-subtitle" style={{ marginBottom: 0 }}>
            {lang === 'hi'
              ? 'श्रेणी चुनें और किसी भी लैब कार्ड पर क्लिक करके विस्तृत जानकारी देखें।'
              : 'Filter by category and click any lab card to explore facilities and student outcomes.'}
          </p>
        </div>
      </div>

      <div className="tab-bar nep-filter-bar" role="tablist" aria-label="Filter NEP 2020 labs">
        {LAB_CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            type="button"
            role="tab"
            aria-selected={activeCategory === cat.key}
            className={`tab-btn ${activeCategory === cat.key ? 'active' : ''}`}
            onClick={() => {
              setActiveCategory(cat.key);
              const firstMatch =
                cat.key === 'all' ? NEP_LABS[0] : NEP_LABS.find((l) => l.category === cat.key);
              if (firstMatch) setOpenId(firstMatch.id);
            }}
          >
            <span aria-hidden="true" style={{ marginRight: '0.3rem' }}>{cat.icon}</span>
            {lang === 'hi' ? cat.hi : cat.en}
          </button>
        ))}
      </div>

      <div className="nep-labs-grid">
        {filteredLabs.map((lab) => {
          const isOpen = openId === lab.id;
          const highlights = lang === 'hi' ? lab.highlights_hi : lab.highlights_en;
          return (
            <Tilt3D
              key={lab.id}
              className={`card nep-lab-card ${isOpen ? 'is-open' : ''}`}
              maxTilt={4}
              scale={1.012}
              role="button"
              tabIndex={0}
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : lab.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setOpenId(isOpen ? null : lab.id);
                }
              }}
            >
              <div className="nep-lab-media">
                <img src={lab.image} alt={pick(lab, 'title')} loading="lazy" />
                <span className="nep-lab-badge">{pick(lab, 'badge')}</span>
              </div>

              <div className="nep-lab-body">
                <div className="bento-header">
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.7rem' }}>
                    <span className="bento-icon-wrap" aria-hidden="true">
                      {lab.icon}
                    </span>
                    <div>
                      <strong className="nep-lab-title">{pick(lab, 'title')}</strong>
                      <div className="nep-lab-summary">{pick(lab, 'summary')}</div>
                    </div>
                  </div>
                  <span className="bento-toggle" aria-hidden="true">
                    {isOpen ? '−' : '+'}
                  </span>
                </div>

                {isOpen && (
                  <div className="bento-details">
                    <p style={{ margin: '0 0 0.75rem' }}>{pick(lab, 'details')}</p>
                    <div className="nep-tag-list">
                      {highlights.map((tag) => (
                        <span key={tag} className="nep-chip">
                          ✓ {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Tilt3D>
          );
        })}
      </div>

      {/* 5+3+3+4 Interactive Structure Explorer */}
      <div className="card nep-block reveal">
        <div className="nep-block-header">
          <span className="badge badge-info">
            {lang === 'hi' ? 'इंटरैक्टिव मॉडल' : 'Interactive Framework'}
          </span>
          <h2 className="section-title" style={{ marginTop: '0.45rem', marginBottom: '0.35rem' }}>
            {lang === 'hi' ? 'एनईपी 2020 की 5+3+3+4 संरचना को समझें' : 'Understand the 5+3+3+4 NEP 2020 Structure'}
          </h2>
          <p className="section-subtitle" style={{ marginBottom: 0 }}>
            {lang === 'hi'
              ? 'प्रत्येक चरण पर क्लिक करके जानें कि शिक्षा किस प्रकार आनंददायी और कौशल-आधारित बनती है।'
              : 'Click any stage below to see how learning evolves from playful discovery to career readiness.'}
          </p>
        </div>

        <div className="nep-stage-stepper" role="tablist" aria-label="NEP 2020 5+3+3+4 stages">
          {CURRICULAR_STAGES.map((stage, idx) => (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={activeStage === stage.id}
              className={`nep-stage-btn ${activeStage === stage.id ? 'active' : ''} ${stage.activeHere ? 'is-here' : ''}`}
              onClick={() => setActiveStage(stage.id)}
            >
              <span className="nep-stage-num">{stage.years} {lang === 'hi' ? 'वर्ष' : 'Yrs'}</span>
              <span className="nep-stage-name">
                {idx + 1}. {lang === 'hi' ? stage.title_hi.split(' ')[0] : stage.title_en.split(' ')[0]}
              </span>
              {stage.activeHere && (
                <span className="nep-here-dot">
                  {lang === 'hi' ? 'हमारे यहाँ सक्रिय' : 'Active Here'}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="nep-stage-detail">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span className="badge badge-warning">{pick(currentStage, 'badge')}</span>
            {currentStage.activeHere && (
              <span className="badge badge-success">
                ✓ {lang === 'hi' ? 'पीएम श्री कन्या उ.मा.वि. डबरा में संचालित' : 'Offered at PM SHRI GGHS Dabra'}
              </span>
            )}
          </div>
          <h3 style={{ margin: '0 0 0.45rem', color: 'var(--primary)', fontFamily: 'var(--font-display)' }}>
            {pick(currentStage, 'title')}
          </h3>
          <p style={{ margin: 0, color: 'var(--text-muted)', lineHeight: 1.65 }}>
            {pick(currentStage, 'desc')}
          </p>
        </div>
      </div>

      {/* 6 Core Pillars of NEP 2020 */}
      <div className="nep-section-head">
        <h2 className="section-title" style={{ marginBottom: '0.25rem' }}>
          {lang === 'hi' ? 'एनईपी 2020 के 6 प्रमुख स्तंभ' : '6 Core Pillars of NEP 2020 in Action'}
        </h2>
        <p className="section-subtitle" style={{ marginBottom: 0 }}>
          {lang === 'hi'
            ? 'विद्यालय की दिनचर्या में आधुनिक शिक्षा नीति के प्रमुख सिद्धांत।'
            : 'How national education reforms come alive in our classrooms every single day.'}
        </p>
      </div>

      <div className="nep-pillars-grid">
        {NEP_PILLARS.map((item) => (
          <article key={item.title_en} className="card nep-pillar-card reveal">
            <div className="nep-pillar-icon" aria-hidden="true">{item.icon}</div>
            <h3 className="nep-pillar-title">{pick(item, 'title')}</h3>
            <p className="nep-pillar-desc">{pick(item, 'desc')}</p>
          </article>
        ))}
      </div>

      {/* Engaging Weekly Student Challenges + Interactive Quiz */}
      <div className="nep-interactive-split">
        <div className="card nep-challenges-card reveal">
          <span className="badge badge-warning" style={{ marginBottom: '0.5rem' }}>
            🚀 {lang === 'hi' ? 'छात्रा गतिविधि कोना' : 'Student Activity Corner'}
          </span>
          <h2 className="section-title" style={{ fontSize: '1.35rem', marginBottom: '0.3rem' }}>
            {lang === 'hi' ? 'इस सप्ताह की 4 रोचक चुनौतियां' : '4 Weekly NEP Mini-Challenges'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginTop: 0, marginBottom: '1rem' }}>
            {lang === 'hi'
              ? 'खुद करके सीखें — प्रयोग, रचनात्मकता और संवाद से हर सप्ताह कुछ नया आज़माएं।'
              : 'Try one hands-on activity this week and showcase your work in class or E-Patrika.'}
          </p>

          <div className="nep-challenge-list">
            {MINI_CHALLENGES.map((ch) => (
              <div key={ch.id} className="nep-challenge-item">
                <span className="nep-challenge-icon" aria-hidden="true">{ch.icon}</span>
                <div>
                  <span className="nep-challenge-tag">{pick(ch, 'tag')}</span>
                  <strong className="nep-challenge-title">{pick(ch, 'title')}</strong>
                  <p className="nep-challenge-desc">{pick(ch, 'desc')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Mini-Quiz */}
        <div className="card nep-quiz-card reveal">
          <div className="nep-quiz-top">
            <span className="badge badge-info">
              🎯 {lang === 'hi' ? 'रोचक क्विज़' : 'Quick Quiz'}
            </span>
            <span className="nep-quiz-score">
              {lang === 'hi' ? 'स्कोर' : 'Score'}: <strong>{score}/{NEP_QUIZ.length}</strong>
            </span>
          </div>

          <h2 className="section-title" style={{ fontSize: '1.35rem', margin: '0.55rem 0 0.25rem' }}>
            {lang === 'hi' ? 'अपना एनईपी 2020 ज्ञान परखें!' : 'Test Your NEP 2020 Knowledge!'}
          </h2>

          {!quizDone ? (
            <>
              <div className="nep-quiz-progress" aria-hidden="true">
                <div
                  className="nep-quiz-progress-fill"
                  style={{ width: `${((quizIndex + 1) / NEP_QUIZ.length) * 100}%` }}
                />
              </div>

              <p className="nep-quiz-counter">
                {lang === 'hi'
                  ? `प्रश्न ${quizIndex + 1} / ${NEP_QUIZ.length}`
                  : `Question ${quizIndex + 1} of ${NEP_QUIZ.length}`}
              </p>

              <p className="nep-quiz-question">
                {lang === 'hi' ? currentQuestion.q_hi : currentQuestion.q_en}
              </p>

              <div className="nep-quiz-options">
                {quizOptions.map((opt, idx) => {
                  let stateClass = '';
                  if (selectedOption !== null) {
                    if (idx === currentQuestion.answer) stateClass = 'is-correct';
                    else if (idx === selectedOption) stateClass = 'is-wrong';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      className={`nep-quiz-opt ${stateClass}`}
                      onClick={() => handleSelectAnswer(idx)}
                      disabled={selectedOption !== null}
                    >
                      <span className="nep-opt-letter">{String.fromCharCode(65 + idx)}</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div
                  className={`nep-quiz-feedback ${
                    selectedOption === currentQuestion.answer ? 'is-correct' : 'is-wrong'
                  }`}
                >
                  <strong>
                    {selectedOption === currentQuestion.answer
                      ? lang === 'hi'
                        ? '🎉 बिल्कुल सही जवाब!'
                        : '🎉 Spot on!'
                      : lang === 'hi'
                        ? '💡 कोई बात नहीं, यह रहा सही उत्तर:'
                        : '💡 Good try! Here’s why:'}
                  </strong>
                  <p style={{ margin: '0.3rem 0 0' }}>
                    {lang === 'hi' ? currentQuestion.exp_hi : currentQuestion.exp_en}
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ marginTop: '0.75rem' }}
                    onClick={handleNextQuestion}
                  >
                    {quizIndex + 1 < NEP_QUIZ.length
                      ? lang === 'hi'
                        ? 'अगला प्रश्न →'
                        : 'Next Question →'
                      : lang === 'hi'
                        ? 'परिणाम देखें 🏆'
                        : 'See Result 🏆'}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="nep-quiz-result">
              <div className="nep-result-emoji" aria-hidden="true">
                {score >= 4 ? '🏆' : score >= 2 ? '🌟' : '📚'}
              </div>
              <h3 style={{ margin: '0.25rem 0', color: 'var(--primary)', fontFamily: 'var(--font-display)' }}>
                {score >= 4
                  ? lang === 'hi'
                    ? 'एनईपी 2020 चैंपियन!'
                    : 'NEP 2020 Champion!'
                  : score >= 2
                    ? lang === 'hi'
                      ? 'बहुत अच्छा प्रयास!'
                      : 'Great Effort!'
                    : lang === 'hi'
                      ? 'सीखते रहें और फिर प्रयास करें!'
                      : 'Keep Exploring & Try Again!'}
              </h3>
              <p style={{ color: 'var(--text-muted)', margin: '0.35rem 0 1rem' }}>
                {lang === 'hi'
                  ? `आपने ${NEP_QUIZ.length} में से ${score} प्रश्नों के सही उत्तर दिए।`
                  : `You scored ${score} out of ${NEP_QUIZ.length} on the NEP 2020 quick quiz.`}
              </p>
              <button type="button" className="btn btn-primary btn-sm" onClick={handleRestartQuiz}>
                🔄 {lang === 'hi' ? 'क्विज़ दोबारा खेलें' : 'Play Again'}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
