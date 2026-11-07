import type { ServiceItem } from '../types';

/**
 * =====================================================================
 * AGRICULTURAL SERVICES CONFIGURATION (कृषी सेवा यादी)
 * =====================================================================
 * All tractor operations are defined here.
 * You can add, edit, or remove any service easily without changing UI code.
 * Placeholders are used for pricing until real rates are provided.
 * =====================================================================
 */

export const agriculturalServices: ServiceItem[] = [
  {
    id: 'rotavator',
    name: {
      mr: 'रोटर (Rotavator)',
      en: 'Rotavator / Rotary Tiller',
    },
    shortDescription: {
      mr: 'शेतातील माती भुसभुशीत व एकजीव करण्यासाठी आधुनिक रोटर मारून मिळेल.',
      en: 'Efficient soil pulverization and seedbed preparation using a heavy-duty tractor rotavator.',
    },
    fullDescription: {
      mr: 'पिकांच्या पेरणी किंवा लागवडीपूर्वी जमिनीतील माती बारीक, भुसभुशीत आणि समतल करण्यासाठी रोटरचा वापर केला जातो. खत मिसळण्यासाठी आणि सेंद्रिय कचरा जमिनीत गाडण्यासाठी अत्यंत फायदेशीर.',
      en: 'Used before sowing or planting to pulverize and level soil, mix farmyard manure, and incorporate crop residues uniformly into the earth.',
    },
    pricingPlaceholder: {
      mr: 'दर जाणून घेण्यासाठी संपर्क करा',
      en: 'Contact for best rates',
    },
    pricingUnit: {
      mr: 'प्रति एकर / प्रति तास',
      en: 'Per Acre / Per Hour',
    },
    category: 'field-prep',
    // Realistic high-quality tractor tillage image
    imageUrl: 'https://images.unsplash.com/photo-1592982537447-6f2334863346?auto=format&fit=crop&w=800&q=80',
    iconName: 'RotateCw',
    popular: true,
  },
  {
    id: 'cultivator-tiller',
    name: {
      mr: 'टिलर (Cultivator / Tiller)',
      en: 'Cultivator / Tiller',
    },
    shortDescription: {
      mr: 'शेतीची खोल मशागत आणि माती तयार करण्यासाठी टिलर सेवा उपलब्ध.',
      en: 'Deep soil aeration, weed eradication and thorough cultivation with multi-tyne tractor cultivator.',
    },
    fullDescription: {
      mr: 'जमिनीची खोलवर मशागत करून माती मोकळी करणे, तण नष्ट करणे आणि हवेचे प्रमाण वाढवण्यासाठी टिलर उपयुक्त ठरतो. कोरडवाहू व बागायती दोन्ही शेतीसाठी उत्तम.',
      en: 'Provides aeration and turns over the hard surface crust, uproots stubborn weed roots, and prepares soft ground for secondary tillage operations.',
    },
    pricingPlaceholder: {
      mr: 'दर जाणून घेण्यासाठी संपर्क करा',
      en: 'Contact for best rates',
    },
    pricingUnit: {
      mr: 'प्रति एकर / प्रति तास',
      en: 'Per Acre / Per Hour',
    },
    category: 'cultivation',
    imageUrl: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=800&q=80',
    iconName: 'Layers',
    popular: true,
  },
  {
    id: 'bed-making',
    name: {
      mr: 'बेड पाडणे (Bed Making)',
      en: 'Raised Bed Making',
    },
    shortDescription: {
      mr: 'पिकांच्या लागवडीसाठी व ठिबकसाठी योग्य आकाराचे आणि अंतराचे बेड तयार करून मिळतील.',
      en: 'Accurate raised bed preparation for vegetables, onions, ginger, turmeric and drip-irrigated crops.',
    },
    fullDescription: {
      mr: 'कांदा, अद्रक, हळद, भाजीपाला व ठिबक सिंचनावरील पिकांसाठी अचूक रुंदीचे व उंचीचे वाफे (बेड) ट्रॅक्टर बेड मेकरने एका फेरीत परिपूर्ण पाडून मिळतील.',
      en: 'Creates uniform raised planting beds with proper drainage channels, optimal for drip irrigation tubes and precision horticulture planting.',
    },
    pricingPlaceholder: {
      mr: 'दर जाणून घेण्यासाठी संपर्क करा',
      en: 'Contact for best rates',
    },
    pricingUnit: {
      mr: 'प्रति एकर',
      en: 'Per Acre',
    },
    category: 'field-prep',
    imageUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80',
    iconName: 'Grid',
    popular: true,
  },
  {
    id: 'harrowing-wakhar',
    name: {
      mr: 'वखर (Harrowing / Wakhar)',
      en: 'Harrowing (Wakhar)',
    },
    shortDescription: {
      mr: 'शेताची मशागत, मातीची ढेकळे फोडणे व जमीन सपाट करण्याचे काम.',
      en: 'Soil leveling, breaking dry clods, and fine seedbed refinement with tractor harrow.',
    },
    fullDescription: {
      mr: 'नांगरणीनंतर तयार झालेली मोठी ढेकळे फोडणे, जमीन सपाट करणे आणि तण काढून टाकण्यासाठी वखराची पाळी अत्यंत आवश्यक असते.',
      en: 'Essential secondary tillage to break hard clods, crush lumps, smooth topsoil, and provide smooth seedbed surface prior to sowing.',
    },
    pricingPlaceholder: {
      mr: 'दर जाणून घेण्यासाठी संपर्क करा',
      en: 'Contact for best rates',
    },
    pricingUnit: {
      mr: 'प्रति एकर',
      en: 'Per Acre',
    },
    category: 'cultivation',
    imageUrl: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=800&q=80',
    iconName: 'Trowel',
  },
  {
    id: 'ploughing-nangarani',
    name: {
      mr: 'नांगरणी (Ploughing)',
      en: 'Ploughing / Deep Tillage',
    },
    shortDescription: {
      mr: 'शेतीची प्राथमिक मशागत, खोल नांगरणी करून माती भुसभुशीत करणे.',
      en: 'Heavy primary tillage and soil inversion to expose nutrient-rich layers and kill pests.',
    },
    fullDescription: {
      mr: 'हंगामाच्या सुरुवातीला कडक झालेली जमीन खोलवर उकरून खालची सुपीक माती वर आणण्यासाठी आणि कीड व गवताची मुळे उन्हात वाळवण्यासाठी नांगरणी केली जाते.',
      en: 'Deep inversion ploughing opens dense soil layers, buries previous harvest stubbles, and exposes deep pests/larvae to sunlight.',
    },
    pricingPlaceholder: {
      mr: 'दर जाणून घेण्यासाठी संपर्क करा',
      en: 'Contact for best rates',
    },
    pricingUnit: {
      mr: 'प्रति एकर',
      en: 'Per Acre',
    },
    category: 'cultivation',
    imageUrl: 'https://images.unsplash.com/photo-1530267981375-f0de937f5f13?auto=format&fit=crop&w=800&q=80',
    iconName: 'Compass',
  },
  {
    id: 'tractor-trolley',
    name: {
      mr: 'ट्रॉली सेवा (Tractor Trolley)',
      en: 'Tractor Trolley Transport',
    },
    shortDescription: {
      mr: 'शेतीमाल, खते, उसाची वाहतूक, साहित्य आणि आवश्यक वस्तूंची सुरक्षित वाहतूक.',
      en: 'Dependable transportation of crops, sugarcane, fertilizers, sand, gravel and heavy agricultural loads.',
    },
    fullDescription: {
      mr: 'शेतातून गोडाऊन किंवा बाजारसमितीपर्यंत शेतीमाल नेणे, उसाची वाहतूक, शेणखत, विटा, माती किंवा बांधकामाचे साहित्य सुरक्षित व वेळेवर पोहोचवण्यासाठी मजबूत ट्रॉली सेवा.',
      en: 'Sturdy heavy-duty trolley for fast transport of harvested crops to local APMC mandis, organic manure, sugarcane haulage, and farm machinery supplies.',
    },
    pricingPlaceholder: {
      mr: 'दर जाणून घेण्यासाठी संपर्क करा',
      en: 'Contact for best rates',
    },
    pricingUnit: {
      mr: 'प्रति फेरी (Trip) / अंतरानुसार',
      en: 'Per Trip / Distance-based',
    },
    category: 'transport',
    imageUrl: 'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=800&q=80',
    iconName: 'Truck',
    popular: true,
  },
];
