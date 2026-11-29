import type {
  CareerBridgeResponse,
  DoctorPrepResponse,
  LanguageCode,
  ScamShieldResponse,
} from '../../shared/types';
import { evaluateScamHeuristics } from '../services/safetyGuardrail';

export function buildDoctorPrepFallback(
  query: string,
  language: LanguageCode,
  urgentRedFlag: boolean,
  guardrailTriggered: boolean,
  guardrailReason: string
): DoctorPrepResponse {
  if (urgentRedFlag) {
    if (language === 'mr') {
      return {
        guardrail_triggered: true,
        guardrail_reason: guardrailReason,
        urgent_red_flag: true,
        urgent_action_message:
          'लगेच मदत घ्या: तुम्ही सांगितलेली लक्षणे गंभीर असू शकतात. कृपया आत्ताच 112 (अ‍ॅम्ब्युलन्स/पोलीस), 104 (आरोग्य मदत) किंवा 181 (महिला मदत) वर कॉल करा किंवा जवळच्या सरकारी PHC / दवाखान्यात जा.',
        non_diagnostic_notice:
          'सखी उडान आजार ठरवत नाही किंवा तातडीचा उपचार करत नाही. कृपया लगेच डॉक्टरकडे जा.',
        topic_title: 'लगेच डॉक्टर किंवा अ‍ॅम्ब्युलन्सची मदत घ्या',
        plain_language_explainer: [
          'खूप जास्त रक्तस्त्राव, छातीत दुखणे, चक्कर येऊन पडणे किंवा बाळंतपणानंतर जास्त ताप येणे यासाठी लगेच डॉक्टरांनी तपासणे गरजेचे असते.',
          'एकटे राहू नका — घरातील व्यक्ती किंवा आशा ताईंना लगेच सोबत घ्या.',
        ],
        questions_for_doctor: [
          'ही लक्षणे किती वेळापासून सुरू आहेत ते डॉक्टरांना सांगा.',
          'सध्या चालू असलेल्या गोळ्या किंवा अलीकडच्या बाळंतपणाची माहिती द्या.',
        ],
        what_to_note_before_visit: [
          'त्रास कधी सुरू झाला ती वेळ',
          'MCP कार्ड / जुना तपासणी कागद (हाताशी असल्यास, पण उशीर करू नका)',
        ],
        recommended_service_category: 'helpline',
        source_mode: 'fallback',
      };
    }

    if (language === 'hi') {
      return {
        guardrail_triggered: true,
        guardrail_reason: guardrailReason,
        urgent_red_flag: true,
        urgent_action_message:
          'तुरंत मदद लें: आपके बताए लक्षण गंभीर हो सकते हैं। कृपया अभी 112 (एम्बुलेंस/पुलिस), 104 (स्वास्थ्य मदद) या 181 (महिला हेल्पलाइन) पर कॉल करें या नजदीकी PHC/अस्पताल जाएं।',
        non_diagnostic_notice:
          'सखी उड़ान बीमारी तय नहीं करता और न ही इमरजेंसी इलाज करता है। तुरंत डॉक्टर से मिलें।',
        topic_title: 'तुरंत इमरजेंसी मदद लें',
        plain_language_explainer: [
          'ज्यादा खून आना, सीने में दर्द, बेहोशी या डिलीवरी के बाद तेज बुखार होने पर तुरंत अस्पताल जाना जरूरी है।',
          'अकेले न रहें — घर के किसी सदस्य या आशा दीदी को तुरंत बुलाएं।',
        ],
        questions_for_doctor: [
          'लक्षण कब शुरू हुए और कितने तेज हैं, डॉक्टर को तुरंत बताएं।',
          'हाल की डिलीवरी या चल रही दवाओं की जानकारी दें।',
        ],
        what_to_note_before_visit: [
          'परेशानी शुरू होने का समय',
          'यदि पास हो तो MCP कार्ड या पिछला पर्चा (देरी न करें)',
        ],
        recommended_service_category: 'helpline',
        source_mode: 'fallback',
      };
    }

    return {
      guardrail_triggered: true,
      guardrail_reason: guardrailReason,
      urgent_red_flag: true,
      urgent_action_message:
        'URGENT: These warning signs need immediate human medical or safety help. Call 112 (Emergency/Ambulance), 104 (Health Helpline), 181 (Women Helpline), or 14416 (Tele-MANAS) right now, or go to the nearest PHC / emergency hospital.',
      non_diagnostic_notice:
        'Sakhi Udaan does not diagnose or handle emergencies. Please contact emergency services immediately.',
      topic_title: 'Immediate Emergency Action Required',
      plain_language_explainer: [
        'Symptoms like heavy bleeding, chest pain, fainting, high fever in pregnancy/postpartum, or physical danger require urgent in-person care.',
        'Alert a trusted family member, neighbor, or ASHA worker immediately so you are not alone.',
      ],
      questions_for_doctor: [
        'Share the exact time the warning symptoms started.',
        'Tell the emergency clinician about recent delivery, pregnancy stage, or current medicines.',
      ],
      what_to_note_before_visit: [
        'Exact onset time of symptoms',
        'MCP Card or latest prescription (only if within reach — do not delay care)',
      ],
      recommended_service_category: 'helpline',
      source_mode: 'fallback',
    };
  }

  if (language === 'mr') {
    return {
      guardrail_triggered: guardrailTriggered,
      guardrail_reason: guardrailTriggered
        ? 'सखी उडान कधीही आजार ठरवत नाही, धोका मोजत नाही किंवा गोळ्या सुचवत नाही. त्याऐवजी आम्ही खऱ्या डॉक्टरांना विचारण्यासाठी सोपे प्रश्न तयार केले आहेत.'
        : '',
      urgent_red_flag: false,
      urgent_action_message: '',
      non_diagnostic_notice:
        'फक्त माहिती आणि डॉक्टर भेटीच्या तयारीसाठी. आजार ठरवणे आणि गोळ्या देणे हे फक्त रजिस्टर्ड डॉक्टरच करू शकतात.',
      topic_title: guardrailTriggered
        ? 'डॉक्टरांना विचारण्यासाठी सुरक्षित प्रश्न यादी'
        : 'डॉक्टर भेटीची तयारी (सोप्या मराठीत)',
      plain_language_explainer: [
        `तुमच्या प्रश्नानुसार ("${query.slice(0, 90)}"), प्रत्यक्ष तपासणी किंवा रजिस्टर्ड डॉक्टरांशी बोलूनच योग्य कारण आणि उपचार ठरवता येतात.`,
        'भेटीपूर्वी त्रास कधी सुरू झाला, किती वेळा जाणवतो आणि कोणत्या गोळ्या चालू आहेत हे लिहून ठेवल्यास डॉक्टरांना अचूक सल्ला देणे सोपे जाते.',
        'डॉक्टरांनी औषध लिहून दिल्यानंतर PMBJP जन औषधी केंद्रात त्याच घटकाचे स्वस्त जेनेरिक औषध आहे का ते फार्मासिस्टला नक्की विचारा.',
      ],
      questions_for_doctor: [
        'माझ्या या त्रासामागचे खरे कारण समजण्यासाठी कोणती साधी तपासणी करावी का?',
        'कोणती लक्षणे वाढल्यास मी लगेच पुन्हा तपासणीसाठी यावे?',
        'तुम्ही लिहिलेले औषध PHC मध्ये मोफत किंवा जन औषधी दुकानात जेनेरिक स्वरूपात मिळेल का?',
        'रोजच्या जेवणात, पाण्यात आणि विश्रांतीमध्ये मी काय काळजी घ्यावी?',
        'पुढची तपासणी (Follow-up) किती दिवसांनी करावी?',
      ],
      what_to_note_before_visit: [
        'त्रास कधीपासून सुरू झाला आणि दिवसाच्या कोणत्या वेळी जास्त जाणवतो',
        'सध्या घेत असलेल्या सर्व गोळ्यांची किंवा टॉनिकची नावे (किंवा पाकीट सोबत ठेवा)',
        'मागील रक्त तपासणी / हिमोग्लोबिन रिपोर्ट किंवा MCP कार्ड',
      ],
      recommended_service_category: guardrailTriggered ? 'verified_doctor' : 'clinic_aam',
      source_mode: 'fallback',
    };
  }

  if (language === 'hi') {
    return {
      guardrail_triggered: guardrailTriggered,
      guardrail_reason: guardrailTriggered
        ? 'सखी उड़ान कभी बीमारी तय नहीं करता, खतरा स्कोर नहीं दिखाता और न ही दवा सुझाता है। हमने असली डॉक्टर से पूछने के लिए आपके सुरक्षित सवाल तैयार कर दिए हैं।'
        : '',
      urgent_red_flag: false,
      urgent_action_message: '',
      non_diagnostic_notice:
        'केवल सेहत जानकारी और डॉक्टर से मिलने की तैयारी के लिए। जांच और दवा केवल रजिस्टर्ड डॉक्टर ही बता सकते हैं।',
      topic_title: guardrailTriggered
        ? 'असली डॉक्टर से पूछने के सुरक्षित सवाल'
        : 'डॉक्टर भेंट की तैयारी',
      plain_language_explainer: [
        `आपकी बात ("${query.slice(0, 90)}") के लिए सही कारण और सुरक्षित इलाज केवल रजिस्टर्ड डॉक्टर की जांच के बाद ही तय हो सकता है।`,
        'डॉक्टर से मिलने से पहले परेशानी कब शुरू हुई, समय और चल रही दवाओं के छोटे नोट लिखकर ले जाने से बहुत मदद मिलती है।',
        'यदि डॉक्टर कोई दवा लिखें, तो दुकानदार से पूछें कि क्या वही सॉल्ट जन औषधि केंद्र या PHC में सस्ता/मुफ़्त मिलेगा।',
      ],
      questions_for_doctor: [
        'इस परेशानी का सही कारण जानने के लिए क्या किसी साधारण जांच (जैसे हीमोग्लोबिन) की जरूरत है?',
        'किन संकेतों के दिखने पर मुझे तुरंत दोबारा दिखाना चाहिए?',
        'क्या यह लिखी हुई दवा जन औषधि केंद्र में जेनेरिक रूप में या PHC में मुफ़्त मिल सकती है?',
        'घर पर खान-पान, पानी और आराम में मुझे क्या ध्यान रखना चाहिए?',
        'अगली जांच कितने दिनों बाद करानी होगी?',
      ],
      what_to_note_before_visit: [
        'परेशानी कब शुरू हुई और किस समय ज्यादा महसूस होती है',
        'अभी चल रही किसी भी गोली या टॉनिक का पैकेट साथ रखें',
        'पिछली जांच रिपोर्ट या MCP कार्ड (यदि पास हो)',
      ],
      recommended_service_category: guardrailTriggered ? 'verified_doctor' : 'clinic_aam',
      source_mode: 'fallback',
    };
  }

  return {
    guardrail_triggered: guardrailTriggered,
    guardrail_reason: guardrailTriggered
      ? 'Sakhi Udaan is strictly non-diagnostic: we never diagnose conditions, calculate disease risk scores, scan prescriptions, or recommend tablets. Instead, here is a clear question sheet to take straight to a verified human doctor.'
      : '',
    urgent_red_flag: false,
    urgent_action_message: '',
    non_diagnostic_notice:
      'For health education and doctor-visit preparation only. Only a qualified, NMC-registered doctor can diagnose or prescribe.',
    topic_title: guardrailTriggered
      ? 'Non-Diagnostic Redirect: Questions for a Verified Doctor'
      : 'Your Doctor Visit Preparation Brief',
    plain_language_explainer: [
      `Regarding your note ("${query.slice(0, 95)}"), an in-person check at your PHC / Ayushman Arogya Mandir or a verified teleconsultation is the safest way to get clear answers.`,
      'Writing down when changes started, how they affect your daily energy, and any current supplements helps the clinician listen better in a short OPD visit.',
      'If a doctor prescribes a medicine, you can verify its generic salt and ~80% PMBJP Jan Aushadhi savings inside Sakhi Udaan without ever changing dosage on your own.',
    ],
    questions_for_doctor: [
      'What basic check or lab test (such as Hemoglobin or blood pressure) would help clarify what is going on?',
      'Which warning signs mean I should return to the clinic or call 104 / 112 sooner?',
      'If you prescribe a medicine, is the exact generic salt available free at the PHC or at a PMBJP Jan Aushadhi Kendra?',
      'What everyday nutrition, hydration, or rest steps are safe for my current life stage?',
      'When should I schedule my next follow-up check?',
    ],
    what_to_note_before_visit: [
      'When you first noticed the discomfort and whether it happens at a specific time of day',
      'Names or blister strips of any tablets, iron/calcium supplements, or home remedies currently used',
      'Your MCP Card, previous lab slips, and any questions saved in your private Care Vault',
    ],
    recommended_service_category: guardrailTriggered ? 'verified_doctor' : 'clinic_aam',
    source_mode: 'fallback',
  };
}

