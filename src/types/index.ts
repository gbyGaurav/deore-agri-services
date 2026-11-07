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
  defaultRate?: string; // Optional if specific rate provided later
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
  // IMPORTANT: Configurable phone & WhatsApp numbers (placeholders until user provides real numbers)
  phone: {
    display: string;
    raw: string; // e.g. "919876543210" or placeholder "91XXXXXXXXXX"
    telLink: string;
  };
  whatsapp: {
    number: string; // International format without +, e.g. "91XXXXXXXXXX"
    prefilledMessage: {
      mr: string;
      en: string;
    };
  };
  location: {
    village: {
      mr: string;
      en: string;
    };
    taluka: {
      mr: string;
      en: string;
    };
    district: {
      mr: string;
      en: string;
    };
    state: {
      mr: string;
      en: string;
    };
    pincode: string;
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
