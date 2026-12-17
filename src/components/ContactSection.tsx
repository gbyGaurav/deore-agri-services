import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/useLanguage';
import { businessConfig, getWhatsAppGeneralLink } from '../config/business';
import { agriculturalServices } from '../config/services';
import { CONTRACT_PREFILL_TEXT } from '../config/pricing';
import { submitInquiry } from '../config/api';
import type { ServiceId } from '../types';
import { Phone, MessageCircle, MapPin, Clock, Send, Sparkles, CheckCircle, AlertCircle, FileCheck2 } from 'lucide-react';

interface ContactSectionProps {
  selectedService: ServiceId;
  onServiceChange: (serviceId: ServiceId) => void;
  inquiryIntent?:
    | { mode: 'service'; serviceId: ServiceId; nonce: number }
    | { mode: 'contract'; nonce: number }
    | null;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  selectedService,
  onServiceChange,
  inquiryIntent,
}) => {
  const { language, t } = useLanguage();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [village, setVillage] = useState('');
  const [areaOrDuration, setAreaOrDuration] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [notes, setNotes] = useState('');
  const [isContractPricing, setIsContractPricing] = useState(false);
  const [whatsappConsent, setWhatsappConsent] = useState(true);
  const [websiteHp, setWebsiteHp] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [slowWakeupNotice, setSlowWakeupNotice] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    ok: boolean;
    text: string;
    waUrl?: string;
  } | null>(null);

  const currentServiceObj =
    agriculturalServices.find((s) => s.id === selectedService) || agriculturalServices[0];

  useEffect(() => {
    if (!inquiryIntent) return;
    if (inquiryIntent.mode === 'contract') {
      setIsContractPricing(true);
      setNotes(CONTRACT_PREFILL_TEXT);
      return;
    }
    setIsContractPricing(false);
    const svc =
      agriculturalServices.find((s) => s.id === inquiryIntent.serviceId) || agriculturalServices[0];
    setNotes(
      language === 'mr'
        ? `${svc.name.mr} — दर व उपलब्धतेसाठी चौकशी`
        : `${svc.name.en} — Inquiry for availability and rate`
    );
    // Only re-prefill when user explicitly clicks a service/contract CTA
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inquiryIntent]);

  const handleToggleContractPricing = (checked: boolean) => {
    setIsContractPricing(checked);
    if (checked) {
      if (!notes.includes(CONTRACT_PREFILL_TEXT)) {
        setNotes((prev) =>
          prev.trim() ? `${CONTRACT_PREFILL_TEXT}\n${prev.trim()}` : CONTRACT_PREFILL_TEXT
        );
      }
    } else if (notes.trim() === CONTRACT_PREFILL_TEXT) {
      setNotes('');
    }
  };

  const finalNotes = isContractPricing && !notes.includes(CONTRACT_PREFILL_TEXT)
    ? (notes.trim() ? `${CONTRACT_PREFILL_TEXT}\n${notes.trim()}` : CONTRACT_PREFILL_TEXT)
    : notes.trim();

  const buildLocalWhatsAppUrl = () => {
    const serviceName = currentServiceObj.name[language];
    const areaText = areaOrDuration.trim() || '-';
    const villageText = village.trim() || businessConfig.location.village[language];
    const dateText = preferredDate.trim() || '-';
    const noteText = finalNotes;

    const message =
      language === 'mr'
        ? `नमस्कार, मी देवरे ट्रॅक्टर व कृषी सेवा वेबसाइटवरून सेवा विनंती पाठवत आहे:\nनाव: ${customerName.trim() || '-'}\nमोबाईल: ${phone.trim() || '-'}\nगाव: ${villageText}\nसेवा: ${serviceName}\nक्षेत्रफळ/वेळ: ${areaText}\nतारीख: ${dateText}${noteText ? `\nटीप: ${noteText}` : ''}`
        : `Hello, I am sending a service inquiry from the Deore Tractor & Agricultural Services website:\nName: ${customerName.trim() || '-'}\nPhone: ${phone.trim() || '-'}\nVillage: ${villageText}\nService: ${serviceName}\nArea/Duration: ${areaText}\nPreferred Date: ${dateText}${noteText ? `\nNote: ${noteText}` : ''}`;

    return `https://wa.me/${businessConfig.whatsapp.number}?text=${encodeURIComponent(message)}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSlowWakeupNotice(false);
    setSubmitResult(null);

    const slowTimer = window.setTimeout(() => setSlowWakeupNotice(true), 3500);
    const localWa = buildLocalWhatsAppUrl();

    try {
      const res = await submitInquiry({
        customer_name: customerName.trim(),
        phone: phone.trim(),
        village: village.trim(),
        service_id: selectedService,
        area_or_duration: areaOrDuration.trim() || undefined,
        preferred_date: preferredDate.trim() || undefined,
        message: finalNotes || undefined,
        language,
        whatsapp_consent: whatsappConsent,
        website: websiteHp,
      });

      const prefix = res.duplicate ? t.contact.duplicateNotice : t.contact.successPrefix;
      setSubmitResult({
        ok: true,
        text: `${prefix} ${res.reference_code}`,
        waUrl: res.whatsapp_url || localWa,
      });

      if (!res.duplicate) {
        setCustomerName('');
        setPhone('');
        setVillage('');
        setAreaOrDuration('');
        setPreferredDate('');
        setNotes('');
        setIsContractPricing(false);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.contact.offlineFallbackNote;
      setSubmitResult({
        ok: false,
        text: `${msg} ${t.contact.offlineFallbackNote}`,
        waUrl: localWa,
      });
    } finally {
      window.clearTimeout(slowTimer);
      setSlowWakeupNotice(false);
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-16 sm:py-20 bg-cream-50 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs sm:text-sm font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-4 h-4 text-emerald-700" />
            <span>{t.contact.badge}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-agri-950 tracking-tight mb-4">
            {t.contact.heading}
          </h2>
          <p className="text-base sm:text-lg text-agri-800 leading-relaxed">
            {t.contact.subheading}
          </p>
        </div>

        {/* Top 4 Quick Contact Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
          <div className="bg-white rounded-2xl p-6 border border-agri-200 shadow-soft flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-agri-50 border border-agri-200 flex items-center justify-center mb-4">
                <Phone className="w-5 h-5 text-agri-800" />
              </div>
              <h3 className="text-base font-bold text-agri-950 mb-1">{t.contact.callTitle}</h3>
              <p className="text-xs text-agri-700 mb-3">{t.contact.callDesc}</p>
              <p className="text-base font-extrabold text-agri-950 mb-4">{businessConfig.phone.display}</p>
            </div>
            <a
              href={businessConfig.phone.telLink}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-agri-800 hover:bg-agri-900 text-white text-xs sm:text-sm font-bold shadow-sm transition-all tap-target"
            >
              <Phone className="w-4 h-4 text-amberGold-400" />
              <span>{t.contact.directCallBtn}</span>
            </a>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-emerald-200 shadow-soft flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mb-4">
                <MessageCircle className="w-5 h-5 text-emerald-700" />
              </div>
              <h3 className="text-base font-bold text-agri-950 mb-1">{t.contact.whatsappTitle}</h3>
              <p className="text-xs text-agri-700 mb-3">{t.contact.whatsappDesc}</p>
              <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 p-2 rounded-lg mb-4">
                {t.contact.whatsappBadge}
              </p>
            </div>
            <a
              href={getWhatsAppGeneralLink(language)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-md transition-all tap-target"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>{t.contact.whatsappChatBtn}</span>
            </a>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-agri-200 shadow-soft flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-agri-50 border border-agri-200 flex items-center justify-center mb-4">
                <MapPin className="w-5 h-5 text-agri-800" />
              </div>
              <h3 className="text-base font-bold text-agri-950 mb-1">{t.contact.locationTitle}</h3>
              <p className="text-sm font-bold text-agri-900 mb-2">{businessConfig.location.displayText[language]}</p>
              <p className="text-xs text-emerald-800 font-semibold">{businessConfig.location.serviceArea[language]}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-agri-200 shadow-soft flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-amberGold-50 border border-amberGold-200 flex items-center justify-center mb-4">
                <Clock className="w-5 h-5 text-amberGold-700" />
              </div>
              <h3 className="text-base font-bold text-agri-950 mb-1">{t.contact.hoursTitle}</h3>
              <div className="p-3 bg-amberGold-50 border border-amberGold-200 rounded-xl text-xs font-bold text-amberGold-900 mt-2">
                {businessConfig.operatingHours[language]}
              </div>
            </div>
          </div>
        </div>

        {/* Service Inquiry Form */}
        <div className="max-w-3xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-agri-200 shadow-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800">
              <Send className="w-5 h-5 text-emerald-700" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-agri-950">
              {t.contact.formTitle}
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-agri-700 mb-6">
            {t.contact.formSubtitle}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Honeypot spam guard */}
            <input
              type="text"
              name="website"
              value={websiteHp}
              onChange={(e) => setWebsiteHp(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="sr-only"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="inq-name" className="block text-xs sm:text-sm font-bold text-agri-900 mb-1.5">
                  {t.contact.labelName}
                </label>
                <input
                  id="inq-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={t.contact.placeholderName}
                  className="w-full px-4 py-3 rounded-xl border border-agri-300 focus:outline-none focus:ring-2 focus:ring-agri-600 bg-white text-sm text-agri-950"
                />
              </div>

              <div>
                <label htmlFor="inq-phone" className="block text-xs sm:text-sm font-bold text-agri-900 mb-1.5">
                  {t.contact.labelPhone}
                </label>
                <input
                  id="inq-phone"
                  type="tel"
                  required
                  minLength={10}
                  maxLength={20}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t.contact.placeholderPhone}
                  className="w-full px-4 py-3 rounded-xl border border-agri-300 focus:outline-none focus:ring-2 focus:ring-agri-600 bg-white text-sm text-agri-950"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="inq-village" className="block text-xs sm:text-sm font-bold text-agri-900 mb-1.5">
                  {t.contact.labelVillage}
                </label>
                <input
                  id="inq-village"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  placeholder={t.contact.placeholderVillage}
                  className="w-full px-4 py-3 rounded-xl border border-agri-300 focus:outline-none focus:ring-2 focus:ring-agri-600 bg-white text-sm text-agri-950"
                />
              </div>

              <div>
                <label htmlFor="inq-service" className="block text-xs sm:text-sm font-bold text-agri-900 mb-1.5">
                  {t.contact.labelService}
                </label>
                <select
                  id="inq-service"
                  value={selectedService}
                  onChange={(e) => onServiceChange(e.target.value as ServiceId)}
                  className="w-full px-4 py-3 rounded-xl border border-agri-300 focus:outline-none focus:ring-2 focus:ring-agri-600 bg-white text-sm font-medium text-agri-950"
                >
                  {agriculturalServices.map((svc) => (
                    <option key={svc.id} value={svc.id}>
                      {svc.name[language]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Optional Contract Pricing (ठेका पद्धत / उक्त) Toggle */}
            <div className="rounded-xl bg-amberGold-50/70 border border-amberGold-200 p-3.5">
              <label className="flex items-start gap-2.5 text-xs sm:text-sm font-semibold text-agri-950 cursor-pointer select-none">
                <input
                  id="inq-contract-toggle"
                  type="checkbox"
                  checked={isContractPricing}
                  onChange={(e) => handleToggleContractPricing(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-agri-800 rounded shrink-0"
                />
                <span className="flex items-center gap-1.5 flex-wrap">
                  <FileCheck2 className="w-4 h-4 text-amberGold-700 shrink-0" />
                  <span>{t.contact.contractToggleLabel}</span>
                </span>
              </label>
              {isContractPricing && (
                <p className="mt-2 ml-6 text-xs font-bold text-agri-800">
                  {t.contact.contractSelectedHint}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="inq-area" className="block text-xs sm:text-sm font-bold text-agri-900 mb-1.5">
                  {t.contact.labelAcres}
                </label>
                <input
                  id="inq-area"
                  type="text"
                  maxLength={80}
                  value={areaOrDuration}
                  onChange={(e) => setAreaOrDuration(e.target.value)}
                  placeholder={t.contact.placeholderAcres}
                  className="w-full px-4 py-3 rounded-xl border border-agri-300 focus:outline-none focus:ring-2 focus:ring-agri-600 bg-white text-sm text-agri-950"
                />
              </div>

              <div>
                <label htmlFor="inq-date" className="block text-xs sm:text-sm font-bold text-agri-900 mb-1.5">
                  {t.contact.labelDate}
                </label>
                <input
                  id="inq-date"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-agri-300 focus:outline-none focus:ring-2 focus:ring-agri-600 bg-white text-sm text-agri-950"
                />
              </div>
            </div>

            <div>
              <label htmlFor="inq-notes" className="block text-xs sm:text-sm font-bold text-agri-900 mb-1.5">
                {t.contact.labelNotes}
              </label>
              <textarea
                id="inq-notes"
                rows={3}
                maxLength={1000}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t.contact.placeholderNotes}
                className="w-full px-4 py-2.5 rounded-xl border border-agri-300 focus:outline-none focus:ring-2 focus:ring-agri-600 bg-white text-sm text-agri-950 resize-none"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs sm:text-sm text-agri-800 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={whatsappConsent}
                onChange={(e) => setWhatsappConsent(e.target.checked)}
                className="mt-1 w-4 h-4 accent-emerald-600 rounded"
              />
              <span>{t.contact.labelConsent}</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2.5 py-4 rounded-xl bg-agri-800 hover:bg-agri-900 disabled:opacity-60 text-white font-bold text-base shadow-lg transition-all tap-target"
            >
              <Send className="w-5 h-5 text-amberGold-300" />
              <span>{submitting ? t.contact.submittingBtn : t.contact.submitBtn}</span>
            </button>

            {slowWakeupNotice && submitting && (
              <p className="text-xs font-semibold text-amberGold-900 bg-amberGold-50 border border-amberGold-200 rounded-xl p-3" role="status">
                {t.contact.wakingServerNote}
              </p>
            )}

            {submitResult && (
              <div
                role="status"
                aria-live="polite"
                className={`p-4 rounded-xl border text-sm space-y-3 ${
                  submitResult.ok
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : 'bg-amberGold-50 border-amberGold-300 text-amberGold-900'
                }`}
              >
                <div className="flex items-start gap-2.5 font-semibold">
                  {submitResult.ok ? (
                    <CheckCircle className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-amberGold-700 shrink-0 mt-0.5" />
                  )}
                  <span>{submitResult.text}</span>
                </div>

                {submitResult.waUrl && (
                  <a
                    href={submitResult.waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4 fill-white" />
                    <span>{t.contact.openWhatsappAfterBtn}</span>
                  </a>
                )}
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
};
