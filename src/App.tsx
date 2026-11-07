import { LanguageProvider } from './context/LanguageContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ServicesSection } from './components/ServicesSection';
import { PricingSection } from './components/PricingSection';
import { WhyChooseUs } from './components/WhyChooseUs';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { FloatingActions } from './components/FloatingActions';

export function AppContent() {
  return (
    <div className="min-h-screen bg-cream-50 flex flex-col font-sans selection:bg-agri-200 selection:text-agri-950">
      {/* Sticky responsive navigation bar with language switcher */}
      <Navbar />

      {/* Main landing sections */}
      <main className="flex-1">
        <Hero />
        <ServicesSection />
        <PricingSection />
        <WhyChooseUs />
        <AboutSection />
        <ContactSection />
      </main>

      {/* Footer with comprehensive links and copyright */}
      <Footer />

      {/* Mobile-first bottom action bar & desktop floating WhatsApp button */}
      <FloatingActions />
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