export function buildCareerBridgeFallback(
  spokenSummary: string,
  skills: string[],
  dailyFreeHours: number,
  deviceAccess: 'shared_phone' | 'personal_phone' | 'laptop',
  language: LanguageCode
): CareerBridgeResponse {
  const skillList =
    skills.length > 0
      ? skills
      : ['Household Budgeting', 'Local Craft / Food Processing', 'Marathi & Hindi Communication'];
  const deviceLabel =
    deviceAccess === 'shared_phone'
      ? 'shared family phone (offline-friendly steps)'
      : deviceAccess === 'laptop'
        ? 'laptop & smartphone'
        : 'personal smartphone';

  if (language === 'mr') {
    return {
      headline_encouragement: `तुमचे कौशल्य आणि दिवसाचे ${dailyFreeHours} तास सुरक्षित स्थानिक कमाईसाठी पुरेसे आहेत.`,
      kaam_parichay_summary: `काम परिचय सारांश: ${spokenSummary.slice(0, 180)} | मुख्य कौशल्ये: ${skillList.join(', ')} | मोकळा वेळ: दिवसातून ${dailyFreeHours} तास.`,
      transferable_strengths: [
        'घरगुती खर्च, हिशोब आणि वेळेचे अचूक नियोजन',
        `स्थानिक कामासाठी थेट उपयोगी कौशल्ये: ${skillList.slice(0, 3).join(', ')}`,
        'विश्वासार्हता आणि मराठी/हिंदी भाषेतील स्पष्ट संवाद',
      ],
      formal_resume_bullets: [
        `दररोज ${dailyFreeHours} तास मोकळ्या वेळेत स्थानिक गट किंवा दिवसाच्या कामात नियमित सहभाग.`,
        `${skillList.slice(0, 2).join(' आणि ')} या कामाचा प्रत्यक्ष अनुभव आणि चांगली गुणवत्ता राखणे.`,
        'रोजच्या नोंदी, ग्राहक संवाद आणि बचत गटाचा हिशोब सांभाळणे.',
      ],
      recommended_roles: [
        {
          role_title: 'उमेद बचत गट / महिला खाऊ व मसाला गट सदस्य',
          why_it_fits: 'गावाजवळ दिवसाची सोयीस्कर वेळ आणि शून्य नोंदणी फी.',
          flexibility_type: `दररोज ${Math.max(2, dailyFreeHours)}–5 तास (दिवसाची पाळी)`,
        },
        {
          role_title: 'स्थानिक दवाखाना रिसेप्शन / नोंदणी सहाय्यक',
          why_it_fits: 'जवळच्या पाळणाघरापासून (Palna Crèche) 1 किमी आत सुरक्षित दिवसाचे काम.',
          flexibility_type: 'सकाळी 9 ते दुपारी 3 (दिवसाचे काम)',
        },
      ],
      thirty_day_steps: [
        {
          week: 'आठवडा 1',
          focus: 'कागदपत्रे व बचत गट संपर्क',
          action: 'आधार, बँक पासबुक तयार ठेवा आणि गावातील उमेद बचत गट किंवा RSETI केंद्राशी बोला.',
        },
        {
          week: 'आठवडा 2',
          focus: 'काम परिचय शेअर करा',
          action: 'हा 1-पानी काम परिचय जवळच्या सहकारी गट व तपासलेल्या स्थानिक नियोक्त्यांना पाठवा.',
        },
        {
          week: 'आठवडा 3',
          focus: 'पाळणाघर व प्रवास हिशोब',
          action: 'जवळचे पाळणाघर / अंगणवाडी तपासून हातात राहणारी बचत (Net Take-Home) मोजा.',
        },
        {
          week: 'आठवडा 4',
          focus: 'ताईंशी चर्चा व पहिली कमाई',
          action: 'सखी उडान महिला मार्गदर्शकाशी 15 मिनिटे ऑडिओ सल्ला घ्या आणि कामाची सुरुवात करा.',
        },
      ],
      matched_scheme_tags: ['MSRLM Umed Bachat Gat', 'Bank / Krishi Sakhi', 'RSETI Free Training', 'Ahilya Women Startup'],
      source_mode: 'fallback',
    };
  }

  if (language === 'hi') {
    return {
      headline_encouragement: `आपका अनुभव और रोज़ के ${dailyFreeHours} घंटे सुरक्षित स्थानीय कमाई शुरू करने के लिए मजबूत आधार हैं।`,
      kaam_parichay_summary: `काम परिचय: ${spokenSummary.slice(0, 180)} | मुख्य हुनर: ${skillList.join(', ')} | समय: रोज़ ${dailyFreeHours} घंटे।`,
      transferable_strengths: [
        'घर के खर्च, हिसाब-किताब और समय संभालने का पक्का अनुभव',
        `सीधे काम आने वाले हुनर: ${skillList.slice(0, 3).join(', ')}`,
        'भरोसेमंद काम और स्थानीय भाषाओं में साफ बातचीत',
      ],
      formal_resume_bullets: [
        `रोज़ ${dailyFreeHours} घंटे नियमित रूप से स्थानीय या घर से काम करने का अनुभव।`,
        `${skillList.slice(0, 2).join(' और ')} में साफ काम और समय पर डिलीवरी का अनुभव।`,
        'रोज़ का रजिस्टर, ग्राहकों से बातचीत और बचत गट (SHG) समन्वय।',
      ],
      recommended_roles: [
        {
          role_title: 'उमेद बचत गट / महिला नाश्ता व मसाला समूह सदस्य',
          why_it_fits: 'गाँव के पास दिन का आसान समय और कोई फीस नहीं।',
          flexibility_type: `रोज़ ${Math.max(2, dailyFreeHours)}–5 घंटे (दिन की शिफ्ट)`,
        },
        {
          role_title: 'स्थानीय क्लिनिक रिसेप्शन व रजिस्टर सहायक',
          why_it_fits: 'पालना घर के पास सुरक्षित दिन का काम।',
          flexibility_type: 'सुबह 9 से दोपहर 3 बजे',
        },
      ],
      thirty_day_steps: [
        {
          week: 'सप्ताह 1',
          focus: 'कागज़ात और बचत गट जुड़ाव',
          action: 'आधार और बैंक पासबुक तैयार रखें; गाँव के उमेद बचत गट या RSETI केंद्र से जुड़ें।',
        },
        {
          week: 'सप्ताह 2',
          focus: 'काम परिचय भेजें',
          action: 'अपना 1-पेज काम परिचय स्थानीय सहकारी समूह या जांचे हुए काम देने वालों को भेजें।',
        },
        {
          week: 'सप्ताह 3',
          focus: 'पालना घर और किराया हिसाब',
          action: 'नजदीकी पालना/आंगनवाड़ी का समय देखें और हाथ में बचने वाले पैसे तय करें।',
        },
        {
          week: 'सप्ताह 4',
          focus: 'मेंटर कॉल और पहली कमाई',
          action: 'महिला मेंटर के साथ 15 मिनट ऑडियो अभ्यास करें और पहला पेड काम शुरू करें।',
        },
      ],
      matched_scheme_tags: ['MSRLM Umed SHG', 'Bank / Krishi Sakhi', 'NAVYA 2.0 Skilling', 'PM-NAPS'],
      source_mode: 'fallback',
    };
  }

  return {
    headline_encouragement: `Your everyday skills and ${dailyFreeHours} hrs/day bandwidth are a strong foundation for dignified local income.`,
    kaam_parichay_summary: `Kaam Parichay Card: ${spokenSummary.slice(0, 180)} | Core Skills: ${skillList.join(', ')} | Availability: ${dailyFreeHours} hrs/day via ${deviceLabel}.`,
    transferable_strengths: [
      'Reliable household budgeting, ledger tracking, and daily time management',
      `Hands-on local skills ready for immediate earning: ${skillList.slice(0, 3).join(', ')}`,
      'Strong community trust and clear communication across Marathi / Hindi / English',
    ],
    formal_resume_bullets: [
      `Consistent availability of ${dailyFreeHours} hrs/day for daytime local roles or home-based cooperative batches.`,
      `Demonstrated practical capability in ${skillList.slice(0, 2).join(' and ')} with high attention to quality and timeliness.`,
      'Experienced in daily record-keeping, customer coordination, and micro-savings tracking.',
    ],
    recommended_roles: [
      {
        role_title: 'SHG Food-Processing / Tailoring Cooperative Member',
        why_it_fits: 'Zero upfront fees, village-level commute, and flexible daytime shifts paced to caregiving.',
        flexibility_type: `${Math.max(2, dailyFreeHours)}–5 hrs/day · Daytime Cooperative`,
      },
      {
        role_title: 'Daytime Clinic Reception / Verified Marathi Remote Support',
        why_it_fits: 'Pairs directly with nearby Palna Crèche / Anganwadi hours for higher net take-home.',
        flexibility_type: 'Daytime 9 AM – 3 PM or Work-From-Home',
      },
    ],
    thirty_day_steps: [
      {
        week: 'Week 1',
        focus: 'Document Readiness & SHG Intro',
        action: `Keep Aadhaar & bank passbook ready; spend 20 mins/day on your ${deviceLabel} checking Umed Bachat Gat & RSETI slots.`,
      },
      {
        week: 'Week 2',
        focus: 'Share Your 1-Page Kaam Parichay',
        action: 'Print or WhatsApp your Kaam Parichay Card to 2 verified local employers or cooperatives from the Life & Work Map.',
      },
      {
        week: 'Week 3',
        focus: 'Childcare & Net Savings Check',
        action: 'Verify nearby Palna Crèche / Anganwadi hours and calculate real monthly savings after bus/auto fare.',
      },
      {
        week: 'Week 4',
        focus: 'Mentor Audio Practice & First Paid Step',
        action: 'Join a 15-minute audio mentor session in Livelihood Hub and apply to your chosen zero-fee pathway.',
      },
    ],
    matched_scheme_tags: ['MSRLM Umed Bachat Gat', 'Bank / Krishi Sakhi', 'RSETI Free Training', 'PM-NAPS', 'Ahilya Startup Grant'],
    source_mode: 'fallback',
  };
}

