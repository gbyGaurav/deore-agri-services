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
import { AdminDashboard } from './components/AdminDashboard';
import type { ServiceId } from './types';

function isAdminPath(): boolean {
  return window.location.pathname === '/admin' || window.location.hash === '#/admin';
}

export function AppContent() {
  const { language } = useLanguage();
  const [adminView, setAdminView] = useState<boolean>(isAdminPath);
  const [selectedService, setSelectedService] = useState<ServiceId>('rotavator');
  const [inquiryIntent, setInquiryIntent] = useState<
    | { mode: 'service'; serviceId: ServiceId; nonce: number }
    | { mode: 'contract'; nonce: number }
    | null
  >(null);

  useEffect(() => {
    document.documentElement.lang = adminView ? 'en' : language;
    const robotsMeta = document.querySelector('meta[name="robots"]');
    if (robotsMeta) {
      robotsMeta.setAttribute('content', adminView ? 'noindex, nofollow' : 'index, follow');
    }
    document.title = adminView
      ? 'Owner Admin Portal | Deore Tractor & Agricultural Services'
      : 'देवरे ट्रॅक्टर व कृषी सेवा | Deore Tractor & Agricultural Services (Kupkheda, Baglan)';
  }, [adminView, language]);

  useEffect(() => {
    const syncRoute = () => setAdminView(isAdminPath());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const openAdmin = () => {
    window.history.pushState({}, '', '/admin');
    setAdminView(true);
    window.scrollTo({ top: 0 });
  };

  const backToSite = () => {
    window.history.pushState({}, '', '/');
    setAdminView(false);
    window.scrollTo({ top: 0 });
  };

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

  if (adminView) {
    return <AdminDashboard onBackToSite={backToSite} />;
  }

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

      <Footer onOpenAdmin={openAdmin} />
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
