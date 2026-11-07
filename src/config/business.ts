import type { BusinessConfig } from '../types';

/**
 * =====================================================================
 * CENTRALIZED BUSINESS CONFIGURATION (केंद्रीय व्यवसाय सेटिंग्ज)
 * DEORE TRACTOR & AGRICULTURAL SERVICES / देवरे ट्रॅक्टर व कृषी सेवा
 * =====================================================================
 * All business details, contact numbers, owner information, and location
 * are managed from this single centralized source.
 * =====================================================================
 */

export const RAW_PHONE_NUMBER = '9850607813';
export const COUNTRY_CODE = '91';
export const FULL_WHATSAPP_NUMBER = '919850607813';

export const businessConfig: BusinessConfig = {
  // Business Name
  businessName: {
    mr: 'देवरे ट्रॅक्टर व कृषी सेवा',
    en: 'DEORE TRACTOR & AGRICULTURAL SERVICES',
  },

  // Business Owner
  ownerName: {
    mr: 'भारत यशवंत देवरे',
    en: 'Bharat Yashwant Deore',
  },

  // Tagline
  tagline: {
    mr: 'शेतीच्या प्रत्येक कामासाठी, विश्वासाचं एकच ठिकाण!',
    en: 'Your Trusted Partner for Every Agricultural Need!',
  },

  // Direct Calling
  phone: {
    display: '+91 9850607813',
    raw: RAW_PHONE_NUMBER,
    telLink: `tel:+${COUNTRY_CODE}${RAW_PHONE_NUMBER}`,
  },

  // WhatsApp Integration
  whatsapp: {
    number: FULL_WHATSAPP_NUMBER,
    prefilledMessage: {
      mr: 'नमस्कार, मी तुमची Deore Tractor & Agricultural Services ही वेबसाइट पाहिली. मला ट्रॅक्टरच्या शेतीकामासाठी माहिती आणि दर जाणून घ्यायचे आहेत. कृपया संपर्क साधावा.',
      en: 'Hello, I visited your Deore Tractor & Agricultural Services website. I would like to inquire about tractor agricultural operations and rates. Please get in touch.',
    },
  },

  // Location Details
  location: {
    district: {
      mr: 'नाशिक',
      en: 'Nashik',
    },
    taluka: {
      mr: 'बागलाण',
      en: 'Baglan',
    },
    village: {
      mr: 'लवकरच निश्चित होईल',
      en: 'Pending confirmation',
    },
    state: {
      mr: 'महाराष्ट्र',
      en: 'Maharashtra',
    },
    country: {
      mr: 'भारत',
      en: 'India',
    },
    // Official display string as required by user
    displayText: {
      mr: 'नाशिक जिल्हा, बागलाण तालुका, महाराष्ट्र.',
      en: 'Baglan Taluka, Nashik District, Maharashtra, India.',
    },
    serviceArea: {
      mr: 'बागलाण तालुका आणि नाशिक परिसरातील सर्व गावे',
      en: 'Baglan Taluka and surrounding villages across Nashik district',
    },
    mapQuery: 'Baglan, Nashik, Maharashtra, India',
  },

  // Operating Hours
  operatingHours: {
    mr: 'सकाळी ६:०० ते रात्री ९:०० (सोमवार ते रविवार)',
    en: '6:00 AM to 9:00 PM (Monday to Sunday)',
  },

  // Trust Message
  experienceNote: {
    mr: 'वेळेवर सेवा | योग्य दर | विश्वासार्ह काम',
    en: 'Timely Service | Fair Pricing | Reliable Work',
  },
};

/**
 * Helper to build custom WhatsApp link for a specific service
 */
export function getWhatsAppServiceLink(serviceNameMr: string, serviceNameEn: string, lang: 'mr' | 'en'): string {
  const text = lang === 'mr'
    ? `नमस्कार, मी तुमची Deore Tractor & Agricultural Services ही वेबसाइट पाहिली. मला तुमच्या "${serviceNameMr}" सेवेबद्दल माहिती आणि दर जाणून घ्यायचे आहेत. कृपया संपर्क साधावा.`
    : `Hello, I visited your Deore Tractor & Agricultural Services website. I would like to inquire about your "${serviceNameEn}" service and rates. Please get in touch.`;
  
  return `https://wa.me/${businessConfig.whatsapp.number}?text=${encodeURIComponent(text)}`;
}

/**
 * General WhatsApp Contact Link
 */
export function getWhatsAppGeneralLink(lang: 'mr' | 'en'): string {
  const msg = businessConfig.whatsapp.prefilledMessage[lang];
  return `https://wa.me/${businessConfig.whatsapp.number}?text=${encodeURIComponent(msg)}`;
}
