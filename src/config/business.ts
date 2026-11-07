import type { BusinessConfig } from '../types';

/**
 * =====================================================================
 * BUSINESS CONFIGURATION (केंद्रीय व्यवसाय सेटिंग्ज)
 * =====================================================================
 * You can update your phone numbers, WhatsApp, business name,
 * and location right here without modifying any UI components.
 * 
 * टीप: खालील माहितीमध्ये तुमचे प्रत्यक्ष फोन नंबर आणि पत्ता अपडेट करा.
 * =====================================================================
 */

// REPLACE THIS WITH YOUR FATHER'S 10-DIGIT MOBILE NUMBER (e.g., '9876543210')
export const RAW_PHONE_NUMBER = '9876543210'; // <- येथे खरा फोन नंबर टाका (उदा. '98XXXXXXXX')
export const COUNTRY_CODE = '91';

export const businessConfig: BusinessConfig = {
  businessName: {
    mr: 'पाटील ट्रॅक्टर व शेती सेवा', // बदलू शकता
    en: 'Patil Tractor & Agricultural Services',
  },
  ownerName: {
    mr: 'शेतकरी मित्र', // किंवा वडिलांचे नाव उदा. 'श्री. रमेश पाटील'
    en: 'Professional Tractor Operator',
  },
  tagline: {
    mr: 'शेतीच्या प्रत्येक कामासाठी, विश्वासाचं एकच ठिकाण!',
    en: 'Your Trusted Partner for Every Agricultural Need!',
  },

  // Direct Phone Call Configuration
  phone: {
    display: `+91 ${RAW_PHONE_NUMBER}`,
    raw: `${COUNTRY_CODE}${RAW_PHONE_NUMBER}`,
    telLink: `tel:+${COUNTRY_CODE}${RAW_PHONE_NUMBER}`,
  },

  // WhatsApp Configuration
  whatsapp: {
    number: `${COUNTRY_CODE}${RAW_PHONE_NUMBER}`,
    prefilledMessage: {
      mr: 'नमस्कार, मला तुमच्या ट्रॅक्टर सेवांबद्दल माहिती हवी आहे. कृपया उपलब्ध सेवा आणि दर सांगावेत.',
      en: 'Hello, I would like to inquire about your tractor services. Please share the available services and rates.',
    },
  },

  // Service Location Details
  location: {
    village: {
      mr: '[तुमचे गाव]', // उदा. 'वडगाव'
      en: '[Your Village]',
    },
    taluka: {
      mr: '[तुमचा तालुका]', // उदा. 'हवेली'
      en: '[Your Taluka]',
    },
    district: {
      mr: '[तुमचा जिल्हा]', // उदा. 'पुणे'
      en: '[Your District]',
    },
    state: {
      mr: 'महाराष्ट्र',
      en: 'Maharashtra',
    },
    pincode: '41XXXX',
    serviceArea: {
      mr: 'परिसरातील सर्व गावे आणि १५-२० किमी क्षेत्र',
      en: 'All nearby villages & within 15-20 km radius',
    },
    // Used for Google Maps link/iframe search
    mapQuery: 'Maharashtra, India',
  },

  // Business Operating Hours
  operatingHours: {
    mr: 'सकाळी ६:०० ते रात्री ९:०० (सोमवार ते रविवार)',
    en: '6:00 AM to 9:00 PM (Monday to Sunday)',
  },

  // Experience & Trust Note
  experienceNote: {
    mr: 'वेळेवर सेवा | योग्य दर | विश्वासार्ह काम',
    en: 'Timely Service | Fair Pricing | Reliable Work',
  },
};

/**
 * Helper to build custom WhatsApp link with specific service pre-filled
 */
export function getWhatsAppServiceLink(serviceNameMr: string, serviceNameEn: string, lang: 'mr' | 'en'): string {
  const text = lang === 'mr'
    ? `नमस्कार, मला तुमच्या "${serviceNameMr}" सेवेबद्दल माहिती हवी आहे आणि दर विचारायचे आहेत.`
    : `Hello, I would like to inquire about your "${serviceNameEn}" service and ask about pricing.`;
  
  return `https://wa.me/${businessConfig.whatsapp.number}?text=${encodeURIComponent(text)}`;
}

/**
 * General WhatsApp Contact Link
 */
export function getWhatsAppGeneralLink(lang: 'mr' | 'en'): string {
  const msg = businessConfig.whatsapp.prefilledMessage[lang];
  return `https://wa.me/${businessConfig.whatsapp.number}?text=${encodeURIComponent(msg)}`;
}
