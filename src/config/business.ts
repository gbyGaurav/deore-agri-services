import type { BusinessConfig, Language } from '../types';

/**
 * CENTRALIZED BUSINESS CONFIGURATION
 * Deore Tractor & Agricultural Services / देवरे ट्रॅक्टर व कृषी सेवा
 *
 * OWNER VERIFICATION NOTE:
 * - Phone/WhatsApp (+91 9850607813) and Operating Hours (6:00 AM - 9:00 PM)
 *   are carried forward from initial setup and should be verified with
 *   Bharat Yashwant Deore before public launch.
 */

export const RAW_PHONE_NUMBER = '9850607813';
export const COUNTRY_CODE = '91';
export const FULL_WHATSAPP_NUMBER = '919850607813';

export const businessConfig: BusinessConfig = {
  businessName: {
    mr: 'देवरे ट्रॅक्टर व कृषी सेवा',
    en: 'Deore Tractor & Agricultural Services',
  },

  ownerName: {
    mr: 'भारत यशवंत देवरे',
    en: 'Bharat Yashwant Deore',
  },

  tagline: {
    mr: 'शेतीच्या प्रत्येक कामासाठी, विश्वासाचं एकच ठिकाण!',
    en: 'Reliable Tractor & Agricultural Services for Your Farm',
  },

  phone: {
    display: '+91 9850607813',
    raw: RAW_PHONE_NUMBER,
    telLink: `tel:+${COUNTRY_CODE}${RAW_PHONE_NUMBER}`,
  },

  whatsapp: {
    number: FULL_WHATSAPP_NUMBER,
    prefilledMessage: {
      mr: 'नमस्कार, मी देवरे ट्रॅक्टर व कृषी सेवा यांची वेबसाइट पाहिली. मला शेतीच्या ट्रॅक्टर कामाच्या उपलब्धतेबद्दल आणि दराबाबत बोलायचे आहे. कृपया संपर्क साधावा.',
      en: 'Hello, I visited the Deore Tractor & Agricultural Services website. I would like to inquire about tractor service availability and quotation. Please get in touch.',
    },
  },

  location: {
    village: {
      mr: 'खुपखेडा',
      en: 'Khupkheda',
    },
    taluka: {
      mr: 'बागलाण',
      en: 'Baglan',
    },
    district: {
      mr: 'नाशिक',
      en: 'Nashik',
    },
    state: {
      mr: 'महाराष्ट्र',
      en: 'Maharashtra',
    },
    country: {
      mr: 'भारत',
      en: 'India',
    },
    displayText: {
      mr: 'खुपखेडा, बागलाण तालुका, नाशिक जिल्हा, महाराष्ट्र.',
      en: 'Khupkheda, Baglan, Nashik, Maharashtra, India.',
    },
    serviceArea: {
      mr: 'आमच्या सेवा खुपखेडा गावापासून २० किमी परिसरात उपलब्ध आहेत.',
      en: 'Our agricultural services are available within a 20 km radius of Khupkheda village.',
    },
  },

  operatingHours: {
    mr: 'सकाळी ६:०० ते रात्री ९:०० (सोमवार ते रविवार)',
    en: '6:00 AM to 9:00 PM (Monday to Sunday)',
  },

  experienceNote: {
    mr: 'वेळेवर सेवा | विश्वासार्ह काम | थेट मालकाशी संपर्क',
    en: 'Timely Service | Reliable Work | Direct Owner Contact',
  },
};

export function getWhatsAppServiceLink(
  serviceNameMr: string,
  serviceNameEn: string,
  lang: Language
): string {
  const text =
    lang === 'mr'
      ? `नमस्कार, मी देवरे ट्रॅक्टर व कृषी सेवा यांची वेबसाइट पाहिली. मला "${serviceNameMr}" सेवेची उपलब्धता आणि दराबाबत माहिती हवी आहे. कृपया संपर्क साधावा.`
      : `Hello, I visited the Deore Tractor & Agricultural Services website. I would like to inquire about availability and quotation for "${serviceNameEn}". Please get in touch.`;

  return `https://wa.me/${businessConfig.whatsapp.number}?text=${encodeURIComponent(text)}`;
}

export function getWhatsAppGeneralLink(lang: Language): string {
  const msg = businessConfig.whatsapp.prefilledMessage[lang];
  return `https://wa.me/${businessConfig.whatsapp.number}?text=${encodeURIComponent(msg)}`;
}

export function getWhatsAppContractLink(lang: Language): string {
  const msg =
    lang === 'mr'
      ? 'नमस्कार, मला देवरे ट्रॅक्टर व कृषी सेवा यांच्या संपूर्ण शेतातील कामासाठी "ठेका पद्धत (उक्त)" अंतर्गत दर आणि उपलब्धतेबाबत चौकशी करायची आहे. कृपया संपर्क साधावा.'
      : 'Hello, I would like to inquire about Contract-Based Pricing (Ukta / Theka option) for covering my entire agricultural land with Deore Tractor & Agricultural Services. Please get in touch.';
  return `https://wa.me/${businessConfig.whatsapp.number}?text=${encodeURIComponent(msg)}`;
}
