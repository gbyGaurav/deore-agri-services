export type Language = 'mr' | 'en';

export interface ServiceItem {
  id: string;
  name: {
    mr: string;
    en: string;
  };
  shortDescription: {
    mr: string;
    en: string;
  };
  fullDescription?: {
    mr: string;
    en: string;
  };
  pricingPlaceholder: {
    mr: string;
    en: string;
  };
  pricingUnit: {
    mr: string;
    en: string;
  };
  pricingNote?: {
    mr: string;
    en: string;
  };
  defaultRate?: string;
  category: 'field-prep' | 'cultivation' | 'transport';
  imageUrl: string;
  iconName: string;
  popular?: boolean;
}

export interface BusinessConfig {
  ownerName: {
    mr: string;
    en: string;
  };
  businessName: {
    mr: string;
    en: string;
  };
  tagline: {
    mr: string;
    en: string;
  };
  phone: {
    display: string;
    raw: string; // e.g. "9850607813"
    telLink: string; // tel:+919850607813
  };
  whatsapp: {
    number: string; // "919850607813"
    prefilledMessage: {
      mr: string;
      en: string;
    };
  };
  location: {
    district: {
      mr: string;
      en: string;
    };
    taluka: {
      mr: string;
      en: string;
    };
    village: {
      mr: string;
      en: string;
    };
    state: {
      mr: string;
      en: string;
    };
    country: {
      mr: string;
      en: string;
    };
    displayText: {
      mr: string;
      en: string;
    };
    serviceArea: {
      mr: string;
      en: string;
    };
    mapQuery: string;
  };
  operatingHours: {
    mr: string;
    en: string;
  };
  experienceNote: {
    mr: string;
    en: string;
  };
}
