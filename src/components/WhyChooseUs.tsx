import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { DollarSign, ShieldCheck, Clock, Tractor, UserCheck, MapPin, Sparkles } from 'lucide-react';

export const WhyChooseUs: React.FC = () => {
  const { t } = useLanguage();

  const iconMap = [
    <DollarSign className="w-6 h-6 text-amberGold-600" />,
    <ShieldCheck className="w-6 h-6 text-emerald-600" />,
    <Clock className="w-6 h-6 text-agri-600" />,
    <Tractor className="w-6 h-6 text-amberGold-600" />,
    <UserCheck className="w-6 h-6 text-emerald-600" />,
    <MapPin className="w-6 h-6 text-agri-600" />,
  ];

  return (
    <section id="why-us" className="py-20 bg-cream-100/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-agri-200/80 text-agri-900 text-xs sm:text-sm font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-4 h-4 text-agri-700" />
            <span>{t.whyUs.badge}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-agri-950 tracking-tight mb-4">
            {t.whyUs.heading}
          </h2>
          <p className="text-base sm:text-lg text-agri-700 font-normal leading-relaxed">
            {t.whyUs.subheading}
          </p>
        </div>

        {/* 6 Key Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {t.whyUs.points.map((point, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl p-6 sm:p-7 border border-agri-200/80 shadow-soft hover:shadow-card hover:-translate-y-1 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-agri-50 border border-agri-200 flex items-center justify-center mb-5 shadow-sm">
                  {iconMap[index % iconMap.length]}
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-agri-950 mb-3 tracking-tight">
                  {point.title}
                </h3>
                <p className="text-sm text-agri-700 leading-relaxed">
                  {point.desc}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-agri-100/80 flex items-center gap-2 text-xs font-semibold text-agri-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>शेतकरी बांधवांसाठी तत्पर</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
