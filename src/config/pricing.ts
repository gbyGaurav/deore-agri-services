import type { ServiceId, ServiceItem } from '../types';

export interface FieldServiceRate {
  serviceId: Exclude<ServiceId, 'tractor-trolley'>;
  serviceName: {
    mr: string;
    en: string;
  };
  rateDisplay: {
    mr: string;
    en: string;
  };
  amount: string;
  unit: {
    mr: string;
    en: string;
  };
  iconName: ServiceItem['iconName'];
}

export interface TrolleyDistanceRate {
  id: 'below-5' | '5-7' | '8-19' | '20-30' | 'above-30';
  distanceLabel: {
    mr: string;
    en: string;
  };
  rateText: {
    mr: string;
    en: string;
  };
  isConfirmedAmount: boolean;
}

export const CONTRACT_PREFILL_TEXT = 'उक्त / ठेका पद्धतीसाठी चौकशी';

export const fieldServiceRates: FieldServiceRate[] = [
  {
    serviceId: 'rotavator',
    serviceName: {
      mr: 'रोटर (Rotavator)',
      en: 'Rotavator',
    },
    rateDisplay: {
      mr: '₹1,200 प्रति तास',
      en: '₹1,200/hour',
    },
    amount: '₹1,200',
    unit: {
      mr: 'प्रति तास',
      en: '/hour',
    },
    iconName: 'RotateCw',
  },
  {
    serviceId: 'cultivator-tiller',
    serviceName: {
      mr: 'टिलर (Tiller)',
      en: 'Tiller',
    },
    rateDisplay: {
      mr: '₹1,800 प्रति एकर',
      en: '₹1,800/acre',
    },
    amount: '₹1,800',
    unit: {
      mr: 'प्रति एकर',
      en: '/acre',
    },
    iconName: 'Layers',
  },
  {
    serviceId: 'bed-making',
    serviceName: {
      mr: 'बेड पाडणे (Bed Shaping)',
      en: 'Bed Shaping',
    },
    rateDisplay: {
      mr: '₹1,500 प्रति एकर',
      en: '₹1,500/acre',
    },
    amount: '₹1,500',
    unit: {
      mr: 'प्रति एकर',
      en: '/acre',
    },
    iconName: 'Grid',
  },
  {
    serviceId: 'harrowing-wakhar',
    serviceName: {
      mr: 'वखर (Vakhar)',
      en: 'Vakhar',
    },
    rateDisplay: {
      mr: '₹1,500 प्रति एकर',
      en: '₹1,500/acre',
    },
    amount: '₹1,500',
    unit: {
      mr: 'प्रति एकर',
      en: '/acre',
    },
    iconName: 'Shovel',
  },
  {
    serviceId: 'ploughing-nangarani',
    serviceName: {
      mr: 'नांगरणी (Nangarni)',
      en: 'Nangarni',
    },
    rateDisplay: {
      mr: '₹1,800 प्रति एकर',
      en: '₹1,800/acre',
    },
    amount: '₹1,800',
    unit: {
      mr: 'प्रति एकर',
      en: '/acre',
    },
    iconName: 'Compass',
  },
];

export const trolleyDistanceRates: TrolleyDistanceRate[] = [
  {
    id: 'below-5',
    distanceLabel: {
      mr: '५ किमी पेक्षा कमी',
      en: 'Below 5 km',
    },
    rateText: {
      mr: 'दरासाठी मालकांशी संपर्क साधा',
      en: 'Contact owner for pricing',
    },
    isConfirmedAmount: false,
  },
  {
    id: '5-7',
    distanceLabel: {
      mr: '५–७ किमी',
      en: '5–7 km',
    },
    rateText: {
      mr: '₹1,000',
      en: '₹1,000',
    },
    isConfirmedAmount: true,
  },
  {
    id: '8-19',
    distanceLabel: {
      mr: '८–१९ किमी',
      en: '8–19 km',
    },
    rateText: {
      mr: 'दरासाठी मालकांशी संपर्क साधा',
      en: 'Contact owner for pricing',
    },
    isConfirmedAmount: false,
  },
  {
    id: '20-30',
    distanceLabel: {
      mr: '२०–३० किमी (फक्त ट्रॉली वाहतूक)',
      en: '20–30 km (Transport only)',
    },
    rateText: {
      mr: '₹2,500',
      en: '₹2,500',
    },
    isConfirmedAmount: true,
  },
  {
    id: 'above-30',
    distanceLabel: {
      mr: '३० किमी पेक्षा जास्त',
      en: 'Above 30 km',
    },
    rateText: {
      mr: 'दरासाठी मालकांशी संपर्क साधा',
      en: 'Contact owner for pricing',
    },
    isConfirmedAmount: false,
  },
];

export function getServiceRateBadgeText(serviceId: ServiceId, lang: 'mr' | 'en'): string {
  if (serviceId === 'tractor-trolley') {
    return lang === 'mr'
      ? '५–७ किमी: ₹1,000 | २०–३० किमी: ₹2,500'
      : '5–7 km: ₹1,000 | 20–30 km: ₹2,500';
  }
  const match = fieldServiceRates.find((r) => r.serviceId === serviceId);
  return match ? match.rateDisplay[lang] : '';
}
