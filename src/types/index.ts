export type Language = 'mr' | 'en';

export type ServiceCategory = 'field-prep' | 'cultivation' | 'transport';

export type ServiceId =
  | 'rotavator'
  | 'cultivator-tiller'
  | 'bed-making'
  | 'harrowing-wakhar'
  | 'ploughing-nangarani'
  | 'tractor-trolley';

export type InquiryStatus =
  | 'new'
  | 'contacted'
  | 'pending_confirmation'
  | 'scheduled'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface ServiceItem {
  id: ServiceId;
  name: {
    mr: string;
    en: string;
  };
  shortDescription: {
    mr: string;
    en: string;
  };
  fullDescription: {
    mr: string;
    en: string;
  };
  category: ServiceCategory;
  /** Primary verified photo URL with automatic SVG illustration fallback on error. */
  imageUrl?: string;
  /** Optional local photograph override path. */
  optionalImageUrl?: string;
  iconName: 'RotateCw' | 'Layers' | 'Grid' | 'Compass' | 'Truck' | 'Shovel';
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
    raw: string;
    telLink: string;
  };
  whatsapp: {
    number: string;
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

export interface InquirySubmitPayload {
  customer_name: string;
  phone: string;
  village: string;
  service_id: string;
  area_or_duration?: string;
  preferred_date?: string;
  message?: string;
  language: Language;
  whatsapp_consent: boolean;
  website?: string;
}

export interface InquirySubmitResponse {
  ok: boolean;
  duplicate?: boolean;
  reference_code: string;
  message: string;
  whatsapp_url?: string;
}
