# 🚜 पाटील ट्रॅक्टर व कृषी सेवा (Patil Tractor & Agricultural Services)

> **आधुनिक, विश्वासार्ह व मराठी-प्रथम ट्रॅक्टर आणि शेती सेवा वेबसाइट**  
> A modern, responsive, Marathi-first agricultural & tractor services platform built for local farmers in Maharashtra, India.

---

## 🌾 प्रकल्प परिचय (Project Overview)

हा प्रकल्प महाराष्ट्रातील स्थानिक शेतकऱ्यांना ट्रॅक्टरद्वारे शेतीविषयक विविध सेवा (रोटर, टिलर, बेड पाडणे, वखर, नांगरणी आणि ट्रॉली वाहतूक) सहज शोधता याव्यात, त्यांचे अंदाजे दर समजून घेता यावेत आणि थेट एका क्लिकवर WhatsApp किंवा फोनद्वारे मालकांशी थेट संवाद साधता यावा यासाठी तयार करण्यात आला आहे.

---

## ✨ प्रमुख वैशिष्ट्ये (Key Features)

1. **मराठी भाषा प्रथम (Marathi-First Experience):**
   - वेबसाइट सुरू होताच नैसर्गिक आणि शुद्ध मराठी भाषेत उघडते.
   - वरच्या भागात (Navbar) स्पष्ट भाषेचा पर्याय (मराठी ⇄ English).
   - देवनागरीसाठी 'Noto Sans Devanagari' सुंदर फॉन्ट.

2. **६ प्रमुख शेती सेवा (Initial Agricultural Services):**
   - 🚜 **रोटर (Rotavator):** शेतातील माती भुसभुशीत करण्यासाठी.
   - 🚜 **टिलर (Cultivator / Tiller):** शेतीची खोल मशागत व तण काढण्यासाठी.
   - 🚜 **बेड पाडणे (Bed Making):** कांदा, भाजीपाला व ठिबकसाठी अचूक बेड.
   - 🚜 **वखर (Harrowing / Wakhar):** ढेकळे फोडणे व जमीन सपाट करणे.
   - 🚜 **नांगरणी (Ploughing):** प्राथमिक मशागत व खोल नांगरणी.
   - 🚜 **ट्रॉली सेवा (Tractor Trolley):** शेतीमाल, खते व ऊस वाहतूक.

3. **पारदर्शक व वाटाघाटीयोग्य दर पत्रक (Indicative Pricing):**
   - प्रति एकर (Per Acre), प्रति तास (Per Hour) आणि प्रति फेरी (Per Trip) दर रचना.
   - स्पष्ट अस्वीकरण (Disclaimer): कामाचे स्वरूप, क्षेत्रफळ आणि अंतरानुसार दरांमध्ये वाटाघाटी करता येतील.

4. **थेट संपर्क सुविधा (1-Tap Contact):**
   - **WhatsApp एकत्रीकरण:** `https://wa.me/91YOURNUMBER` द्वारे आपोआप पूर्व-लिखित संदेशासह उघडते.
   - **थेट फोन कॉल:** `tel:+91YOURNUMBER` द्वारे मोबाईलचा डायलर थेट उघडतो.
   - **स्मार्ट WhatsApp मेसेज बिल्डर:** शेतकरी आपली सेवा, एकर आणि गावाचे नाव निवडून एका क्लिकवर तयार मेसेज पाठवू शकतात.
   - **मोबाईल स्टिकी बार:** मोबाईलवर खाली सतत दिसणारे कॉल व WhatsApp बटणे.

5. **प्रशासक-अनुकूल कॉन्फिगरेशन (Admin-Friendly):**
   - संपूर्ण कोड न बदलता केवळ १ फाईल बदलून फोन नंबर, दर व सेवा बदलता येतात.

---

## 🛠️ तंत्रज्ञान (Tech Stack)

- **Frontend:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS (Dark Forest Green, Off-White Cream & Warm Earth tones)
- **Icons:** Lucide React
- **Typography:** Google Noto Sans Devanagari + Inter
- **Deployment:** Vercel / Netlify (मोफत होस्टिंगसाठी सज्ज)

---

## ⚙️ माहिती कशी बदलावी? (How to Update Business Details)

वेबसाइटमधील माहिती बदलण्यासाठी `src/config/` फोल्डरमधील खालील फाईल्स वापरा:

### १. फोन नंबर आणि गाव बदलण्यासाठी: `src/config/business.ts`
```typescript
// तुमच्या वडिलांचा १० आकडी मोबाईल नंबर येथे टाका:
export const RAW_PHONE_NUMBER = '9876543210'; // येथे खरा नंबर टाका
export const COUNTRY_CODE = '91';

// व्यवसायाचे नाव व पत्ता:
export const businessConfig: BusinessConfig = {
  businessName: {
    mr: 'पाटील ट्रॅक्टर व शेती सेवा',
    en: 'Patil Tractor & Agricultural Services',
  },
  location: {
    village: { mr: 'तुमचे गाव', en: 'Your Village' },
    taluka: { mr: 'तुमचा तालुका', en: 'Your Taluka' },
    district: { mr: 'तुमचा जिल्हा', en: 'Your District' },
    // ...
  }
};
```

### २. सेवा किंवा दर बदलण्यासाठी: `src/config/services.ts`
- नवीन सेवा जोडण्यासाठी फक्त नवीन ऑब्जेक्ट समाविष्ट करा.
- दर व मोजण्याचे एकक (प्रति एकर / प्रति तास) बदलू शकता.

### ३. मजकूर बदलण्यासाठी: `src/config/translations.ts`
- मराठी व इंग्रजी मजकूर येथे स्वतंत्रपणे ठेवला आहे.

---

## 🚀 स्थानिक पातळीवर कसे चालवावे? (Local Setup)

```bash
# १. अवलंबित्व इन्स्टॉल करा
npm install

# २. डेव्हलपमेंट सर्व्हर सुरू करा
npm run dev

# ३. प्रोडक्शन बिल्ड तपासा
npm run build
```

---

## 🌐 मोफत वेबसाइट कशी लाईव्ह करावी? (Free Deployment to Vercel / Netlify)

### पर्याय १: Vercel द्वारे (शिफारस केलेला)
1. हे प्रोजेक्ट GitHub वर नवीन रिपॉझिटरीमध्ये पुश (Push) करा:
   ```bash
   git init
   git add .
   git commit -m "Initial tractor services website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
2. [vercel.com](https://vercel.com) वर मोफत लॉगिन करा.
3. **Add New Project** वर क्लिक करून तुमची GitHub रिपॉझिटरी निवडा.
4. **Deploy** दाबा! २ मिनिटांत तुमची वेबसाइट मोफत SSL (HTTPS) सह लाईव्ह होईल.

### पर्याय २: Netlify द्वारे
- [netlify.com](https://netlify.com) वर जाऊन तुमची GitHub Repo कनेक्ट करा. प्रोजेक्टमध्ये आधीच `netlify.toml` समाविष्ट आहे.

---

## 📄 परवाना व श्रेय (License)
हा प्रकल्प स्थानिक शेतकऱ्यांच्या सोयीसाठी तयार करण्यात आला आहे.
सर्व हक्क राखीव.
