import { businessConfig } from './business';
import { agriculturalServices } from './services';
import { fieldServiceRates, trolleyDistanceRates } from './pricing';

export function getLocalAssistantReply(
  query: string,
  lang: 'mr' | 'en' | 'hinglish'
): string {
  const q = (query || '').trim();
  const qLow = q.toLowerCase();

  const hasAny = (terms: string[]) => terms.some((t) => qLow.includes(t) || q.includes(t));

  // Detect topic intents across Marathi, English, Hinglish
  const asksContract = hasAny(['ठेका', 'उक्त', 'ukta', 'theka', 'contract', 'संपूर्ण शेत', 'whole farm']);
  const asksTrolley = hasAny(['ट्रॉली', 'trolley', 'वाहतूक', 'transport', 'भाडे', 'अंतर', 'km', 'किमी']);
  const asksRates = hasAny(['दर', 'भाव', 'किती', 'rate', 'rates', 'price', 'pricing', 'cost', 'kitna', 'bhav', 'rupee', '₹']);
  const asksRotavatorBed = hasAny(['रोटर', 'rotavator', 'rotor', 'बेड', 'bed', 'टिलर', 'tiller', 'वखर', 'wakhar', 'नांगर', 'nagar', 'nangarni']);
  const asksServices = hasAny(['सेवा', 'service', 'services', 'seva', 'tractor', 'ट्रॅक्टर', 'काम', 'कोणकोणत्या']);
  const asksLocationContact = hasAny(['गाव', 'पत्ता', 'कुपखेडा', 'खुपखेडा', 'बागलाण', 'संपर्क', 'नंबर', 'फोन', 'वेळ', 'location', 'address', 'kupkheda', 'khupkheda', 'where', 'contact', 'phone', 'whatsapp', 'hours', 'kahan', 'number', 'sampark', 'radius']);
  const asksInquiry = hasAny(['विनंती', 'चौकशी', 'बुकिंग', 'फॉर्म', 'book', 'booking', 'inquiry', 'request', 'form', 'submit']);

  if (asksContract) {
    if (lang === 'mr') {
      return `होय, संपूर्ण शेतातील कामासाठी "ठेका पद्धत (उक्त)" उपलब्ध आहे.\n\n• प्रति एकर किंवा प्रति तास दराऐवजी संपूर्ण शेतासाठी एकत्रित रक्कम बोलणी करून ठरवता येते.\n• कोणतीही ठराविक रक्कम नाही — क्षेत्रफळ व कामानुसार थेट ${businessConfig.ownerName.mr} (${businessConfig.phone.display}) यांच्याशी बोलून दर ठरतो.\n\nतुम्ही दर विभागातील "ठेका पद्धतीसाठी संपर्क करा" बटणावर क्लिक करून किंवा सेवा चौकशी फॉर्म भरून WhatsApp वर विनंती पाठवू शकता.`;
    }
    if (lang === 'hinglish') {
      return `Haan, poore khet ke kaam ke liye "Theka / Ukta (Contract-Based Pricing)" available hai.\n\n• Per-acre ya per-hour ki jagah poore khet ke liye ek combined negotiated amount decide kar sakte hain.\n• Direct baat karke rate fix hoga: ${businessConfig.ownerName.en} (${businessConfig.phone.display}).`;
    }
    return `Yes, Contract-Based Pricing (Theka / Ukta) is available for covering your entire agricultural land under one negotiated amount instead of hourly or per-acre pricing.\n\nNo fixed contract rate is published — please discuss directly with ${businessConfig.ownerName.en} at ${businessConfig.phone.display} or click "Contact for Contract Pricing" on the page.`;
  }

  if (asksTrolley && !asksServices) {
    if (lang === 'mr') {
      const bands = trolleyDistanceRates
        .map((b) => `• ${b.distanceLabel.mr}: ${b.rateText.mr}`)
        .join('\n');
      return `कृषी ट्रॉली वाहतूक दर (सर्व दर बोलणीयोग्य आहेत):\n${bands}\n\nटीप: इतर अंतरासाठी वाहतुकीचे दर फोनवर बोलून ठरवले जातील. सर्व दर बोलणी करून ठरवले जातील.\nथेट संपर्क: ${businessConfig.phone.display}`;
    }
    const bandsEn = trolleyDistanceRates
      .map((b) => `• ${b.distanceLabel.en}: ${b.rateText.en}`)
      .join('\n');
    return `Agricultural Trolley Transport Rates (All rates negotiable):\n${bandsEn}\n\nNote: Transportation charges for other distances will be decided through a phone call. All rates are negotiable.\nContact: ${businessConfig.phone.display}`;
  }

  if (asksRates || asksRotavatorBed) {
    if (lang === 'mr') {
      const fieldLines = fieldServiceRates
        .map((r) => `• ${r.serviceName.mr}: ${r.rateDisplay.mr}`)
        .join('\n');
      return `देवरे ट्रॅक्टर व कृषी सेवा — संदर्भ दर (सर्व दर बोलणीयोग्य आहेत):\n\n${fieldLines}\n• कृषी ट्रॉली: ५–७ किमी ₹1,000 | ८–१९ किमी ₹2,000 | २०–३० किमी ₹2,500 (५ किमी पेक्षा कमी व ३० किमी पेक्षा जास्त अंतरासाठी फोनवर बोलून ठरवले जातील)\n• संपूर्ण शेतासाठी "ठेका पद्धत (उक्त)" सुविधाही उपलब्ध आहे.\n\nअंतिम दर व वेळेसाठी थेट ${businessConfig.ownerName.mr} (${businessConfig.phone.display}) यांच्याशी संपर्क साधा.`;
    }
    if (lang === 'hinglish') {
      const fieldLinesEn = fieldServiceRates
        .map((r) => `• ${r.serviceName.en}: ${r.rateDisplay.en}`)
        .join('\n');
      return `Deore Tractor & Agricultural Services — Reference Rates (All rates negotiable):\n\n${fieldLinesEn}\n• Agricultural Trolley: 5–7 km ₹1,000 | 8–19 km ₹2,000 | 20–30 km ₹2,500 (below 5 km & above 30 km via call)\n• Contract-Based Pricing (Ukta / Theka) bhi available hai.\n\nFinal rate aur availability ke liye call karein: ${businessConfig.phone.display}`;
    }
    const fieldLinesEn = fieldServiceRates
      .map((r) => `• ${r.serviceName.en}: ${r.rateDisplay.en}`)
      .join('\n');
    return `Deore Tractor & Agricultural Services — Service Rates (All rates negotiable):\n\n${fieldLinesEn}\n• Agricultural Trolley: 5–7 km ₹1,000 | 8–19 km ₹2,000 | 20–30 km ₹2,500 (below 5 km & above 30 km on phone call)\n• Contract-Based Pricing (Theka / Ukta) is also available for whole-farm work.\n\nCall ${businessConfig.ownerName.en} at ${businessConfig.phone.display} to discuss and confirm.`;
  }

  if (asksServices) {
    if (lang === 'mr') {
      const list = agriculturalServices.map((s, idx) => `${idx + 1}. ${s.name.mr}`).join('\n');
      return `देवरे ट्रॅक्टर व कृषी सेवा येथे खालील ६ सेवा उपलब्ध आहेत:\n\n${list}\n\n• आमच्या सेवा कुपखेडा गावापासून २० किमी परिसरात उपलब्ध आहेत (ट्रॉली वाहतुकीसाठी २०–३० किमी दर लागू; ३० किमी पेक्षा जास्त अंतरासाठी संपर्क साधा).\n• सर्व दर बोलणीयोग्य आहेत व ठेका पद्धत (उक्त) उपलब्ध आहे.\n\nसंपर्क: ${businessConfig.phone.display}`;
    }
    const listEn = agriculturalServices.map((s, idx) => `${idx + 1}. ${s.name.en}`).join('\n');
    return `Deore Tractor & Agricultural Services offers six tractor-based agricultural services:\n\n${listEn}\n\n• Our agricultural services are available within a 20 km radius of Kupkheda village (20–30 km rate applies only to Agricultural Trolley transport; contact owner above 30 km).\n• All rates are negotiable and Contract-Based Pricing is available.\n\nContact: ${businessConfig.phone.display}`;
  }

  if (asksLocationContact) {
    if (lang === 'mr') {
      return `${businessConfig.businessName.mr}\n• मालक: ${businessConfig.ownerName.mr}\n• पत्ता: ${businessConfig.location.displayText.mr}\n• सेवा क्षेत्र: ${businessConfig.location.serviceArea.mr} (फक्त ट्रॉली वाहतुकीसाठी २०–३० किमी दर लागू; ३० किमी पेक्षा जास्त अंतरासाठी संपर्क साधा)\n• फोन व WhatsApp: ${businessConfig.phone.display}\n• संपर्क वेळ: ${businessConfig.operatingHours.mr}`;
    }
    if (lang === 'hinglish') {
      return `${businessConfig.businessName.en}\n• Owner: ${businessConfig.ownerName.en}\n• Location: ${businessConfig.location.displayText.en}\n• Service Area: ${businessConfig.location.serviceArea.en}\n• Phone & WhatsApp: ${businessConfig.phone.display}\n• Contact Hours: ${businessConfig.operatingHours.en}`;
    }
    return `${businessConfig.businessName.en}\n• Owner: ${businessConfig.ownerName.en}\n• Location: ${businessConfig.location.displayText.en}\n• Service Area: ${businessConfig.location.serviceArea.en} (separate 20–30 km rate applies only to trolley transport; above 30 km contact owner)\n• Phone & WhatsApp: ${businessConfig.phone.display}\n• Contact Hours: ${businessConfig.operatingHours.en}`;
  }

  if (asksInquiry) {
    if (lang === 'mr') {
      return `सेवा विनंती पाठवण्यासाठी:\n१) वेबसाइटवरील संपर्क विभागात तुमचे नाव, मोबाईल नंबर, गाव आणि हवी असलेली सेवा भरा.\n२) "WhatsApp वर चौकशी पाठवा" बटणावर क्लिक करताच सविस्तर माहिती WhatsApp वर उघडेल.\n३) सर्व विनंत्या थेट ${businessConfig.ownerName.mr} (${businessConfig.phone.display}) यांच्या निश्चितीनंतरच पक्क्या होतात.`;
    }
    return `To submit a service inquiry:\n1. Fill in your Name, Mobile Number, Village, and Required Service in the Contact section form.\n2. Tap "Send Inquiry on WhatsApp" — WhatsApp opens immediately with your detailed inquiry.\n3. All requests remain subject to direct confirmation from ${businessConfig.ownerName.en} (${businessConfig.phone.display}).`;
  }

  if (lang === 'mr') {
    return `${businessConfig.businessName.mr} (${businessConfig.location.displayText.mr}):\nरोटर (₹1,200/तास), टिलर (₹1,800/एकर), बेड पाडणे (₹1,500/एकर), वखर (₹1,500/एकर), नांगरणी (₹1,800/एकर), कृषी ट्रॉली आणि ठेका पद्धत (उक्त) सेवा कुपखेडा गावापासून २० किमी परिसरात उपलब्ध आहेत. सर्व दर बोलणीयोग्य आहेत.\n\nथेट संपर्क: ${businessConfig.phone.display}`;
  }
  return `${businessConfig.businessName.en} (${businessConfig.location.displayText.en}):\nWe offer Rotavator (₹1,200/hr), Tiller (₹1,800/acre), Bed Shaping (₹1,500/acre), Vakhar (₹1,500/acre), Nangarni (₹1,800/acre), Agricultural Trolley, and Contract-Based Pricing within a 20 km radius of Kupkheda village. All rates are negotiable.\n\nDirect contact: ${businessConfig.phone.display}`;
}