export function buildScamShieldFallback(
  messageText: string,
  language: LanguageCode
): ScamShieldResponse {
  const heuristic = evaluateScamHeuristics(messageText, language);

  if (heuristic.verdict === 'RED') {
    if (language === 'mr') {
      return {
        verdict: 'RED',
        risk_signals: heuristic.riskSignals,
        plain_explanation:
          'सावधान! हा मेसेज फसवणूक (Scam) असण्याची दाट शक्यता आहे. कोणतीही सरकारी योजना किंवा खरी नोकरी आधी पैसे, किट फी किंवा आधार OTP कधीही मागत नाही.',
        safe_next_steps: [
          'कोणतेही पैसे पाठवू नका आणि OTP किंवा UPI PIN कोणालाही सांगू नका.',
          'हा नंबर ब्लॉक करा आणि मेसेज इतर गटांवर पुढे पाठवू नका.',
          'सरकारी योजनांची खात्री फक्त ग्रामपंचायत, आशा ताई किंवा .gov.in वेबसाईटवरच करा.',
          'पैसे गेल्यास लगेच 1930 सायबर मदत नंबरवर कॉल करा.',
        ],
        spoken_warning_script:
          'सावधान ताई! हा मेसेज फसवणूक असू शकतो. कोणतेही पैसे भरू नका आणि आधार ओटीपी किंवा यूपीआय पिन अजिबात सांगू नका. हा नंबर लगेच ब्लॉक करा.',
        source_mode: 'fallback',
      };
    }

    if (language === 'hi') {
      return {
        verdict: 'RED',
        risk_signals: heuristic.riskSignals,
        plain_explanation:
          'सावधान! यह मेसेज फर्जी (स्कैम) होने की पूरी संभावना है। कोई भी असली सरकारी योजना या नौकरी पहले फीस, किट चार्ज या आधार OTP नहीं मांगती।',
        safe_next_steps: [
          'कोई भी पैसा न भेजें और OTP या UPI PIN किसी को न बताएं।',
          'इस नंबर को तुरंत ब्लॉक करें और आगे फॉरवर्ड न करें।',
          'सरकारी योजनाओं की पुष्टि केवल ग्राम पंचायत, आशा दीदी या .gov.in साइट से करें।',
          'यदि पैसा कट गया हो तो तुरंत 1930 साइबर हेल्पलाइन पर कॉल करें।',
        ],
        spoken_warning_script:
          'सावधान दीदी! यह मेसेज धोखाधड़ी है। कृपया कोई फीस न दें और अपना आधार ओटीपी या यूपीआई पिन बिल्कुल साझा न करें। इस नंबर को तुरंत ब्लॉक करें।',
        source_mode: 'fallback',
      };
    }

    return {
      verdict: 'RED',
      risk_signals: heuristic.riskSignals,
      plain_explanation:
        'HIGH RISK SCAM ALERT: This message shows classic rural job or fake-scheme fraud signals. Legitimate employers and government schemes NEVER ask for registration/kit fees, Aadhaar OTP, or UPI PINs.',
      safe_next_steps: [
        'Do NOT pay any fee, do NOT click unknown links, and NEVER share OTP or UPI PIN.',
        'Block the sender and do not forward this message to family or village WhatsApp groups.',
        'Verify schemes only at your Gram Panchayat, Umed/RSETI office, or official .gov.in portals.',
        'If money was already sent, call Cyber Crime Helpline 1930 immediately.',
      ],
      spoken_warning_script:
        'Warning! This message looks like a scam. Do not pay any registration fee and never share your Aadhaar OTP or UPI PIN. Block this sender right away.',
      source_mode: 'fallback',
    };
  }

  if (heuristic.verdict === 'GREEN') {
    return {
      verdict: 'GREEN',
      risk_signals: [],
      plain_explanation:
        language === 'mr'
          ? 'हा मेसेज सुरक्षित व खऱ्या सरकारी/संस्थेच्या माहितीशी जुळतो. तरीही कधीही OTP किंवा आधी पैसे देऊ नका.'
          : language === 'hi'
            ? 'यह मेसेज सरकारी या पक्की संस्था से जुड़ा लगता है। फिर भी कभी OTP या पहले फीस न दें।'
            : 'This message references official government/verified institutions with no scam red flags. Still, never share OTPs or pay unofficial fees.',
      safe_next_steps: [
        language === 'mr'
          ? 'सरकारी .gov.in वेबसाईट किंवा जवळच्या RSETI/उमेद ऑफिसमध्ये थेट अर्ज करा.'
          : language === 'hi'
            ? 'सीधे सरकारी .gov.in वेबसाइट या नजदीकी RSETI/उमेद केंद्र पर जांचें।'
            : 'Apply directly through the official .gov.in portal or verified local RSETI/Umed office.',
      ],
      spoken_warning_script:
        language === 'mr'
          ? 'हा मेसेज सुरक्षित वाटतो, पण तरीही कोणालाही ओटीपी किंवा पैसे देऊ नका.'
          : language === 'hi'
            ? 'यह मेसेज सुरक्षित लगता है, फिर भी किसी को ओटीपी या फीस न दें।'
            : 'This message looks legitimate with no obvious scam signals. Always verify directly at the official office and never share OTPs.',
      source_mode: 'fallback',
    };
  }

  return {
    verdict: 'AMBER',
    risk_signals: heuristic.riskSignals,
    plain_explanation:
      language === 'mr'
        ? 'हा मेसेज पूर्णपणे तपासलेला नाही. पैसे किंवा वैयक्तिक कागदपत्रे देण्याआधी संस्थेचा पत्ता व फोन नंबर तपासा.'
        : language === 'hi'
          ? 'यह मेसेज अभी पूरी तरह पक्का नहीं है। कोई कागज़ात या जानकारी देने से पहले संस्था की जांच करें।'
          : 'Unverified offer — no blatant scam keywords detected, but official employer or .gov.in details are missing. Verify before sharing documents.',
    safe_next_steps: [
      language === 'mr'
        ? 'कधीही नोंदणी फी, किट फी किंवा OTP देऊ नका.'
        : language === 'hi'
          ? 'कभी भी रजिस्ट्रेशन फीस या OTP न दें।'
          : 'Never pay any upfront fee or share Aadhaar OTP / UPI PIN.',
      language === 'mr'
        ? 'जवळच्या बचत गट प्रमुख किंवा सखी उडान मॅपवर काम तपासा.'
        : language === 'hi'
          ? 'नजदीकी बचत गट दीदी या सखी उड़ान के मैप से मिलान करें।'
          : 'Cross-check the employer address with a trusted local SHG coordinator or Sakhi Udaan verified map.',
    ],
    spoken_warning_script:
      language === 'mr'
        ? 'कृपया थांबा आणि खात्री करा. हा मेसेज पूर्णपणे तपासलेला नाही. आधी कोणतेही पैसे किंवा कागदपत्रे पाठवू नका.'
        : language === 'hi'
          ? 'कृपया रुकें और जांच करें। यह मेसेज पूरी तरह पक्का नहीं है। पहले कोई पैसा या कागज़ात न भेजें।'
          : 'Pause and double-check. This offer is unverified. Never pay an upfront fee or share your OTP.',
    source_mode: 'fallback',
  };
}
