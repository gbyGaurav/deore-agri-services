import React from 'react';
import { useLanguage } from '../context/useLanguage';
import { ClipboardList } from 'lucide-react';

export const HowToRequestSection: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section id="how-to-request" className="py-16 sm:py-20 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amberGold-100 text-amberGold-900 text-xs sm:text-sm font-bold uppercase tracking-wider mb-3">
            <ClipboardList className="w-4 h-4 text-amberGold-700" />
            <span>{t.howToRequest.badge}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-agri-950 tracking-tight mb-4">
            {t.howToRequest.heading}
          </h2>
          <p className="text-base sm:text-lg text-agri-800 leading-relaxed">
            {t.howToRequest.subheading}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {t.howToRequest.steps.map((step, index) => (
            <div
              key={step.title}
              className="rounded-2xl p-6 sm:p-7 bg-cream-50 border border-agri-200 shadow-soft flex flex-col"
            >
              <div className="w-10 h-10 rounded-xl bg-amberGold-400 text-agri-950 font-extrabold text-lg flex items-center justify-center mb-4 shadow-sm">
                {index + 1}
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-agri-950 mb-2.5">
                {step.title}
              </h3>
              <p className="text-sm text-agri-800 leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
