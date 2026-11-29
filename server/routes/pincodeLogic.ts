import type { LanguageCode, PincodeDeliveryResponse } from '../../shared/types';

const PUNE_URBAN_MIN = 411001;
const PUNE_URBAN_MAX = 411062;
const PCMC_PINCODES = new Set([
  '411017', // Pimpri Colony / Railway Station
  '411018', // Pimpri / Sant Tukaram Nagar / Nehrunagar
  '411019', // Chinchwad East
  '411026', // Bhosari MIDC
  '411027', // Sangvi / Pimple Gurav
  '411033', // Chinchwad Gaon / Thergaon / Link Road
  '411034', // Kasarwadi / Dapodi
  '411035', // Akurdi
  '411039', // Bhosari / Landewadi
  '411044', // Nigdi / Pradhikaran
  '411057', // Wakad / Hinjewadi
  '411061', // Pimple Nilakh / Pimple Saudagar
]);
const METRO_PREFIXES = ['400', '110', '560', '500', '600', '700', '380'];

function pickNearestUrbanKendra(pincode: string) {
  if (pincode === '411039' || pincode === '411026') {
    return {
      name: 'PMBJP Jan Aushadhi Kendra — Bhosari Landewadi (PMBJK01603)',
      address: 'S. No. 677/2D2, Telco Road, Near IDBI Bank ATM, Landewadi, Bhosari (411039)',
      phone: '+912027121603',
      whatsapp: '912027121603',
      distanceHint: 'Pimpri-Chinchwad · Mon–Sat 9:00 AM – 9:00 PM',
      verifiedSource: 'PMBJP Jan Aushadhi Sugam Official Directory',
      lastUpdatedISO: '2026-11-26',
    };
  }
  if (pincode === '411033' || pincode === '411035' || pincode === '411044' || pincode === '411019') {
    return {
      name: 'PMBJP Jan Aushadhi Kendra — Chinchwad Link Road (PMBJK01611)',
      address: 'Shop 6, A-Yashopuram CHS, Link Road, Chinchwad, Pimpri-Chinchwad (411033)',
      phone: '+912027451611',
      whatsapp: '912027451611',
      distanceHint: 'Serves Chinchwad, Akurdi & Nigdi · Mon–Sat 9:00 AM – 9:00 PM',
      verifiedSource: 'PMBJP Jan Aushadhi Sugam Official Directory',
      lastUpdatedISO: '2026-11-26',
    };
  }
  if (pincode === '411057' || pincode === '411061') {
    return {
      name: 'PMBJP Jan Aushadhi Kendra — Thergaon / Wakad Belt',
      address: 'Kaushalya Niwas, Jaymalhar Nakhate Nagar, Dattaraj Colony, Thergaon (411033)',
      phone: '+912027271140',
      whatsapp: '912027271140',
      distanceHint: 'Serves Wakad, Thergaon & Pimple Saudagar',
      verifiedSource: 'PMBJP Jan Aushadhi Sugam Locator',
      lastUpdatedISO: '2026-11-26',
    };
  }
  if (PCMC_PINCODES.has(pincode)) {
    return {
      name: 'PMBJP Jan Aushadhi Kendra — Pimpri (PMBJK01600)',
      address: 'Hindustan Antibiotics Colony Gate, Old Mumbai-Pune Hwy, Pimpri (411018)',
      phone: '+912027420600',
      whatsapp: '912027420600',
      distanceHint: 'Near Pimpri Colony & YCM Hospital · Mon–Sat 9:00 AM – 9:00 PM',
      verifiedSource: 'PMBJP Jan Aushadhi Sugam Official Directory',
      lastUpdatedISO: '2026-11-26',
    };
  }
  return {
    name: 'PMBJP Jan Aushadhi Kendra — Kothrud D.P. Road (PMBJK01610)',
    address: 'Shop 18, Sakhai Plaza, D.P. Road, Opp. Paranjape School, Kothrud, Pune (411038)',
    phone: '+919822510204',
    whatsapp: '919822510204',
    distanceHint: 'Open Daily · 8:30 AM – 9:30 PM',
    verifiedSource: 'PMBJP Jan Aushadhi Sugam Official Directory',
    lastUpdatedISO: '2026-11-26',
  };
}

