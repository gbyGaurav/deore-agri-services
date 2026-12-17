import React, { useState } from 'react';
import type { ServiceId } from '../../types';

interface TractorBaseProps {
  x?: number;
  y?: number;
  scale?: number;
}

/** Shared stylized tractor silhouette used across cohesive agricultural illustrations. */
const TractorSilhouette: React.FC<TractorBaseProps> = ({ x = 0, y = 0, scale = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {/* Exhaust */}
    <rect x="118" y="34" width="6" height="22" rx="2" fill="#0d251c" />
    <path d="M118 34 Q122 27 129 29" stroke="#0d251c" strokeWidth="4" strokeLinecap="round" fill="none" />
    {/* Hood & Body */}
    <path d="M74 54 H132 L138 78 H68 Z" fill="#287950" stroke="#0d251c" strokeWidth="2.5" strokeLinejoin="round" />
    <rect x="84" y="60" width="38" height="6" rx="2" fill="#f7b944" />
    {/* Canopy / Cabin */}
    <path d="M40 30 H78 L82 64 H38 Z" fill="#1b4332" stroke="#0d251c" strokeWidth="2.5" strokeLinejoin="round" />
    <rect x="46" y="36" width="26" height="20" rx="3" fill="#dcf1e3" stroke="#0d251c" strokeWidth="1.5" />
    {/* Chassis */}
    <rect x="34" y="76" width="106" height="10" rx="3" fill="#0d251c" />
    {/* Rear Wheel */}
    <circle cx="54" cy="90" r="24" fill="#0d251c" />
    <circle cx="54" cy="90" r="14" fill="#e59e19" />
    <circle cx="54" cy="90" r="5" fill="#fdfcf9" />
    {/* Front Wheel */}
    <circle cx="128" cy="98" r="14" fill="#0d251c" />
    <circle cx="128" cy="98" r="7.5" fill="#e59e19" />
    <circle cx="128" cy="98" r="2.5" fill="#fdfcf9" />
  </g>
);

export const HeroFieldIllustration: React.FC<{ title: string }> = ({ title }) => (
  <svg
    viewBox="0 0 560 360"
    className="w-full h-auto block"
    role="img"
    aria-label={title}
  >
    <defs>
      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1b4332" />
        <stop offset="100%" stopColor="#287950" />
      </linearGradient>
    </defs>
    <rect width="560" height="360" rx="22" fill="url(#skyGrad)" />
    {/* Warm sunrise sun */}
    <circle cx="455" cy="84" r="44" fill="#f7b944" opacity="0.92" />
    <circle cx="455" cy="84" r="62" fill="#f7b944" opacity="0.18" />
    {/* Distant Sahyadri/Baglan hills */}
    <path d="M0 210 Q110 150 220 195 T440 180 T560 200 L560 360 L0 360 Z" fill="#1e4e37" />
    <path d="M0 235 Q160 195 310 230 T560 215 L560 360 L0 360 Z" fill="#226042" />
    {/* Cultivated earth ridges */}
    <path d="M0 258 Q280 236 560 258 L560 360 L0 360 Z" fill="#87533a" />
    <path d="M0 284 Q280 264 560 284" stroke="#6f4433" strokeWidth="4" fill="none" />
    <path d="M0 308 Q280 290 560 308" stroke="#5c3a2c" strokeWidth="4" fill="none" />
    <path d="M0 332 Q280 318 560 332" stroke="#5c3a2c" strokeWidth="4" fill="none" />
    {/* Sprouting crops on left */}
    {[48, 86, 124].map((cx) => (
      <g key={cx} transform={`translate(${cx}, 256)`}>
        <path d="M0 10 C-8 0 -10 -12 -2 -14 C4 -10 4 0 0 10 Z" fill="#5fb384" />
        <path d="M2 10 C10 0 14 -10 6 -13 C0 -9 -1 2 2 10 Z" fill="#91ceab" />
      </g>
    ))}
    {/* Tractor */}
    <TractorSilhouette x={210} y={134} scale={1.25} />
    {/* Implement hitch & rotavator attachment */}
    <path d="M242 238 L195 250" stroke="#0d251c" strokeWidth="4" />
    <rect x="150" y="242" width="50" height="22" rx="5" fill="#c67d0c" stroke="#0d251c" strokeWidth="2.5" />
    <circle cx="164" cy="264" r="7" fill="#0d251c" />
    <circle cx="186" cy="264" r="7" fill="#0d251c" />
  </svg>
);

export const AboutFarmIllustration: React.FC<{ title: string }> = ({ title }) => (
  <svg viewBox="0 0 460 360" className="w-full h-full object-cover block" role="img" aria-label={title}>
    <rect width="460" height="360" fill="#dcf1e3" />
    <circle cx="375" cy="76" r="38" fill="#f7b944" />
    <path d="M0 190 Q140 135 280 180 T460 170 L460 360 L0 360 Z" fill="#91ceab" />
    <path d="M0 228 Q230 205 460 228 L460 360 L0 360 Z" fill="#287950" />
    <path d="M0 268 Q230 248 460 272 L460 360 L0 360 Z" fill="#a76d45" />
    <path d="M0 302 Q230 285 460 306" stroke="#87533a" strokeWidth="5" fill="none" />
    <path d="M0 330 Q230 315 460 334" stroke="#6f4433" strokeWidth="5" fill="none" />
    <TractorSilhouette x={140} y={132} scale={1.15} />
  </svg>
);

export const ServiceIllustration: React.FC<{ serviceId: ServiceId; label: string }> = ({
  serviceId,
  label,
}) => {
  const renderImplement = () => {
    switch (serviceId) {
      case 'rotavator':
        return (
          <g>
            <TractorSilhouette x={140} y={42} scale={0.95} />
            <path d="M168 124 L132 134" stroke="#0d251c" strokeWidth="3.5" />
            {/* Rotavator hood & rotary blades */}
            <path d="M84 126 H138 L142 152 H80 Z" fill="#c67d0c" stroke="#0d251c" strokeWidth="2.5" />
            {[92, 108, 124].map((bx) => (
              <g key={bx}>
                <circle cx={bx} cy="154" r="9" fill="#0d251c" />
                <path d={`M${bx - 7} 154 L${bx + 7} 154`} stroke="#f7b944" strokeWidth="2.5" />
              </g>
            ))}
          </g>
        );
      case 'cultivator-tiller':
        return (
          <g>
            <TractorSilhouette x={145} y={42} scale={0.95} />
            <path d="M174 124 L134 134" stroke="#0d251c" strokeWidth="3.5" />
            {/* Multi-tyne frame */}
            <rect x="78" y="126" width="60" height="8" rx="3" fill="#1b4332" stroke="#0d251c" strokeWidth="2" />
            {[86, 100, 114, 128].map((tx) => (
              <path key={tx} d={`M${tx} 134 Q${tx - 6} 150 ${tx + 4} 160`} stroke="#0d251c" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            ))}
          </g>
        );
      case 'bed-making':
        return (
          <g>
            {/* Raised bed cross-section + tractor */}
            <path d="M16 154 L44 136 H94 L118 154 L142 136 H192 L216 154 L240 136 H290 L314 154 V180 H16 Z" fill="#87533a" />
            <path d="M62 136 V118 M62 126 C55 120 53 114 59 112 M62 126 C69 120 71 114 65 112" stroke="#5fb384" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M166 136 V118 M166 126 C159 120 157 114 163 112 M166 126 C173 120 175 114 169 112" stroke="#5fb384" strokeWidth="3" strokeLinecap="round" fill="none" />
            <TractorSilhouette x={150} y={24} scale={0.85} />
            {/* Drip dot indicator */}
            <circle cx="68" cy="139" r="3" fill="#389765" />
            <circle cx="168" cy="139" r="3" fill="#389765" />
          </g>
        );
      case 'harrowing-wakhar':
        return (
          <g>
            <TractorSilhouette x={145} y={42} scale={0.95} />
            <path d="M174 124 L132 134" stroke="#0d251c" strokeWidth="3.5" />
            {/* Disc harrow / wakhar blade */}
            <rect x="78" y="128" width="56" height="6" rx="2" fill="#e59e19" stroke="#0d251c" strokeWidth="2" />
            {[86, 102, 118, 130].map((dx) => (
              <ellipse key={dx} cx={dx} cy="146" rx="6" ry="13" fill="#389765" stroke="#0d251c" strokeWidth="2" />
            ))}
          </g>
        );
      case 'ploughing-nangarani':
        return (
          <g>
            <TractorSilhouette x={145} y={42} scale={0.95} />
            <path d="M174 124 L134 132" stroke="#0d251c" strokeWidth="3.5" />
            {/* Deep MB Plough shares */}
            <path d="M84 128 H134" stroke="#0d251c" strokeWidth="5" strokeLinecap="round" />
            <path d="M96 128 L88 158 L106 154 Z" fill="#c67d0c" stroke="#0d251c" strokeWidth="2" />
            <path d="M120 128 L112 158 L130 154 Z" fill="#c67d0c" stroke="#0d251c" strokeWidth="2" />
          </g>
        );
      case 'tractor-trolley':
        return (
          <g>
            <TractorSilhouette x={156} y={42} scale={0.92} />
            <path d="M180 126 L144 126" stroke="#0d251c" strokeWidth="4" />
            {/* Heavy Trolley */}
            <rect x="34" y="84" width="112" height="40" rx="4" fill="#c67d0c" stroke="#0d251c" strokeWidth="2.5" />
            <path d="M40 84 Q90 66 140 84 Z" fill="#e59e19" stroke="#0d251c" strokeWidth="2" />
            <line x1="62" y1="84" x2="62" y2="124" stroke="#0d251c" strokeWidth="2" />
            <line x1="90" y1="84" x2="90" y2="124" stroke="#0d251c" strokeWidth="2" />
            <line x1="118" y1="84" x2="118" y2="124" stroke="#0d251c" strokeWidth="2" />
            <circle cx="90" cy="134" r="14" fill="#0d251c" />
            <circle cx="90" cy="134" r="7" fill="#e59e19" />
          </g>
        );
    }
  };

  return (
    <svg viewBox="0 0 320 180" className="w-full h-full block" role="img" aria-label={label}>
      <rect width="320" height="180" fill="#dcf1e3" />
      <circle cx="54" cy="40" r="20" fill="#f7b944" opacity="0.85" />
      <path d="M0 132 Q160 116 320 132 L320 180 L0 180 Z" fill="#87533a" />
      <path d="M0 154 Q160 142 320 154" stroke="#6f4433" strokeWidth="3" fill="none" />
      {renderImplement()}
    </svg>
  );
};

interface AgriVisualProps {
  serviceId: ServiceId;
  imageUrl?: string;
  alt: string;
}

/**
 * Displays a real client photograph if provided and reachable;
 * automatically falls back to the matching custom agricultural SVG illustration.
 */
export const AgriVisual: React.FC<AgriVisualProps> = ({ serviceId, imageUrl, alt }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        loading="lazy"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
      />
    );
  }

  return <ServiceIllustration serviceId={serviceId} label={alt} />;
};
