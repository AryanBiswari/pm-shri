import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { apiRequest } from '../../utils/api';
import '../../styles/chatbot.css';

const QUICK_TOPICS = [
  { key: 'timings', en: 'School Timings', hi: 'विद्यालय समय' },
  { key: 'admissions', en: 'Admissions', hi: 'प्रवेश जानकारी' },
  { key: 'notices', en: 'Latest Notices', hi: 'ताज़ा सूचनाएं' },
  { key: 'scholarships', en: 'Scholarships', hi: 'छात्रवृत्ति' },
  { key: 'faculty', en: 'Principal & Staff', hi: 'प्राचार्य एवं स्टाफ' },
  { key: 'facilities', en: 'Facilities & Labs', hi: 'सुविधाएं व लैब' },
  { key: 'results', en: 'Results & Toppers', hi: 'परीक्षा परिणाम' },
  { key: 'contact', en: 'Contact & Helpline', hi: 'संपर्क व हेल्पलाइन' },
];

const TOPIC_RULES = [
  {
    key: 'greetings',
    keywords: ['hi', 'hello', 'hey', 'namaste', 'namaskar', 'pranam', 'good morning', 'good afternoon', 'नमस्ते', 'नमस्कार', 'हैलो', 'हेलो'],
  },
  {
    key: 'timings',
    keywords: ['time', 'timing', 'timings', 'hour', 'hours', 'open', 'close', 'schedule', 'samay', 'baje', 'office hours', 'समय', 'कब खुलता', 'ऑफिस'],
  },
  {
    key: 'admissions',
    keywords: ['admission', 'admissions', 'admit', 'enroll', 'enrolment', 'join', 'fee', 'fees', 'class 9', 'class 11', 'stream', 'pravesh', 'dakhila', 'प्रवेश', 'दाखिला', 'फीस', 'शुल्क', 'विषय'],
  },
  {
    key: 'notices',
    keywords: ['notice', 'notices', 'circular', 'announcement', 'update', 'holiday', 'exam date', 'suchna', 'chhutti', 'सूचना', 'नोटिस', 'छुट्टी', 'अवकाश', 'परीक्षा'],
  },
  {
    key: 'scholarships',
    keywords: ['scholarship', 'scholarships', 'stipend', 'yojana', 'scheme', 'schemes', 'chhatravritti', 'gauri', 'pratibha', 'laptop', 'cycle', 'छात्रवृत्ति', 'योजना', 'स्कॉलरशिप'],
  },
  {
    key: 'faculty',
    keywords: ['principal', 'teacher', 'teachers', 'staff', 'faculty', 'head', 'dayanand', 'bhargava', 'प्राचार्य', 'शिक्षक', 'स्टाफ', 'अध्यापक', 'टीचर'],
  },
  {
    key: 'facilities',
    keywords: ['facility', 'facilities', 'lab', 'labs', 'computer', 'ict', 'smart class', 'library', 'vocational', 'eco club', 'green', 'infra', 'infrastructure', 'लैब', 'कंप्यूटर', 'सुविधा', 'स्मार्ट क्लास', 'व्यावसायिक'],
  },
  {
    key: 'results',
    keywords: ['result', 'results', 'topper', 'toppers', 'merit', 'score', 'percentage', 'pass rate', 'board', 'parinam', 'परिणाम', 'रिजल्ट', 'टॉपर', 'मेधावी'],
  },
  {
    key: 'udise',
    keywords: ['udise', 'sanstha', 'code', 'established', 'history', 'about', '1962', 'यूडाइस', 'कोड', 'संस्था', 'इतिहास', 'स्थापना'],
  },
  {
    key: 'grievance',
    keywords: ['complaint', 'grievance', 'safety', 'suraksha', 'sujhav', 'feedback', 'suggestion', 'bully', 'help', 'शिकायत', 'सुझाव', 'सुरक्षा', 'सहायता'],
  },
  {
    key: 'epatrika',
    keywords: ['epatrika', 'e-patrika', 'magazine', 'poem', 'essay', 'art', 'submit', 'पत्रिका', 'कविता', 'निबंध', 'चित्र'],
  },
  {
    key: 'contact',
    keywords: ['contact', 'address', 'location', 'map', 'email', 'mail', 'phone', 'helpline', 'number', 'dabra', '1098', '1090', 'संपर्क', 'पता', 'ईमेल', 'हेल्पलाइन', 'कहाँ'],
  },
];

