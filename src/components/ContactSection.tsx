import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/useLanguage';
import { businessConfig, getWhatsAppGeneralLink } from '../config/business';
import { agriculturalServices } from '../config/services';
import { CONTRACT_PREFILL_TEXT } from '../config/pricing';
import { submitInquiryWithRetry, type InquirySaveStage } from '../config/api';
import type { InquirySubmitPayload, ServiceId } from '../types';
import {
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  Send,
  Sparkles,
  Compass,
  CheckCircle,
  FileCheck2,
  AlertTriangle,
  Loader2,
  RotateCcw,
} from 'lucide-react';

function createClientRequestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `req_${crypto.randomUUID().replace(/-/g, '')}`;
  }
  return `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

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
  const [saveStatus, setSaveStatus] = useState<
    | null
    | {
        state: 'pending';
        stage: InquirySaveStage;
        waUrl: string;
      }
    | {
        state: 'saved';
        waUrl: string;
        referenceCode: string;
        duplicate?: boolean;
      }
    | {
        state: 'failed';
        waUrl: string;
        errorDetail: string;
        lastPayload: InquirySubmitPayload;
      }
  >(null);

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
    // Only prefill when user explicitly clicks a service/contract CTA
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

  const finalNotes =
    isContractPricing && !notes.includes(CONTRACT_PREFILL_TEXT)
      ? notes.trim()
        ? `${CONTRACT_PREFILL_TEXT}\n${notes.trim()}`
        : CONTRACT_PREFILL_TEXT
      : notes.trim();

  const buildDetailedWhatsAppUrl = () => {
    const serviceName = currentServiceObj.name[language];
    const areaText = areaOrDuration.trim() || '-';
    const villageText = village.trim() || businessConfig.location.village[language];
    const dateText = preferredDate.trim() || '-';
    const noteText = finalNotes;

    const message =
      language === 'mr'
        ? `नमस्कार, मी देवरे ट्रॅक्टर व कृषी सेवा (कुपखेडा, बागलाण, नाशिक) यांची वेबसाइट पाहिली. मला शेतीच्या ट्रॅक्टर कामाच्या उपलब्धतेबद्दल आणि दराबाबत चौकशी करायची आहे:\n\n👤 नाव: ${customerName.trim() || '-'}\n📞 मोबाईल: ${phone.trim() || '-'}\n📍 गाव: ${villageText}\n🚜 सेवा: ${serviceName}\n🌾 क्षेत्रफळ/वेळ: ${areaText}\n📅 पसंतीची तारीख: ${dateText}${noteText ? `\n📝 अतिरिक्त माहिती: ${noteText}` : ''}\n\nकृपया संपर्क साधावा. धन्यवाद!`
        : `Hello, I visited the Deore Tractor & Agricultural Services website (Kupkheda, Baglan, Nashik). I would like to inquire about tractor service availability and negotiable rates:\n\n👤 Name: ${customerName.trim() || '-'}\n📞 Mobile: ${phone.trim() || '-'}\n📍 Village: ${villageText}\n🚜 Service: ${serviceName}\n🌾 Area/Duration: ${areaText}\n📅 Preferred Date: ${dateText}${noteText ? `\n📝 Additional Note: ${noteText}` : ''}\n\nPlease get in touch. Thank you!`;

    return `https://wa.me/${businessConfig.whatsapp.number}?text=${encodeURIComponent(message)}`;
  };

  const persistToBackend = async (payload: InquirySubmitPayload, waUrl: string) => {
    setSubmitting(true);
    setSaveStatus({ state: 'pending', stage: 'attempt-1', waUrl });

    try {
      const res = await submitInquiryWithRetry(payload, {
        onStageChange: (stage) => {
          setSaveStatus((prev) =>
            prev && prev.state === 'pending' ? { ...prev, stage } : prev
          );
        },
      });

      setSaveStatus({
        state: 'saved',
        waUrl: res.whatsapp_url || waUrl,
        referenceCode: res.reference_code,
        duplicate: Boolean(res.duplicate),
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
      const errorDetail =
        err instanceof Error && err.message
          ? err.message
          : 'Unable to reach the backend server.';
      setSaveStatus({
        state: 'failed',
        waUrl,
        errorDetail,
        lastPayload: payload,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const waUrl = buildDetailedWhatsAppUrl();

    // Open WhatsApp synchronously in user-gesture handler so popup blockers never interfere
    try {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } catch {
      // Direct fallback button remains available in status banner below
    }

    const payload: InquirySubmitPayload = {
      customer_name: customerName.trim(),
      phone: phone.trim(),
      village: village.trim(),
      service_id: selectedService,
      area_or_duration: areaOrDuration.trim() || undefined,
      preferred_date: preferredDate.trim() || undefined,
      message: finalNotes || undefined,
      language,
      whatsapp_consent: whatsappConsent,
      client_request_id: createClientRequestId(),
      website: websiteHp,
    };

    await persistToBackend(payload, waUrl);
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

        {/* Top 4 Quick Contact Cards (c50f80e visual grid) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {/* Card 1: Direct Phone Call */}
          <div className="bg-white rounded-2xl p-6 border border-agri-200/90 shadow-soft hover:shadow-card transition-all flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-agri-50 border border-agri-200 text-agri-800 flex items-center justify-center mb-4">
                <Phone className="w-6 h-6 text-agri-700" />
              </div>
              <h3 className="text-base font-bold text-agri-950 mb-1">{t.contact.callTitle}</h3>
              <p className="text-xs text-agri-700 mb-3">{t.contact.callDesc}</p>
              <p className="text-base sm:text-lg font-extrabold text-agri-900 tracking-wide mb-4">
                {businessConfig.phone.display}
              </p>
            </div>
            <a
              href={businessConfig.phone.telLink}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-agri-800 hover:bg-agri-900 text-white text-xs sm:text-sm font-bold shadow-sm transition-all tap-target"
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

          {/* Card 3: Location */}
          <div className="bg-white rounded-2xl p-6 border border-agri-200/90 shadow-soft flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-agri-50 border border-agri-200 text-agri-800 flex items-center justify-center mb-4">
                <MapPin className="w-6 h-6 text-agri-700" />
              </div>
              <h3 className="text-base font-bold text-agri-950 mb-1">{t.contact.locationTitle}</h3>
              <p className="text-xs text-agri-700 mb-3">{t.contact.locationDesc}</p>
              <div className="text-xs font-medium text-agri-800 space-y-1.5 mb-4">
                <p className="font-bold text-agri-950 text-sm">
                  {businessConfig.location.displayText[language]}
                </p>
                <p className="text-emerald-800 font-semibold">
                  {businessConfig.location.serviceArea[language]}
                </p>
              </div>
            </div>
            <div className="pt-2 border-t border-agri-100 text-[11px] text-agri-600 font-medium">
              {t.availability.trolleyAreaNote}
            </div>
          </div>

          {/* Card 4: Operating Hours */}
          <div className="bg-white rounded-2xl p-6 border border-agri-200/90 shadow-soft flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-amberGold-50 border border-amberGold-200 text-amberGold-700 flex items-center justify-center mb-4">
                <Clock className="w-6 h-6 text-amberGold-600" />
              </div>
              <h3 className="text-base font-bold text-agri-950 mb-1">{t.contact.hoursTitle}</h3>
              <div className="p-3 bg-amberGold-50 border border-amberGold-200 rounded-xl my-3 text-xs font-bold text-amberGold-900">
                {businessConfig.operatingHours[language]}
              </div>
            </div>
            <div className="pt-2 border-t border-agri-100 text-[11px] text-agri-600 font-medium">
              {t.availability.quoteValue}
            </div>
          </div>
        </div>

        {/* Bottom 2-Column Interactive Inquiry Builder & Map Card (c50f80e layout) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Cols: Interactive Inquiry Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-agri-200 shadow-card">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800">
                <Send className="w-5 h-5 text-emerald-700" />
              </div>
              <h3 className="text-xl font-bold text-agri-950">{t.contact.formTitle}</h3>
            </div>
            <p className="text-xs sm:text-sm text-agri-700 mb-6">{t.contact.formSubtitle}</p>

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
                className="w-full flex items-center justify-center gap-2.5 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-70 text-white font-bold text-base shadow-lg hover:shadow-emerald-600/30 transition-all active:scale-95 tap-target"
              >
                <MessageCircle className="w-5 h-5 fill-white" />
                <span>{submitting ? t.contact.submittingBtn : t.contact.submitBtn}</span>
              </button>

              <div className="flex items-center justify-center gap-2 text-xs text-agri-700 pt-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{t.contact.instantWaNote}</span>
              </div>

              {saveStatus?.state === 'pending' && (
                <div
                  role="status"
                  aria-live="polite"
                  className="p-4 rounded-xl border bg-amberGold-50 border-amberGold-300 text-agri-950 text-sm space-y-3"
                >
                  <div className="flex items-start gap-2.5 font-semibold">
                    <Loader2 className="w-5 h-5 text-amberGold-700 shrink-0 mt-0.5 animate-spin" />
                    <div>
                      <p>{t.contact.savingPendingTitle}</p>
                      {saveStatus.stage === 'waking' && (
                        <p className="text-xs text-amberGold-900 mt-1">{t.contact.savingWakingHint}</p>
                      )}
                      {saveStatus.stage === 'retrying' && (
                        <p className="text-xs text-amberGold-900 mt-1">{t.contact.savingRetryingHint}</p>
                      )}
                    </div>
                  </div>

                  <a
                    href={saveStatus.waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4 fill-white" />
                    <span>{t.contact.whatsappReopenBtn}</span>
                  </a>
                </div>
              )}

              {saveStatus?.state === 'saved' && (
                <div
                  role="status"
                  aria-live="polite"
                  className="p-4 rounded-xl border bg-emerald-50 border-emerald-300 text-emerald-950 text-sm space-y-3"
                >
                  <div className="flex items-start gap-2.5 font-semibold">
                    <CheckCircle className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <p>
                        {saveStatus.duplicate
                          ? t.contact.duplicateSavedTitle
                          : t.contact.savedSuccessTitle}
                      </p>
                      <p className="text-xs text-emerald-800 mt-1 font-mono">
                        {t.contact.recordedRefPrefix} {saveStatus.referenceCode}
                      </p>
                    </div>
                  </div>

                  <a
                    href={saveStatus.waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4 fill-white" />
                    <span>{t.contact.whatsappReopenBtn}</span>
                  </a>
                </div>
              )}

              {saveStatus?.state === 'failed' && (
                <div
                  role="alert"
                  aria-live="assertive"
                  className="p-4 rounded-xl border bg-rose-50 border-rose-300 text-rose-950 text-sm space-y-3"
                >
                  <div className="flex items-start gap-2.5 font-semibold">
                    <AlertTriangle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                    <div>
                      <p>{t.contact.saveFailedTitle}</p>
                      <p className="text-xs text-rose-800 mt-1">{saveStatus.errorDetail}</p>
                      <p className="text-xs text-rose-900 mt-1 font-normal">{t.contact.saveFailedHelp}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => persistToBackend(saveStatus.lastPayload, saveStatus.waUrl)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-agri-800 hover:bg-agri-900 disabled:opacity-60 text-white text-xs font-bold shadow-sm"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{t.contact.retrySaveBtn}</span>
                    </button>
                    <a
                      href={saveStatus.waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm"
                    >
                      <MessageCircle className="w-3.5 h-3.5 fill-white" />
                      <span>{t.contact.whatsappReopenBtn}</span>
                    </a>
                    <a
                      href={businessConfig.phone.telLink}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-cream-50 border border-rose-300 text-rose-900 text-xs font-bold"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>{businessConfig.phone.display}</span>
                    </a>
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* Right 5 Cols: Service Area & Map Card (c50f80e visual card with Kupkheda 20 km info) */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-agri-200 shadow-card flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <Compass className="w-5 h-5 text-agri-700" />
                <h3 className="text-xl font-bold text-agri-950">{t.contact.mapTitle}</h3>
              </div>

              <p className="text-xs sm:text-sm text-agri-700 leading-relaxed mb-5">
                {t.contact.mapDesc}
              </p>

              {/* Stylized Map Graphic Card */}
              <div className="relative h-60 rounded-2xl overflow-hidden bg-agri-100 border border-agri-200 mb-6 flex items-center justify-center">
                <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#1b4332_1px,transparent_1px)] [background-size:16px_16px]" />
                <div className="relative z-10 text-center p-4">
                  <div className="w-12 h-12 rounded-full bg-agri-800 text-amberGold-400 flex items-center justify-center mx-auto mb-2.5 shadow-lg">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <h4 className="font-extrabold text-sm sm:text-base text-agri-950">
                    {businessConfig.location.displayText[language]}
                  </h4>
                  <span className="inline-block mt-2.5 px-3.5 py-1 rounded-full bg-white text-xs font-bold text-agri-800 border border-agri-300 shadow-sm">
                    {t.contact.mapRegionBadge}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-cream-100 border border-earth-200 text-xs text-earth-800 leading-relaxed">
              {t.contact.mapLocationNote}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
