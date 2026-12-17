import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/useLanguage';
import { businessConfig, getWhatsAppGeneralLink } from '../config/business';
import { Phone, MessageCircle, Menu, X, Globe, Tractor } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { language, toggleLanguage, t } = useLanguage();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { href: '#home', label: t.nav.home },
    { href: '#about', label: t.nav.about },
    { href: '#services', label: t.nav.services },
    { href: '#pricing', label: t.nav.pricing },
    { href: '#why-us', label: t.nav.whyChooseUs },
    { href: '#how-to-request', label: t.nav.howToRequest },
    { href: '#availability', label: t.nav.availability },
    { href: '#contact', label: t.nav.contact },
  ];

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-amberGold-400 focus:text-agri-950 focus:font-bold"
      >
        {t.nav.skipToContent}
      </a>

      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-agri-900/95 backdrop-blur-md shadow-lg py-2.5 text-white'
            : 'bg-agri-950/95 backdrop-blur-sm py-3 text-white'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2">
            {/* Logo and Brand */}
            <a
              href="#home"
              className="flex items-center gap-2.5 min-w-0 group focus:outline-none focus:ring-2 focus:ring-amberGold-400 rounded-lg p-1"
            >
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-amberGold-400 to-amberGold-600 flex items-center justify-center text-agri-950 shadow-md shrink-0 group-hover:scale-105 transition-transform">
                <Tractor className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-extrabold text-sm sm:text-base lg:text-lg tracking-tight text-white group-hover:text-amberGold-300 transition-colors truncate">
                  {businessConfig.businessName[language]}
                </span>
                <span className="text-[11px] sm:text-xs text-agri-200 flex items-center gap-1.5 font-medium truncate">
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                  <span>{businessConfig.location.village[language]}, {businessConfig.location.taluka[language]}</span>
                </span>
              </div>
            </a>

            {/* Desktop Navigation Links */}
            <nav className="hidden xl:flex items-center gap-5" aria-label="Primary navigation">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm font-semibold text-agri-100 hover:text-amberGold-300 transition-colors py-1 whitespace-nowrap"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            {/* Tablet/Desktop CTA Actions */}
            <div className="hidden md:flex items-center gap-2.5 shrink-0">
              <button
                onClick={toggleLanguage}
                type="button"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-agri-400/40 bg-agri-800/80 hover:bg-agri-700/80 text-xs font-bold text-amberGold-300 hover:text-white transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-amberGold-400"
                aria-label={language === 'mr' ? 'Switch language to English' : 'भाषा मराठी करा'}
              >
                <Globe className="w-3.5 h-3.5 text-amberGold-400" />
                <span>{t.nav.languageLabel}</span>
              </button>

              <a
                href={businessConfig.phone.telLink}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-agri-800/90 hover:bg-agri-700 text-xs font-semibold text-white border border-agri-600 transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-amberGold-400" />
                <span>{t.nav.callNow}</span>
              </a>

              <a
                href={getWhatsAppGeneralLink(language)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>{t.nav.whatsappBtn}</span>
              </a>
            </div>

            {/* Mobile/Compact Controls */}
            <div className="flex items-center gap-2 xl:hidden shrink-0">
              <button
                onClick={toggleLanguage}
                type="button"
                className="md:hidden flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-agri-400/50 bg-agri-800 text-xs font-bold text-amberGold-300"
                aria-label={language === 'mr' ? 'Switch language to English' : 'भाषा मराठी करा'}
              >
                <Globe className="w-3 h-3 text-amberGold-400" />
                <span>{language === 'mr' ? 'ENG' : 'मराठी'}</span>
              </button>

              <button
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                type="button"
                className="p-2 rounded-lg text-agri-100 hover:text-white hover:bg-agri-800 focus:outline-none focus:ring-2 focus:ring-amberGold-400 tap-target flex items-center justify-center"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile / Compact Dropdown Menu */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-menu"
            className="xl:hidden bg-agri-950 border-t border-agri-800 px-4 pt-3 pb-6 mt-2 space-y-3 shadow-2xl animate-fadeIn"
          >
            <nav className="flex flex-col space-y-1.5" aria-label="Mobile navigation">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={handleLinkClick}
                  className="px-3 py-2.5 rounded-lg text-base font-semibold text-agri-100 hover:bg-agri-800 hover:text-amberGold-300 transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="pt-3 border-t border-agri-800 flex flex-col gap-2.5 md:hidden">
              <a
                href={businessConfig.phone.telLink}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-agri-800 text-white font-bold text-sm border border-agri-700"
              >
                <Phone className="w-4 h-4 text-amberGold-400" />
                <span>{t.nav.callNow}: {businessConfig.phone.display}</span>
              </a>

              <a
                href={getWhatsAppGeneralLink(language)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 text-white font-bold text-sm shadow-lg"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>{t.nav.whatsappBtn}</span>
              </a>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