const ASCII_KEYWORD_RE = /^[\x20-\x7E]+$/;

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesKeyword(normalizedQuery, keyword) {
  const kw = keyword.toLowerCase();
  if (ASCII_KEYWORD_RE.test(kw)) {
    const pattern = new RegExp(`\\b${escapeRegExp(kw)}\\b`, 'i');
    return pattern.test(normalizedQuery);
  }
  return normalizedQuery.includes(kw);
}

function detectTopic(query) {
  const normalized = query.toLowerCase().trim();
  if (!normalized) return null;

  for (const rule of TOPIC_RULES) {
    if (rule.keywords.some((kw) => matchesKeyword(normalized, kw))) {
      return rule.key;
    }
  }
  return 'fallback';
}

function getWelcomeMessage(lang) {
  return {
    id: 'welcome',
    sender: 'bot',
    text:
      lang === 'hi'
        ? 'नमस्ते! मैं पीएम श्री शा.क.उ.मा.वि., डबरा का त्वरित सहायता चैटबॉट हूँ।\nनीचे दिए गए बटन चुनें या अपना प्रश्न लिखें (जैसे: विद्यालय समय, प्रवेश, छात्रवृत्ति, ताज़ा सूचनाएं, संपर्क)।'
        : 'Hello! I am the PM SHRI GGHS Dabra quick-help assistant.\nTap a quick topic below or type your question (e.g., timings, admissions, scholarships, notices, contact).',
  };
}

