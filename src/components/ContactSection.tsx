import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { businessConfig, getWhatsAppGeneralLink } from '../config/business';
import { agriculturalServices } from '../config/services';
import { Phone, MessageCircle, MapPin, Clock, Send, Sparkles, Compass, CheckCircle } from 'lucide-react';

export const ContactSection: React.FC = () => {
  const { language, t } = useLanguage();

  // Interactive WhatsApp message builder state
  const [selectedService, setSelectedService] = useState(agriculturalServices[0].id);
  const [fieldArea, setFieldArea] = useState('२ एकर');
  const [villageName, setVillageName] = useState('');
  const [notes, setNotes] = useState('');

  const currentServiceObj = agriculturalServices.find((s) => s.id === selectedService) || agriculturalServices[0];

  const handleSendCustomInquiry = (e: React.FormEvent) => {
    e.preventDefault();

    const serviceName = currentServiceObj.name[language];
    const areaText = fieldArea.trim() || (language === 'mr' ? '२ एकर' : '2 Acres');
    const locationText = villageName.trim() || (language === 'mr' ? 'स्थानिक परिसर' : 'Local area');

    let message = '';
    if (language === 'mr') {
      message = `नमस्कार, मी तुमची Deore Tractor & Agricultural Services ही वेबसाइट पाहिली. मला ट्रॅक्टरच्या शेतीकामासाठी माहिती आणि दर जाणून घ्यायचे आहेत:\n\n🚜 सेवा: ${serviceName}\n🌾 क्षेत्रफळ/काम: ${areaText}\n📍 गाव/पत्ता: ${locationText}${
        notes.trim() ? `\n📝 अतिरिक्त माहिती: ${notes.trim()}` : ''
      }\n\nकृपया संपर्क साधावा. धन्यवाद!`;
    } else {
      message = `Hello, I visited your Deore Tractor & Agricultural Services website. I would like to inquire about tractor agricultural operations and rates:\n\n🚜 Service: ${serviceName}\n🌾 Area/Work: ${areaText}\n📍 Location: ${locationText}${
        notes.trim() ? `\n📝 Additional Note: ${notes.trim()}` : ''
      }\n\nPlease get in touch. Thank you!`;
    }

    const waUrl = `https://wa.me/${businessConfig.whatsapp.number}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="contact" className="py-20 bg-cream-50 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs sm:text-sm font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>{t.contact.badge}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-agri-950 tracking-tight mb-4">
            {t.contact.heading}
          </h2>
          <p className="text-base sm:text-lg text-agri-700 font-normal leading-relaxed">
            {t.contact.subheading}
          </p>
        </div>

        {/* Top 4 Quick Contact Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {/* Card 1: Direct Phone Call */}
          <div className="bg-white rounded-2xl p-6 border border-agri-200/90 shadow-soft hover:shadow-card transition-all flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-agri-50 border border-agri-200 text-agri-800 flex items-center justify-center mb-4">
                <Phone className="w-6 h-6 text-agri-700" />
              </div>
              <h3 className="text-base font-bold text-agri-950 mb-1">{t.contact.callTitle}</h3>
              <p className="text-xs text-agri-600 mb-3">{t.contact.callDesc}</p>
              <p className="text-base sm:text-lg font-extrabold text-agri-900 tracking-wide mb-4">
                {businessConfig.phone.display}
              </p>
            </div>
            <a
              href={businessConfig.phone.telLink}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-agri-800 hover:bg-agri-900 text-white text-xs sm:text-sm font-bold shadow-sm transition-all"
            >
              <Phone className="w-4 h-4 text-amberGold-400" />
              <span>{t.contact.directCallBtn}</span>
            </a>
          </div>

          {/* Card 2: WhatsApp Chat */}
          <div className="bg-white rounded-2xl p-6 border border-emerald-200 shadow-soft hover:shadow-card transition-all flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mb-4">
                <MessageCircle className="w-6 h-6 text-emerald-600 fill-emerald-600/20" />
              </div>
              <h3 className="text-base font-bold text-agri-950 mb-1">{t.contact.whatsappTitle}</h3>
              <p className="text-xs text-agri-600 mb-3">{t.contact.whatsappDesc}</p>
              <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 p-2 rounded-lg mb-4">
                {language === 'mr' ? '२४/७ मेसेज पाठवू शकता' : 'Send message anytime'}
              </p>
            </div>
            <a
              href={getWhatsAppGeneralLink(language)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-md transition-all"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>{t.contact.whatsappChatBtn}</span>
            </a>
          </div>

          {/* Card 3: Location */}
          <div className="bg-white rounded-2xl p-6 border border-agri-200/90 shadow-soft flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-agri-50 border border-agri-200 text-agri-800 flex items-center justify-center mb-4">
                <MapPin className="w-6 h-6 text-agri-700" />
              </div>
              <h3 className="text-base font-bold text-agri-950 mb-1">{t.contact.locationTitle}</h3>
              <p className="text-xs text-agri-600 mb-3">{t.contact.locationDesc}</p>
              <div className="text-xs font-medium text-agri-800 space-y-1 mb-4">
                <p className="font-bold text-agri-950 text-sm">📍 {businessConfig.location.displayText[language]}</p>
                <p className="text-agri-600">
                  {language === 'mr' ? 'गाव: लवकरच निश्चित होईल' : 'Village: Pending confirmation'}
                </p>
                <p className="text-emerald-700 font-semibold">{businessConfig.location.serviceArea[language]}</p>
              </div>
            </div>
            <div className="pt-2 border-t border-agri-100 text-[11px] text-agri-500 font-medium">
              {language === 'mr' ? 'बागलाण व नाशिक परिसरातील सर्व शेतकऱ्यांना सेवा' : 'Serving all farmers across Baglan & Nashik'}
            </div>
          </div>

          {/* Card 4: Operating Hours */}
          <div className="bg-white rounded-2xl p-6 border border-agri-200/90 shadow-soft flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-agri-50 border border-agri-200 text-agri-800 flex items-center justify-center mb-4">
                <Clock className="w-6 h-6 text-amberGold-600" />
              </div>
              <h3 className="text-base font-bold text-agri-950 mb-1">{t.contact.hoursTitle}</h3>
              <p className="text-xs text-agri-600 mb-3">{t.contact.hoursDesc}</p>
              <div className="p-3 bg-amberGold-50 border border-amberGold-200 rounded-xl mb-4 text-xs font-bold text-amberGold-900">
                {businessConfig.operatingHours[language]}
              </div>
            </div>
            <div className="pt-2 border-t border-agri-100 text-[11px] text-agri-500 font-medium">
              {language === 'mr' ? 'हंगामात तातडीची सेवा उपलब्ध' : 'Urgent seasonal tillage handled'}
            </div>
          </div>
        </div>

        {/* Interactive WhatsApp Message Builder & Map Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Quick WhatsApp Inquiry Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-agri-200 shadow-card">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800">
                <Send className="w-5 h-5 text-emerald-700" />
              </div>
              <h3 className="text-xl font-bold text-agri-950">
                {t.contact.interactiveTitle}
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-agri-600 mb-6">
              {t.contact.interactiveSubtitle}
            </p>

            <form onSubmit={handleSendCustomInquiry} className="space-y-4">
              <div>
                <label className="block text-xs sm:text-sm font-bold text-agri-900 mb-1.5">
                  {t.contact.labelSelectService}
                </label>
                <select
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-agri-300 focus:outline-none focus:ring-2 focus:ring-agri-600 bg-white text-sm font-medium text-agri-950"
                >
                  {agriculturalServices.map((svc) => (
                    <option key={svc.id} value={svc.id}>
                      {svc.name[language]} ({svc.pricingUnit[language]})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-agri-900 mb-1.5">
                    {t.contact.labelAcres}
                  </label>
                  <input
                    type="text"
                    value={fieldArea}
                    onChange={(e) => setFieldArea(e.target.value)}
                    placeholder={language === 'mr' ? 'उदा. २ एकर / ५ तास' : 'e.g. 2 Acres / 4 Hours'}
                    className="w-full px-4 py-3 rounded-xl border border-agri-300 focus:outline-none focus:ring-2 focus:ring-agri-600 bg-white text-sm text-agri-950"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-bold text-agri-900 mb-1.5">
                    {t.contact.labelVillage}
                  </label>
                  <input
                    type="text"
                    value={villageName}
                    onChange={(e) => setVillageName(e.target.value)}
                    placeholder={t.contact.placeholderVillage}
                    className="w-full px-4 py-3 rounded-xl border border-agri-300 focus:outline-none focus:ring-2 focus:ring-agri-600 bg-white text-sm text-agri-950"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-agri-900 mb-1.5">
                  {language === 'mr' ? 'अतिरिक्त माहिती (ऐच्छिक):' : 'Additional Note (Optional):'}
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={
                    language === 'mr'
                      ? 'उदा. कधी काम सुरू करायचे आहे किंवा इतर सूचना...'
                      : 'e.g., preferred start date or specific crop...'
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-agri-300 focus:outline-none focus:ring-2 focus:ring-agri-600 bg-white text-sm text-agri-950 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2.5 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-base shadow-lg hover:shadow-emerald-600/30 transition-all active:scale-95"
              >
                <MessageCircle className="w-5 h-5 fill-white" />
                <span>{t.contact.btnSendInquiry}</span>
              </button>

              <div className="flex items-center justify-center gap-2 text-xs text-agri-600 pt-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  {language === 'mr'
                    ? 'बटन दाबताच तुमच्या मोबाइलवर WhatsApp आपोआप उघडेल.'
                    : 'Tapping this directly opens WhatsApp with your pre-filled inquiry.'}
                </span>
              </div>
            </form>
          </div>

          {/* Right: Location Map / Area Card */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-agri-200 shadow-card flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <Compass className="w-5 h-5 text-agri-700" />
                <h3 className="text-xl font-bold text-agri-950">
                  {language === 'mr' ? 'सेवा परिसर व नकाशा' : 'Service Area & Map'}
                </h3>
              </div>

              <p className="text-xs sm:text-sm text-agri-700 leading-relaxed mb-4">
                {language === 'mr'
                  ? 'आम्ही स्थानिक तालुका आणि परिसरातील सर्व गावांमध्ये ट्रॅक्टर घेऊन वेळेवर पोहोचतो. अचूक लोकेशनसाठी WhatsApp वर लोकेशन शेअर करू शकता.'
                  : 'We operate across local taluka and neighboring villages. You can share your live farm location directly over WhatsApp.'}
              </p>

              {/* Map Placeholder Graphic / Embed */}
              <div className="relative h-56 rounded-2xl overflow-hidden bg-agri-100 border border-agri-200 mb-6 flex items-center justify-center">
                {/* Fallback decorative stylized map view */}
                <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#1b4332_1px,transparent_1px)] [background-size:16px_16px]" />
                <div className="relative z-10 text-center p-4">
                  <div className="w-12 h-12 rounded-full bg-agri-800 text-amberGold-400 flex items-center justify-center mx-auto mb-2 shadow-lg animate-bounce">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <h4 className="font-extrabold text-sm text-agri-950">
                    {businessConfig.location.displayText[language]}
                  </h4>
                  <p className="text-xs text-agri-700 font-medium mt-1">
                    {language === 'mr' ? 'गाव: लवकरच निश्चित होईल' : 'Village: Pending confirmation'}
                  </p>
                  <span className="inline-block mt-2 px-3 py-1 rounded-full bg-white text-[11px] font-bold text-agri-800 border border-agri-300 shadow-sm">
                    {language === 'mr' ? 'बागलाण व नाशिक परिसर' : 'Baglan & Nashik Region'}
                  </span>
                </div>
              </div>
            </div>

            {/* Configurable note */}
            <div className="p-4 rounded-xl bg-cream-100 border border-earth-200 text-xs text-earth-800 leading-relaxed">
              <span className="font-bold">📍 {language === 'mr' ? 'टीप:' : 'Location Note:'}</span>{' '}
              {language === 'mr'
                ? 'अचूक शेताचे लोकेशन शेतकरी WhatsApp वर थेट शेअर करू शकतात. गावाचे नाव निश्चित झाल्यावर गुगल मॅप पिन अपडेट केला जाईल.'
                : 'Farmers can share their exact live field location directly via WhatsApp. Map pin will be updated upon village confirmation.'}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
