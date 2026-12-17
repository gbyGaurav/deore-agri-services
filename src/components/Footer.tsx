import React from 'react';
import { useLanguage } from '../context/useLanguage';
import { businessConfig, getWhatsAppGeneralLink } from '../config/business';
import { agriculturalServices } from '../config/services';
import { Tractor, Phone, MessageCircle, MapPin, Clock, Globe, ArrowUp, Lock } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

interface FooterProps {
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAdmin }) => {
  const { language, toggleLanguage, t } = useLanguage();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-agri-950 text-white pt-16 pb-28 sm:pb-12 border-t border-agri-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-agri-800/80">
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amberGold-400 to-amberGold-600 flex items-center justify-center text-agri-950 shadow-md">
                <Tractor className="w-6 h-6 stroke-[2.2]" />
              </div>
              <div>
                <span className="font-extrabold text-lg text-white tracking-tight">
                  {businessConfig.businessName[language]}
                </span>
                <p className="text-xs text-agri-300 font-medium">
                  {businessConfig.ownerName[language]}
                </p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-agri-200 leading-relaxed max-w-sm">
              {t.footer.aboutText}
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-agri-900 border border-agri-700 text-xs text-amberGold-200 font-bold">
              <span>{businessConfig.experienceNote[language]}</span>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-sm font-bold text-amberGold-300 uppercase tracking-wider mb-4">
              {t.footer.servicesTitle}
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-agri-200">
              {agriculturalServices.map((svc) => (
                <li key={svc.id}>
                  <a href="#services" className="hover:text-amberGold-300 transition-colors flex items-center gap-1.5">
                    <span className="text-agri-500">•</span>
                    <span>{svc.name[language]}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-sm font-bold text-amberGold-300 uppercase tracking-wider mb-4">
              {t.footer.quickLinks}
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-agri-200">
              <li><a href="#home" className="hover:text-amberGold-300 transition-colors">{t.nav.home}</a></li>
              <li><a href="#about" className="hover:text-amberGold-300 transition-colors">{t.nav.about}</a></li>
              <li><a href="#services" className="hover:text-amberGold-300 transition-colors">{t.nav.services}</a></li>
              <li><a href="#pricing" className="hover:text-amberGold-300 transition-colors">{t.nav.pricing}</a></li>
              <li><a href="#why-us" className="hover:text-amberGold-300 transition-colors">{t.nav.whyChooseUs}</a></li>
              <li><a href="#how-to-request" className="hover:text-amberGold-300 transition-colors">{t.nav.howToRequest}</a></li>
              <li><a href="#availability" className="hover:text-amberGold-300 transition-colors">{t.nav.availability}</a></li>
              <li><a href="#contact" className="hover:text-amberGold-300 transition-colors">{t.nav.contact}</a></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-sm font-bold text-amberGold-300 uppercase tracking-wider mb-4">
              {t.footer.contactInfo}
            </h4>

            <div className="space-y-2 text-xs sm:text-sm text-agri-200">
              <a href={businessConfig.phone.telLink} className="flex items-center gap-2.5 hover:text-white transition-colors">
                <Phone className="w-4 h-4 text-amberGold-400 shrink-0" />
                <span>{businessConfig.phone.display}</span>
              </a>

              <a
                href={getWhatsAppGeneralLink(language)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 hover:text-emerald-300 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{t.contact.whatsappChatBtn}</span>
              </a>

              <div className="flex items-start gap-2.5 text-agri-200 pt-1">
                <MapPin className="w-4 h-4 text-amberGold-400 shrink-0 mt-0.5" />
                <span>{businessConfig.location.displayText[language]}</span>
              </div>

              <div className="flex items-start gap-2.5 text-agri-200">
                <Clock className="w-4 h-4 text-amberGold-400 shrink-0 mt-0.5" />
                <span>{businessConfig.operatingHours[language]}</span>
              </div>
            </div>

            <div className="pt-3 flex flex-wrap gap-2">
              <button
                onClick={toggleLanguage}
                type="button"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-agri-700 bg-agri-900 text-xs font-bold text-amberGold-300 hover:text-white transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{t.footer.languageSwitchLabel} {t.nav.languageLabel}</span>
              </button>

              <button
                onClick={onOpenAdmin}
                type="button"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-agri-800 bg-agri-900/70 text-xs font-semibold text-agri-300 hover:text-white transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{t.footer.adminLink}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-agri-300">
          <div className="text-center sm:text-left space-y-1">
            <p>© {CURRENT_YEAR} {businessConfig.businessName[language]}. {t.footer.copyright}</p>
            <p className="text-agri-400">{t.footer.developedBy}</p>
          </div>

          <button
            onClick={scrollToTop}
            type="button"
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-agri-900 hover:bg-agri-800 text-agri-200 hover:text-white transition-colors text-xs"
          >
            <span>{language === 'mr' ? 'वरती जा' : 'Back to Top'}</span>
            <ArrowUp className="w-3.5 h-3.5 text-amberGold-400" />
          </button>
        </div>
      </div>
    </footer>
  );
};
