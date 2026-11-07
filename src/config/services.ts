import type { ServiceItem } from '../types';

/**
 * =====================================================================
 * AGRICULTURAL SERVICES CONFIGURATION (कृषी सेवा यादी)
 * DEORE TRACTOR & AGRICULTURAL SERVICES / देवरे ट्रॅक्टर व कृषी सेवा
 * =====================================================================
 * All service details, images, descriptions and pricing placeholders.
 * All images are verified high-quality agricultural tractor photos.
 * Note: Actual tractor and implement photos can be placed here later.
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
      mr: 'शेतातील माती भुसभुशीत व बारीक करण्यासाठी आधुनिक रोटर मारून मिळेल.',
      en: 'Efficient soil pulverization and fine seedbed preparation using heavy-duty rotavator.',
    },
    fullDescription: {
      mr: 'पिकांच्या पेरणी किंवा लागवडीपूर्वी जमिनीतील माती बारीक, भुसभुशीत आणि समतल करण्यासाठी रोटरचा वापर केला जातो. शेणखत मिसळण्यासाठी आणि सेंद्रिय कचरा जमिनीत गाडण्यासाठी अत्यंत फायदेशीर.',
      en: 'Used before sowing or planting to pulverize and level soil, mix farmyard manure, and incorporate crop residues uniformly into the earth.',
    },
    pricingPlaceholder: {
      mr: 'दर जाणून घेण्यासाठी संपर्क साधा.',
      en: 'Contact us to know rates.',
    },
    pricingUnit: {
      mr: 'प्रति एकर / प्रति तास',
      en: 'Per Acre / Per Hour',
    },
    pricingNote: {
      mr: 'सर्व दर वाटाघाटीनुसार ठरवले जातील.',
      en: 'All rates determined by negotiation.',
    },
    category: 'field-prep',
    // Verified working: Tractor with rotavator tilling soil
    imageUrl: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=800&q=80',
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
      mr: 'शेतीची खोल मशागत आणि माती मोकळी करण्यासाठी दर्जेदार टिलर सेवा.',
      en: 'Deep soil aeration, weed uprooting and thorough cultivation with multi-tyne tractor cultivator.',
    },
    fullDescription: {
      mr: 'जमिनीची खोलवर मशागत करून माती मोकळी करणे, तण नष्ट करणे आणि हवेचे प्रमाण वाढवण्यासाठी टिलर उपयुक्त ठरतो. बागायत व कोरडवाहू शेतीसाठी परिपूर्ण काम.',
      en: 'Provides aeration, breaks the dense upper crust, clears deep-rooted weeds, and prepares soft ground for secondary tillage operations.',
    },
    pricingPlaceholder: {
      mr: 'दर जाणून घेण्यासाठी संपर्क साधा.',
      en: 'Contact us to know rates.',
    },
    pricingUnit: {
      mr: 'प्रति एकर / प्रति तास',
      en: 'Per Acre / Per Hour',
    },
    pricingNote: {
      mr: 'सर्व दर वाटाघाटीनुसार ठरवले जातील.',
      en: 'All rates determined by negotiation.',
    },
    category: 'cultivation',
    // Verified working: Tractor with multi-shank cultivator tilling ground
    imageUrl: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=800&q=80',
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
      mr: 'पिकांच्या लागवडीसाठी व ठिबकसाठी योग्य आकाराचे व अंतराचे बेड तयार करून मिळतील.',
      en: 'Precision raised bed making and furrowing for onions, vegetables, ginger, and drip crops.',
    },
    fullDescription: {
      mr: 'कांदा, अद्रक, हळद, भाजीपाला व ठिबक सिंचनावरील पिकांसाठी अचूक रुंदीचे व उंचीचे वाफे (बेड) ट्रॅक्टर बेड मेकरने एका फेरीत परिपूर्ण पाडून मिळतील.',
      en: 'Creates uniform raised planting beds with proper drainage furrows, ideal for drip irrigation pipelines and vegetable horticulture.',
    },
    pricingPlaceholder: {
      mr: 'दर जाणून घेण्यासाठी संपर्क साधा.',
      en: 'Contact us to know rates.',
    },
    pricingUnit: {
      mr: 'प्रति एकर',
      en: 'Per Acre',
    },
    pricingNote: {
      mr: 'सर्व दर वाटाघाटीनुसार ठरवले जातील.',
      en: 'All rates determined by negotiation.',
    },
    category: 'field-prep',
    // Verified working: Tractor creating raised planting beds/ridges in farm
    imageUrl: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=800&q=80',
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
      en: 'Secondary tillage, clod crushing and fine surface leveling with tractor disc harrow.',
    },
    fullDescription: {
      mr: 'नांगरणीनंतर शेतात झालेली मोठी ढेकळे फोडणे, जमीन सपाट करणे आणि तण काढून टाकण्यासाठी वखराची पाळी अत्यंत आवश्यक असते.',
      en: 'Essential secondary tillage to break hard clods, crush lumps, smooth topsoil, and provide uniform soil condition for sowing.',
    },
    pricingPlaceholder: {
      mr: 'दर जाणून घेण्यासाठी संपर्क साधा.',
      en: 'Contact us to know rates.',
    },
    pricingUnit: {
      mr: 'प्रति एकर',
      en: 'Per Acre',
    },
    pricingNote: {
      mr: 'सर्व दर वाटाघाटीनुसार ठरवले जातील.',
      en: 'All rates determined by negotiation.',
    },
    category: 'cultivation',
    // Verified working: Tractor disc harrow breaking clods and leveling
    imageUrl: 'https://images.unsplash.com/photo-1590682680695-43b964a3ae17?auto=format&fit=crop&w=800&q=80',
    iconName: 'Trowel',
  },
  {
    id: 'ploughing-nangarani',
    name: {
      mr: 'नांगरणी (Ploughing)',
      en: 'Ploughing / Deep Tillage',
    },
    shortDescription: {
      mr: 'शेतीची प्राथमिक मशागत, खोल नांगरणी करून खालची सुपीक माती वर आणणे.',
      en: 'Primary heavy deep ploughing to open dense soil layers and improve aeration.',
    },
    fullDescription: {
      mr: 'हंगामाच्या सुरुवातीला कडक झालेली जमीन खोलवर उकरून खालची सुपीक माती वर आणण्यासाठी आणि कीड व गवताची मुळे उन्हात वाळवण्यासाठी खोल नांगरणी केली जाते.',
      en: 'Deep inversion ploughing opens dense soil layers, buries previous harvest stubble, and exposes deep pests/larvae to sunlight.',
    },
    pricingPlaceholder: {
      mr: 'दर जाणून घेण्यासाठी संपर्क साधा.',
      en: 'Contact us to know rates.',
    },
    pricingUnit: {
      mr: 'प्रति एकर',
      en: 'Per Acre',
    },
    pricingNote: {
      mr: 'सर्व दर वाटाघाटीनुसार ठरवले जातील.',
      en: 'All rates determined by negotiation.',
    },
    category: 'cultivation',
    // Verified working: Heavy tractor ploughing soil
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
      mr: 'शेतीमाल, खते, ऊस, साहित्य आणि आवश्यक वस्तूंची विश्वासार्ह वाहतूक.',
      en: 'Reliable haulage of farm produce, sugarcane, fertilizers, manure and agricultural materials.',
    },
    fullDescription: {
      mr: 'शेतातून गोडाऊन किंवा बाजारसमितीपर्यंत शेतीमाल नेणे, उसाची वाहतूक, शेणखत, विटा, माती किंवा बांधकामाचे साहित्य सुरक्षित व वेळेवर पोहोचवण्यासाठी मजबूत ट्रॉली सेवा.',
      en: 'Sturdy heavy-duty trolley for fast transport of harvested crops to local APMC mandis, organic manure, sugarcane haulage, and farm machinery supplies.',
    },
    pricingPlaceholder: {
      mr: 'दर जाणून घेण्यासाठी संपर्क साधा.',
      en: 'Contact us to know rates.',
    },
    pricingUnit: {
      mr: 'प्रति फेरी (Trip) / अंतरानुसार',
      en: 'Per Trip / Distance-based',
    },
    pricingNote: {
      mr: 'सर्व दर वाटाघाटीनुसार ठरवले जातील.',
      en: 'All rates determined by negotiation.',
    },
    category: 'transport',
    // Verified working: Tractor with heavy haulage trolley/trailer
    imageUrl: 'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=800&q=80',
    iconName: 'Truck',
    popular: true,
  },
];