export default function SchoolChatbot({ notices = [], toppers = [], onNavigateTab }) {
  const { lang } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loadingTopic, setLoadingTopic] = useState(false);
  const [messages, setMessages] = useState(() => [getWelcomeMessage(lang)]);
  const [scholarshipsCache, setScholarshipsCache] = useState(null);
  const [staffCache, setStaffCache] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'welcome' ? [getWelcomeMessage(lang)] : prev
    );
  }, [lang]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const buildReply = async (topic) => {
    const isHi = lang === 'hi';

    if (topic === 'greetings') {
      return {
        text: isHi
          ? 'नमस्ते! आप प्रवेश, समय, ताज़ा सूचनाएं, छात्रवृत्ति, स्टाफ या संपर्क के बारे में पूछ सकते हैं।'
          : 'Hello! You can ask me about timings, admissions, latest notices, scholarships, staff, or contact details.',
      };
    }

    if (topic === 'timings') {
      return {
        text: isHi
          ? '🕒 कार्यालयीन / विद्यालय समय:\nसोमवार – शनिवार, प्रातः 10:30 से सायं 4:30 तक।\nसरकारी अवकाशों पर विद्यालय बंद रहता है।'
          : '🕒 School Office Hours:\nMonday – Saturday, 10:30 AM – 4:30 PM.\nClosed on government holidays.',
        actionLabel: isHi ? 'संपर्क पेज देखें' : 'Open Contact Page',
        targetTab: 'contact',
      };
    }

    if (topic === 'admissions') {
      return {
        text: isHi
          ? '🎓 प्रवेश एवं कक्षाएं (बालिकाओं हेतु):\n• कक्षा 9वीं व 10वीं: सामान्य संकाय (A, B, C, D)\n• कक्षा 11वीं व 12वीं: जीव विज्ञान (Bio), गणित (Maths), कला (Arts), वाणिज्य (Commerce)\n• शासकीय विद्यालय होने से प्रवेश प्रक्रिया एवं जानकारी विद्यालय कार्यालय से कार्यालयीन समय में प्राप्त की जा सकती है।'
          : '🎓 Admissions & Classes (Girls School):\n• Class 9th & 10th: General (Sections A, B, C, D)\n• Class 11th & 12th: Bio, Maths, Arts, and Commerce streams\n• Please visit the school office during working hours (Mon–Sat, 10:30 AM – 4:30 PM) with required documents for admission enquiries.',
        actionLabel: isHi ? 'शिक्षा व स्टाफ देखें' : 'View Academics',
        targetTab: 'academics',
      };
    }

    if (topic === 'notices') {
      if (notices.length > 0) {
        const latest = notices.slice(0, 3).map((n, idx) => {
          const title = isHi ? n.title_hi || n.title_en : n.title_en || n.title_hi;
          return `${idx + 1}. ${title}`;
        });
        return {
          text: isHi
            ? `📢 ताज़ा सूचनाएं:\n${latest.join('\n')}`
            : `📢 Latest Notices:\n${latest.join('\n')}`,
          actionLabel: isHi ? 'सभी सूचनाएं देखें' : 'View All Notices',
          targetTab: 'home',
        };
      }
      return {
        text: isHi
          ? 'अभी कोई ताज़ा सूचना लोड नहीं हुई है। कृपया सूचना पटल अनुभाग देखें।'
          : 'Please check the Notice Board section on the Home page for the latest official notices and circulars.',
        actionLabel: isHi ? 'सूचना पटल खोलें' : 'Open Notice Board',
        targetTab: 'home',
      };
    }

    if (topic === 'scholarships') {
      let list = scholarshipsCache;
      if (!list) {
        setLoadingTopic(true);
        try {
          const res = await apiRequest('/api/public/scholarships');
          list = res.scholarships || [];
          setScholarshipsCache(list);
        } catch {
          list = [];
        } finally {
          setLoadingTopic(false);
        }
      }

      if (list.length > 0) {
        const summary = list.slice(0, 3).map((s, idx) => {
          const name = isHi ? s.name_hi || s.name_en : s.name_en || s.name_hi;
          return `${idx + 1}. ${name}`;
        });
        return {
          text: isHi
            ? `🎁 उपलब्ध प्रमुख छात्रवृत्तियाँ:\n${summary.join('\n')}\nपात्रता एवं दस्तावेज़ देखने के लिए छात्रवृत्ति टैब खोलें।`
            : `🎁 Available Scholarships:\n${summary.join('\n')}\nOpen the Scholarships tab to check eligibility & required documents.`,
          actionLabel: isHi ? 'छात्रवृत्ति खोजक खोलें' : 'Open Scholarship Finder',
          targetTab: 'scholarships',
        };
      }

      return {
        text: isHi
          ? 'छात्रवृत्ति योजनाओं और पात्रता की जांच के लिए छात्रवृत्ति अनुभाग खोलें।'
          : 'Open the Scholarships tab to use the MP Scholarship Finder and check eligibility.',
        actionLabel: isHi ? 'छात्रवृत्ति खोलें' : 'Open Scholarships',
        targetTab: 'scholarships',
      };
    }

    if (topic === 'faculty') {
      let staffList = staffCache;
      if (!staffList) {
        setLoadingTopic(true);
        try {
          const res = await apiRequest('/api/public/staff-academics');
          staffList = res.staff || [];
          setStaffCache(staffList);
        } catch {
          staffList = [];
        } finally {
          setLoadingTopic(false);
        }
      }

      const countLine =
        staffList.length > 0
          ? isHi
            ? `\nपोर्टल पर वर्तमान में ${staffList.length} सक्रिय स्टाफ सदस्य सूचीबद्ध हैं।`
            : `\nCurrently ${staffList.length} active staff members are listed on the portal.`
          : '';

      return {
        text: isHi
          ? `👩‍🏫 प्राचार्य: डॉ. दयानंद भार्गव\nसंस्था: पीएम श्री शा.क.उ.मा.वि., डबरा (ग्वालियर)${countLine}`
          : `👩‍🏫 Principal: Dr. Dayanand Bhargava\nSchool: PM SHRI GGHS, Dabra (Gwalior)${countLine}`,
        actionLabel: isHi ? 'स्टाफ सूची देखें' : 'View Staff Directory',
        targetTab: 'academics',
      };
    }

    if (topic === 'facilities') {
      return {
        text: isHi
          ? '🏫 प्रमुख परिसर सुविधाएं:\n• पीएम श्री स्मार्ट इंटरैक्टिव क्लासरूम\n• 24 कंप्यूटर युक्त आईसीटी (ICT) लैब\n• भौतिकी, रसायन एवं जीवविज्ञान प्रयोगशालाएं\n• व्यावसायिक शिक्षा: IT/ITES एवं Beauty & Wellness\n• हरित इको क्लब (92/100 ग्रीन स्कोर — एक पेड़ माँ के नाम)'
          : '🏫 Key Campus Facilities:\n• PM SHRI Smart Interactive Classrooms\n• 24-unit ICT Computer Lab\n• Physics, Chemistry & Biology Laboratories\n• Vocational Trades: IT/ITES & Beauty & Wellness\n• Eco Club (92/100 Green Score — Ek Ped Maa Ke Naam)',
        actionLabel: isHi ? 'परिसर सुविधाएं देखें' : 'Explore Infrastructure',
        targetTab: 'infrastructure',
      };
    }

    if (topic === 'results') {
      const topperLines =
        toppers.length > 0
          ? toppers
              .slice(0, 3)
              .map((tp) => `• ${tp.student_name} (${tp.class_grade}) — ${tp.percentage}%`)
              .join('\n')
          : '';
      return {
        text: isHi
          ? `🏆 एमपी बोर्ड परिणाम: 96.4% उत्तीर्ण दर${topperLines ? `\nमेधावी छात्राएं:\n${topperLines}` : ''}`
          : `🏆 MP Board Result: 96.4% pass rate${topperLines ? `\nToppers:\n${topperLines}` : ''}`,
        actionLabel: isHi ? 'मेधावी सूची देखें' : 'View Toppers & Academics',
        targetTab: 'academics',
      };
    }

    if (topic === 'udise') {
      return {
        text: isHi
          ? 'ℹ️ विद्यालय विवरण:\n• स्थापना वर्ष: 1962\n• UDISE+ कोड: 23040120104\n• संस्था कोड: 141010\n• जिला: ग्वालियर (म.प्र.)'
          : 'ℹ️ School Identity Details:\n• Established: 1962\n• UDISE+ Code: 23040120104\n• Sanstha Code: 141010\n• District: Gwalior, Madhya Pradesh',
        actionLabel: isHi ? 'हमारे बारे में जानें' : 'Open About Us',
        targetTab: 'about',
      };
    }

    if (topic === 'grievance') {
      return {
        text: isHi
          ? '🔒 गोपनीय सुरक्षा एवं सुझाव बॉक्स:\nआप संपर्क पेज से बिना किसी लॉगिन के सीधे प्राचार्य डेस्क को अपनी शिकायत या सुझाव गोपनीय रूप से भेज सकते हैं।\nआपातकालीन हेल्पलाइन: 1098 (चाइल्डलाइन) / 1090 (महिला हेल्पलाइन)'
          : '🔒 Anonymous Suraksha & Sujhav Box:\nYou can submit feedback or safety concerns anonymously to the Principal desk from the Contact page.\nEmergency Helplines: 1098 (Childline) / 1090 (Women Helpline)',
        actionLabel: isHi ? 'सुझाव बॉक्स खोलें' : 'Open Feedback Box',
        targetTab: 'contact',
      };
    }

    if (topic === 'epatrika') {
      return {
        text: isHi
          ? '📝 छात्रा ई-पत्रिका:\nछात्राएं अपनी कविता, चित्र, निबंध या विज्ञान मॉडल होम पेज के प्रतिभा सम्मान अनुभाग से भेज सकती हैं (शिक्षक समीक्षा के बाद प्रकाशित)।'
          : '📝 Student E-Patrika:\nStudents can submit poems, art, essays, or science models for teacher review and publication.',
        actionLabel: isHi ? 'होम पेज देखें' : 'Go to Home',
        targetTab: 'home',
      };
    }

    if (topic === 'contact') {
      return {
        text: isHi
          ? '📍 पता: डबरा, जिला ग्वालियर, मध्य प्रदेश — 475110\n📧 ईमेल: principal@pmshridabra.edu.in\n🕒 समय: सोम – शनि, प्रातः 10:30 – सायं 4:30\n🚨 हेल्पलाइन: 1098 (चाइल्डलाइन) / 1090 (महिला हेल्पलाइन)'
          : '📍 Address: Dabra, District Gwalior, Madhya Pradesh — 475110\n📧 Email: principal@pmshridabra.edu.in\n🕒 Hours: Mon – Sat, 10:30 AM – 4:30 PM\n🚨 Helplines: 1098 (Childline) / 1090 (Women Helpline)',
        actionLabel: isHi ? 'मैप व संपर्क खोलें' : 'View Map & Contact',
        targetTab: 'contact',
      };
    }

    return {
      text: isHi
        ? 'माफ़ कीजिए, मैं इस प्रश्न का सटीक उत्तर नहीं समझ पाया। कृपया नीचे दिए गए त्वरित बटन चुनें या विद्यालय कार्यालय से संपर्क करें:\n📧 principal@pmshridabra.edu.in\n🕒 सोम – शनि, प्रातः 10:30 – सायं 4:30'
        : 'Sorry, I did not find an exact FAQ match for that. Please pick a quick topic below or reach the school office:\n📧 principal@pmshridabra.edu.in\n🕒 Mon – Sat, 10:30 AM – 4:30 PM',
      actionLabel: isHi ? 'संपर्क पेज खोलें' : 'Go to Contact Page',
      targetTab: 'contact',
    };
  };

  const pushConversation = async (userLabel, topicKey) => {
    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: userLabel };
    setMessages((prev) => [...prev, userMsg]);

    const reply = await buildReply(topicKey);
    const botMsg = {
      id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: 'bot',
      ...reply,
    };
    setMessages((prev) => [...prev, botMsg]);
  };

  const handleChipClick = (topic) => {
    const label = lang === 'hi' ? topic.hi : topic.en;
    pushConversation(label, topic.key);
  };

  const handleSend = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    setInput('');
    const detected = detectTopic(trimmed);
    pushConversation(trimmed, detected);
  };

  const handleAction = (tabKey) => {
    if (onNavigateTab && tabKey) {
      onNavigateTab(tabKey);
      setIsOpen(false);
    }
  };

  const handleReset = () => {
    setMessages([getWelcomeMessage(lang)]);
  };

  return (
    <div className="chatbot-root" aria-live="polite">
      {isOpen && (
        <section
          className="chatbot-panel"
          role="dialog"
          aria-label={lang === 'hi' ? 'विद्यालय सहायता चैटबॉट' : 'School Help Chatbot'}
        >
          <header className="chatbot-header">
            <div className="chatbot-header-info">
              <div className="chatbot-avatar" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 10 12 5 2 10l10 5 10-5z" /><path d="M6 12v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" />
                </svg>
              </div>
              <div>
                <div className="chatbot-title">
                  {lang === 'hi' ? 'पीएम श्री सहायता बॉट' : 'PM SHRI Help Bot'}
                </div>
                <div className="chatbot-subtitle">
                  <span className="chatbot-online-dot" aria-hidden="true" />
                  {lang === 'hi' ? 'त्वरित उत्तर • ऑनलाइन' : 'Instant FAQ • Online'}
                </div>
              </div>
            </div>
            <div className="chatbot-header-actions">
              <button
                type="button"
                className="chatbot-icon-btn"
                onClick={handleReset}
                title={lang === 'hi' ? 'चैट रीसेट करें' : 'Reset chat'}
                aria-label={lang === 'hi' ? 'चैट रीसेट करें' : 'Reset chat'}
              >
                ↻
              </button>
              <button
                type="button"
                className="chatbot-icon-btn"
                onClick={() => setIsOpen(false)}
                title={lang === 'hi' ? 'बंद करें' : 'Close'}
                aria-label={lang === 'hi' ? 'चैटबॉट बंद करें' : 'Close chatbot'}
              >
                ✕
              </button>
            </div>
          </header>

          <div className="chatbot-messages">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chatbot-msg ${msg.sender === 'user' ? 'chatbot-msg-user' : 'chatbot-msg-bot'}`}
              >
                <div>{msg.text}</div>
                {msg.sender === 'bot' && msg.targetTab && msg.actionLabel && (
                  <button
                    type="button"
                    className="chatbot-action-btn"
                    onClick={() => handleAction(msg.targetTab)}
                  >
                    {msg.actionLabel} →
                  </button>
                )}
              </div>
            ))}
            {loadingTopic && (
              <div className="chatbot-msg chatbot-msg-bot">
                {lang === 'hi' ? 'जानकारी लाई जा रही है...' : 'Fetching live details...'}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chatbot-chips" role="group" aria-label={lang === 'hi' ? 'त्वरित विषय' : 'Quick topics'}>
            {QUICK_TOPICS.map((topic) => (
              <button
                key={topic.key}
                type="button"
                className="chatbot-chip"
                onClick={() => handleChipClick(topic)}
                disabled={loadingTopic}
              >
                {lang === 'hi' ? topic.hi : topic.en}
              </button>
            ))}
          </div>

          <form className="chatbot-input-row" onSubmit={handleSend}>
            <input
              type="text"
              className="chatbot-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                lang === 'hi' ? 'अपना प्रश्न लिखें...' : 'Ask a question...'
              }
              aria-label={lang === 'hi' ? 'प्रश्न लिखें' : 'Type your question'}
            />
            <button
              type="submit"
              className="chatbot-send-btn"
              disabled={!input.trim() || loadingTopic}
            >
              {lang === 'hi' ? 'भेजें' : 'Send'}
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="chatbot-fab"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={lang === 'hi' ? 'सहायता चैटबॉट खोलें' : 'Open help assistant'}
      >
        <span className="chatbot-fab-icon" aria-hidden="true">
          {isOpen ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          )}
        </span>
        <span className="chatbot-fab-label">{lang === 'hi' ? (isOpen ? 'बंद करें' : 'सहायता') : isOpen ? 'Close' : 'Need Help?'}</span>
      </button>
    </div>
  );
}
