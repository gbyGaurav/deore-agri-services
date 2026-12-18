import { useState, useEffect } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { useLanguage } from './context/useLanguage';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ServicesSection } from './components/ServicesSection';
import { PricingSection } from './components/PricingSection';
import { WhyChooseUs } from './components/WhyChooseUs';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { FloatingActions } from './components/FloatingActions';
import { AssistantWidget } from './components/AssistantWidget';
import type { ServiceId } from './types';

export function AppContent() {
  const { language } = useLanguage();
  const [selectedService, setSelectedService] = useState<ServiceId>('rotavator');
  const [inquiryIntent, setInquiryIntent] = useState<
    | { mode: 'service'; serviceId: ServiceId; nonce: number }
    | { mode: 'contract'; nonce: number }
    | null
  >(null);

  useEffect(() => {
    document.documentElement.lang = language;
    const robotsMeta = document.querySelector('meta[name="robots"]');
    if (robotsMeta) {
      robotsMeta.setAttribute('content', 'index, follow');
    }
    document.title =
      'देवरे ट्रॅक्टर व कृषी सेवा | Deore Tractor & Agricultural Services (Kupkheda, Baglan)';
  }, [language]);

  const scrollToContact = () => {
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleRequestService = (serviceId: ServiceId) => {
    setSelectedService(serviceId);
    setInquiryIntent((prev) => ({ mode: 'service', serviceId, nonce: (prev?.nonce ?? 0) + 1 }));
    scrollToContact();
  };

  const handleRequestContractPricing = () => {
    setInquiryIntent((prev) => ({ mode: 'contract', nonce: (prev?.nonce ?? 0) + 1 }));
    scrollToContact();
  };

  return (
    <div className="min-h-screen bg-cream-50 flex flex-col font-sans selection:bg-agri-200 selection:text-agri-950">
      <Navbar />

      <main id="main-content" className="flex-1">
        <Hero />
        <ServicesSection onRequestService={handleRequestService} />
        <PricingSection
          onRequestService={handleRequestService}
          onRequestContract={handleRequestContractPricing}
        />
        <WhyChooseUs />
        <AboutSection />
        <ContactSection
          selectedService={selectedService}
          onServiceChange={setSelectedService}
          inquiryIntent={inquiryIntent}
        />
      </main>

      <Footer />
      <FloatingActions />
      <AssistantWidget />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
