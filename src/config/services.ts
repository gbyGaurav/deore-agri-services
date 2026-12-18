import type { ServiceItem } from '../types';

/**
 * AGRICULTURAL SERVICES CONFIGURATION
 * Deore Tractor & Agricultural Services / देवरे ट्रॅक्टर व कृषी सेवा
 *
 * Verified local assets live in `public/images/services/` (source URLs and
 * licenses are documented in `docs/IMAGE_CREDITS_AND_LICENSES.md`).
 * Any service without a verified photograph renders its SVG illustration
 * automatically via `<AgriVisual />`.
 */

export const agriculturalServices: ServiceItem[] = [
  {
    id: 'rotavator',
    name: {
      mr: 'रोटर (Rotavator)',
      en: 'Rotor / Rotavator Work',
    },
    shortDescription: {
      mr: 'शेतातील माती भुसभुशीत, समतल व बारीक करण्यासाठी रोटर सेवा.',
      en: 'Soil pulverization and fine seedbed preparation using tractor rotavator.',
    },
    fullDescription: {
      mr: 'पिकांच्या पेरणी किंवा लागवडीपूर्वी जमिनीतील माती बारीक, भुसभुशीत आणि समतल करण्यासाठी रोटरचा वापर केला जातो. शेणखत मिसळण्यासाठी आणि पिकांचे अवशेष जमिनीत गाडण्यासाठी उपयुक्त.',
      en: 'Used before sowing or planting to pulverize and level soil, mix organic manure evenly, and prepare a clean seedbed.',
    },
    category: 'field-prep',
    imageUrl: '/images/services/rotavator-demo.webp',
    imageAlt: {
      mr: 'देवरे ट्रॅक्टरच्या रोटर कामाच्या प्रात्यक्षिक व्हिडिओमधील शेतातील ट्रॅक्टर व रोटाव्हेटर दृश्य',
      en: 'Tractor operating orange rotavator in farm field from client demonstration video',
    },
    demoVideoUrl: 'https://drive.google.com/file/d/1R_eJGXrrZgPooK4XpxRfnNFixebEmdU7/view?usp=sharing',
    demoVideoPreviewUrl: 'https://drive.google.com/file/d/1R_eJGXrrZgPooK4XpxRfnNFixebEmdU7/preview',
    visualKind: 'client-demo',
    iconName: 'RotateCw',
    popular: true,
  },
  {
    id: 'cultivator-tiller',
    name: {
      mr: 'टिलर (Tiller / Cultivator)',
      en: 'Tiller / Cultivator Work',
    },
    shortDescription: {
      mr: 'शेतीची मशागत, माती मोकळी करणे व तण काढण्यासाठी टिलर सेवा.',
      en: 'Soil aeration, weed clearing, and cultivation with tractor tiller.',
    },
    fullDescription: {
      mr: 'जमिनीची मशागत करून माती मोकळी करणे, तण काढणे आणि जमिनीत हवा खेळती ठेवण्यासाठी टिलरचा वापर उपयुक्त ठरतो.',
      en: 'Loosens compacted topsoil, removes surface weeds, and improves soil aeration for primary and secondary farm prep.',
    },
    category: 'cultivation',
    imageUrl: '/images/services/tiller-cultivator.webp',
    imageAlt: {
      mr: 'ट्रॅक्टरला जोडलेले स्प्रिंग-लोड टिलर / कल्टिव्हेटर यंत्र',
      en: 'Tractor-mounted spring-loaded tine tiller cultivator implement',
    },
    visualKind: 'licensed-reference',
    iconName: 'Layers',
    popular: true,
  },
  {
    id: 'bed-making',
    name: {
      mr: 'बेड पाडणे (Bed Shaping)',
      en: 'Bed Shaping',
    },
    shortDescription: {
      mr: 'पिकांच्या लागवडीसाठी व ठिबक सिंचनासाठी योग्य आकाराचे बेड तयार करणे.',
      en: 'Shaping raised planting beds and furrows for vegetable and drip-irrigated crops.',
    },
    fullDescription: {
      mr: 'कांदा, भाजीपाला व ठिबक सिंचनावरील पिकांसाठी योग्य रुंदीचे व उंचीचे वाफे (बेड) तयार करण्यासाठी बेड शेपिंग सेवा.',
      en: 'Forms consistent raised beds and drainage furrows suitable for onions, vegetables, and drip-irrigation layouts.',
    },
    category: 'field-prep',
    imageUrl: '/images/services/bed-shaping.webp',
    imageAlt: {
      mr: 'शेतात समांतर उंच बेड आणि सऱ्या तयार करणारे ट्रॅक्टर यंत्र',
      en: 'Tractor shaping raised agricultural planting beds and parallel furrows',
    },
    visualKind: 'licensed-reference',
    iconName: 'Grid',
    popular: true,
  },
  {
    id: 'harrowing-wakhar',
    name: {
      mr: 'वखर (Wakhar / Harrowing)',
      en: 'Vakhar / Harrowing Work',
    },
    shortDescription: {
      mr: 'नांगरणीनंतर मातीची ढेकळे फोडणे व जमीन सपाट करण्याचे काम.',
      en: 'Breaking soil clods and leveling farm land after primary tillage.',
    },
    fullDescription: {
      mr: 'नांगरणीनंतर शेतात झालेली ढेकळे फोडणे, जमीन सपाट करणे आणि तण नष्ट करण्यासाठी वखराची पाळी दिली जाते.',
      en: 'Secondary tillage to crush large soil clods, smooth topsoil, and prepare an even surface prior to sowing.',
    },
    category: 'cultivation',
    imageUrl: '/images/services/vakhar-disc-harrow.webp',
    imageAlt: {
      mr: 'नांगरलेल्या शेतात ढेकळे फोडून जमीन सपाट करणारे ट्रॅक्टर हॅरो / वखर यंत्र',
      en: 'Tractor pulling disc harrow across ploughed farmland to break soil clods',
    },
    visualKind: 'licensed-reference',
    iconName: 'Shovel',
  },
  {
    id: 'ploughing-nangarani',
    name: {
      mr: 'नांगर (Nagar / Ploughing)',
      en: 'Nagar / Ploughing Work',
    },
    shortDescription: {
      mr: 'शेतीची प्राथमिक व खोल नांगरणी करून जमीन मशागतीसाठी तयार करणे.',
      en: 'Primary deep ploughing to turn soil layers and prepare fields for the season.',
    },
    fullDescription: {
      mr: 'हंगामाच्या सुरुवातीला कडक जमीन खोलवर नांगरून खालची माती वर आणण्यासाठी व जमीन भुसभुशीत ठेवण्यासाठी नांगरणी सेवा.',
      en: 'Deep primary ploughing turns dense soil layers, buries crop stubble, and exposes soil to sunlight before monsoon or sowing.',
    },
    category: 'cultivation',
    imageUrl: '/images/services/nagar-client.webp',
    imagePosition: 'object-[50%_72%]',
    imageAlt: {
      mr: 'देवरे ट्रॅक्टर व कृषी सेवा यांचे प्रत्यक्ष नांगर (Nagar) शेती अवजार',
      en: 'Actual heavy-duty three-bottom Nagar ploughing implement of Deore Tractor & Agricultural Services',
    },
    visualKind: 'client-demo',
    iconName: 'Compass',
  },
  {
    id: 'tractor-trolley',
    name: {
      mr: 'कृषी ट्रॉली सेवा (Agricultural Trolley)',
      en: 'Agricultural Trolley Services',
    },
    shortDescription: {
      mr: 'शेतीमाल, खते, शेणखत आणि कृषी साहित्याची सुरक्षित वाहतूक.',
      en: 'Tractor trolley transport for farm produce, manure, fertilizers, and farm materials.',
    },
    fullDescription: {
      mr: 'शेतातून बाजारपेठ किंवा गोडाऊनपर्यंत शेतीमाल, शेणखत, खते व इतर कृषी साहित्याची ट्रॅक्टर ट्रॉलीद्वारे वाहतूक.',
      en: 'Reliable tractor-trolley haulage for harvested crops, organic manure, fertilizers, and essential farm supplies.',
    },
    category: 'transport',
    imageUrl: '/images/services/trolley-client.webp',
    imagePosition: 'object-[50%_58%]',
    imageAlt: {
      mr: 'देवरे बंधु (कुपखेडा) यांची शेतीमाल वाहतुकीची प्रत्यक्ष कृषी ट्रॉली',
      en: 'Actual red agricultural tractor trolley of Deore Tractor & Agricultural Services, Kupkheda',
    },
    visualKind: 'client-demo',
    iconName: 'Truck',
    popular: true,
  },
];