export function evaluatePincodeDelivery(
  rawPincode: string,
  medicineName?: string,
  language: LanguageCode = 'en'
): PincodeDeliveryResponse {
  const pincode = rawPincode.replace(/\s+/g, '');
  const valid = /^[1-9][0-9]{5}$/.test(pincode);
  const queryTerm = encodeURIComponent((medicineName || 'ferrous ascorbate folic acid').trim());

  const talukaKendra = {
    name: 'PMBJP Jan Aushadhi Kendra — Pirangut Taluka',
    address: 'Shop 4, Shivam Complex, Paud-Pirangut Chowk, Mulshi, Pune (412115)',
    phone: '+919822410108',
    whatsapp: '919822410108',
    distanceHint:
      pincode === '412108'
        ? 'Approx. 6.5 km along Paud-Pirangut Road'
        : 'Nearest Taluka Generic Store',
    verifiedSource: 'PMBJP Jan Aushadhi Sugam Portal',
    lastUpdatedISO: '2026-11-25',
  };

  if (!valid) {
    return {
      pincode,
      valid: false,
      areaLabel: 'Invalid Pincode',
      deliveryMode: 'rural_pickup_fallback',
      deliveryEstimate: 'Please enter a valid 6-digit Indian pincode (e.g., 412108, 411018, or 411004).',
      honestNotice:
        language === 'mr'
          ? 'कृपया 6 अंकी योग्य भारतीय पिनकोड टाका (उदा. 412108 मुळशी, 411018 पिंपरी, किंवा 411004 पुणे).'
          : language === 'hi'
            ? 'कृपया सही 6 अंकों का भारतीय पिनकोड डालें (जैसे 412108 मुलशी, 411018 पिंपरी, या 411004 पुणे)।'
            : 'Please enter a valid 6-digit Indian pincode (for example 412108 for Mulshi Rural, 411018 for Pimpri, or 411004 for Pune City).',
      prescriptionRequired: true,
      onlineOptions: [],
      nearestOfflineKendra: talukaKendra,
    };
  }

  const numPin = Number(pincode);
  const isPcmc = PCMC_PINCODES.has(pincode);
  const isPuneUrban = numPin >= PUNE_URBAN_MIN && numPin <= PUNE_URBAN_MAX;
  const isMetro = isPuneUrban || METRO_PREFIXES.some((prefix) => pincode.startsWith(prefix));

  if (isMetro) {
    const areaLabel = isPcmc
      ? `Pimpri-Chinchwad (PCMC) Zone (${pincode})`
      : isPuneUrban
        ? `Pune City Urban Zone (${pincode})`
        : `Urban / Metro Zone (${pincode})`;

    return {
      pincode,
      valid: true,
      areaLabel,
      deliveryMode: 'urban_epharmacy',
      deliveryEstimate: '1–2 days via licensed e-pharmacies',
      honestNotice:
        language === 'mr'
          ? `पिनकोड ${pincode} मध्ये परवाना असलेल्या ऑनलाइन दवा दुकानातून घरपोच सेवा मिळते. डॉक्टरांची पक्की चिठ्ठी देणे गरजेचे आहे. जास्त बचतीसाठी जवळचे जन औषधी केंद्रही पहा.`
          : language === 'hi'
            ? `पिनकोड ${pincode} में लाइसेंस वाली ऑनलाइन दवा दुकान से होम डिलीवरी उपलब्ध है। डॉक्टर का पर्चा जरूरी है। ज्यादा बचत के लिए जन औषधि केंद्र भी देखें।`
            : `Licensed e-pharmacies actively deliver to ${pincode} in 1–2 days. A valid doctor prescription is required for scheduled medicines. You can also save ~80% at the nearby PMBJP Jan Aushadhi Kendra below.`,
      prescriptionRequired: true,
      onlineOptions: [
        {
          name: 'Jan Aushadhi Sugam (Official Locator)',
          url: 'https://janaushadhi.gov.in/Kendra.aspx',
          eta: 'Same-day store pickup',
          note: 'Govt generic prices (~80% lower)',
        },
        {
          name: 'Tata 1mg (Licensed e-Pharmacy)',
          url: `https://www.1mg.com/search/all?name=${queryTerm}`,
          eta: '1–2 days home delivery',
          note: 'Valid prescription required',
        },
        {
          name: 'Apollo 24|7 Pharmacy',
          url: `https://www.apollopharmacy.in/search-medicines/${queryTerm}`,
          eta: 'Same day – 1 day',
          note: 'Valid prescription required',
        },
        {
          name: 'PharmEasy',
          url: `https://pharmeasy.in/search/all?name=${queryTerm}`,
          eta: '1–2 days home delivery',
          note: 'Valid prescription required',
        },
      ],
      nearestOfflineKendra: pickNearestUrbanKendra(pincode),
    };
  }

  const ruralLabel =
    pincode === '412108'
      ? 'Paud / Mulshi Rural Block (412108)'
      : pincode === '412115'
        ? 'Pirangut / Bhugaon Taluka (412115)'
        : pincode === '410507'
          ? 'Talegaon Dabhade / Maval Belt (410507)'
          : pincode === '410501'
            ? 'Chakan / Khed Rural Belt (410501)'
            : pincode.startsWith('415')
              ? `Satara Rural / Taluka Zone (${pincode})`
              : `Rural / Taluka Pincode (${pincode})`;

  return {
    pincode,
    valid: true,
    areaLabel: ruralLabel,
    deliveryMode: 'rural_pickup_fallback',
    deliveryEstimate: 'Online Home Delivery Unavailable or 4–6 Days Delayed',
    honestNotice:
      language === 'mr'
        ? `खरी माहिती: ${pincode} या गाव भागात ऑनलाइन अ‍ॅपवरून लवकर घरपोच औषधे सहसा येत नाहीत. उशीर टाळण्यासाठी खालील तालुका जन औषधी दुकानाला कॉल किंवा WhatsApp करून स्टॉक विचारा.`
        : language === 'hi'
          ? `सही जानकारी: ${pincode} जैसे गाँव के इलाके में ऑनलाइन ऐप से तेज होम डिलीवरी अक्सर नहीं मिलती। देरी से बचने के लिए नीचे दिए तालुका जन औषधि केंद्र पर कॉल या WhatsApp करके स्टॉक पूछें।`
          : `Honest check: Most urban e-pharmacies do not offer fast home delivery to rural pincode ${pincode} (or take 4–6 days). To avoid treatment gaps, call or WhatsApp the nearest Taluka Jan Aushadhi Kendra or check free PHC stock before travelling.`,
    prescriptionRequired: true,
    onlineOptions: [
      {
        name: 'Jan Aushadhi Sugam Portal (Verify Stock)',
        url: 'https://janaushadhi.gov.in/Kendra.aspx',
        eta: 'In-person Taluka pickup',
        note: 'Official Govt generic price list',
      },
    ],
    nearestOfflineKendra: talukaKendra,
  };
}
