import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(import.meta.dirname, '..');

test('location is Kupkheda without outdated Khupkheda spelling, pending placeholders, or invented PIN/coordinates', () => {
  const businessTs = fs.readFileSync(path.join(root, 'src/config/business.ts'), 'utf8');
  const translationsTs = fs.readFileSync(path.join(root, 'src/config/translations.ts'), 'utf8');
  const availabilityTsx = fs.readFileSync(path.join(root, 'src/components/AvailabilitySection.tsx'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const contactTsx = fs.readFileSync(path.join(root, 'src/components/ContactSection.tsx'), 'utf8');
  const heroTsx = fs.readFileSync(path.join(root, 'src/components/Hero.tsx'), 'utf8');
  const adminTsx = fs.readFileSync(path.join(root, 'src/components/AdminDashboard.tsx'), 'utf8');
  const localAstTs = fs.readFileSync(path.join(root, 'src/config/localAssistant.ts'), 'utf8');

  assert.match(businessTs, /Kupkheda, Baglan, Nashik, Maharashtra, India/);
  assert.match(businessTs, /कुपखेडा, बागलाण तालुका, नाशिक जिल्हा, महाराष्ट्र/);
  const activeBundle = businessTs + translationsTs + availabilityTsx + indexHtml + contactTsx + heroTsx + adminTsx;
  assert.doesNotMatch(activeBundle, /Pending confirmation|लवकरच निश्चित होईल|Khupkheda|खुपखेडा/);
  assert.doesNotMatch(localAstTs, /2,400|20–39|२०–३९/);
});

test('confirmed 7 pricing rates, negotiable notice, trolley rules, and contract pricing are configured accurately', () => {
  assert.equal(fs.existsSync(path.join(root, 'src/components/PricingSection.tsx')), true);
  const appTsx = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  const pricingTs = fs.readFileSync(path.join(root, 'src/config/pricing.ts'), 'utf8');
  const pricingSection = fs.readFileSync(path.join(root, 'src/components/PricingSection.tsx'), 'utf8');
  const translationsTs = fs.readFileSync(path.join(root, 'src/config/translations.ts'), 'utf8');
  const businessTs = fs.readFileSync(path.join(root, 'src/config/business.ts'), 'utf8');

  assert.match(appTsx, /<PricingSection/);
  assert.doesNotMatch(pricingTs, /unsplash\.com/);

  // Verify all 7 owner-confirmed rates & all 5 trolley bands
  for (const snippet of [
    '₹1,200/hour',
    '₹1,200 प्रति तास',
    '₹1,800/acre',
    '₹1,800 प्रति एकर',
    '₹1,500/acre',
    '₹1,500 प्रति एकर',
    '5–7 km',
    '५–७ किमी',
    '₹1,000',
    '8–19 km',
    '८–१९ किमी',
    '₹2,000',
    '20–30 km',
    '२०–३० किमी',
    '₹2,500',
    'Below 5 km',
    '५ किमी पेक्षा कमी',
    'Above 30 km',
    '३० किमी पेक्षा जास्त',
    'उक्त / ठेका पद्धतीसाठी चौकशी',
  ]) {
    assert.ok(pricingTs.includes(snippet), `Expected pricing config to contain: ${snippet}`);
  }
  assert.doesNotMatch(pricingTs, /2,400|20–39|२०–३९/);

  // Verify required bilingual copy: negotiability, trolley notice, contract pricing, and 20 km service radius
  for (const phrase of [
    'आमच्या सेवांचे दर',
    'Our Service Rates',
    'सर्व दर बोलणीयोग्य आहेत',
    'All Rates Negotiable',
    'इतर अंतरासाठी वाहतुकीचे दर फोनवर बोलून ठरवले जातील. सर्व दर बोलणी करून ठरवले जातील.',
    'Transportation charges for other distances will be decided through a phone call. All rates are negotiable.',
    'ठेका पद्धत (उक्त)',
    'Contract-Based Pricing',
    'ठेका पद्धतीसाठी संपर्क करा',
    'Contact for Contract Pricing',
    'संपूर्ण शेतातील कामासाठी प्रति एकर किंवा प्रति तास दराऐवजी एकत्रित ठराविक रक्कम बोलणी करून ठरवण्याची सुविधा उपलब्ध आहे.',
    'For customers who want the entire agricultural land covered, a single negotiated amount can be agreed upon instead of hourly or per-acre pricing.',
  ]) {
    assert.ok(translationsTs.includes(phrase), `Expected translations to contain: ${phrase}`);
  }

  assert.match(businessTs, /आमच्या सेवा कुपखेडा गावापासून २० किमी परिसरात उपलब्ध आहेत\./);
  assert.match(businessTs, /Our agricultural services are available within a 20 km radius of Kupkheda village\./);
  assert.match(businessTs, /👤 नाव:/);
  assert.match(businessTs, /👤 Name:/);
  assert.doesNotMatch(
    fs.readFileSync(path.join(root, 'src/components/ContactSection.tsx'), 'utf8'),
    /offlineFallbackNote|Could not submit inquiry/
  );
  assert.doesNotMatch(
    fs.readFileSync(path.join(root, 'src/components/AssistantWidget.tsx'), 'utf8'),
    /सहायक सर्व्हरशी संपर्क होऊ शकला नाही|Unable to reach the assistant right now/
  );
  assert.ok(fs.existsSync(path.join(root, 'src/config/localAssistant.ts')));
  assert.ok(pricingSection.includes('onRequestContract'));
});

test('SEO metadata, robots.txt, sitemap.xml, and Schema.org LocalBusiness JSON-LD are valid and complete', () => {
  const robots = fs.readFileSync(path.join(root, 'public/robots.txt'), 'utf8');
  const sitemap = fs.readFileSync(path.join(root, 'public/sitemap.xml'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const distIndex = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');

  assert.doesNotMatch(robots + sitemap, /yourdomain\.com/);
  assert.match(robots, /Disallow:\s*\/admin/);
  assert.match(robots, /Disallow:\s*\/api\//);
  assert.doesNotMatch(sitemap, /\/admin|\/api|#/);
  assert.match(sitemap, /<loc>\/<\/loc>/);

  assert.ok(fs.existsSync(path.join(root, 'public/og-preview.jpg')));
  assert.ok(fs.existsSync(path.join(root, 'dist/og-preview.jpg')));
  assert.match(indexHtml, /<meta\s+name="robots"\s+content="index, follow"\s*\/>/);
  assert.match(indexHtml, /<meta\s+property="og:image"\s+content="\/og-preview\.jpg"\s*\/>/);
  assert.match(indexHtml, /<meta\s+name="twitter:card"\s+content="summary_large_image"\s*\/>/);
  assert.match(indexHtml, /<noscript>/);
  assert.doesNotMatch(distIndex, /__SITE_URL__|CANONICAL_PLACEHOLDER/);

  const ldMatch = indexHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ldMatch, 'index.html must include JSON-LD structured data');
  const ld = JSON.parse(ldMatch[1]);
  assert.equal(ld['@context'], 'https://schema.org');
  assert.equal(ld['@type'], 'LocalBusiness');
  assert.equal(ld.name, 'Deore Tractor & Agricultural Services');
  assert.ok(ld.alternateName.includes('देवरे ट्रॅक्टर व कृषी सेवा'));
  assert.ok(ld.alternateName.includes('Deore Tractor and Krushi Seva'));
  assert.equal(ld.founder?.name, 'Bharat Yashwant Deore');
  assert.match(ld.areaServed?.name || '', /Within 20 km radius of Kupkheda/i);
  assert.equal(ld.hasOfferCatalog?.itemListElement?.length, 6);

  // Strict privacy & no-invention guardrails
  for (const forbiddenKey of [
    'streetAddress',
    'postalCode',
    'geo',
    'latitude',
    'longitude',
    'openingHours',
    'openingHoursSpecification',
    'aggregateRating',
    'review',
  ]) {
    assert.equal(forbiddenKey in ld, false, `Structured data must not contain ${forbiddenKey}`);
  }
});

test('local agricultural images exist in public and dist without unstable external URLs or video autoplay', () => {
  const heroTsx = fs.readFileSync(path.join(root, 'src/components/Hero.tsx'), 'utf8');
  const aboutTsx = fs.readFileSync(path.join(root, 'src/components/AboutSection.tsx'), 'utf8');
  const servicesTs = fs.readFileSync(path.join(root, 'src/config/services.ts'), 'utf8');
  const servicesTsx = fs.readFileSync(path.join(root, 'src/components/ServicesSection.tsx'), 'utf8');

  assert.doesNotMatch(heroTsx + aboutTsx + servicesTs, /unsplash\.com/);
  assert.doesNotMatch(servicesTsx, /autoPlay\s*=|autoplay\s*=|allow=["'][^"']*autoplay/i);
  assert.match(servicesTs, /1R_eJGXrrZgPooK4XpxRfnNFixebEmdU7/);
  assert.ok(fs.existsSync(path.join(root, 'docs/IMAGE_CREDITS_AND_LICENSES.md')));

  for (const rel of [
    'images/hero/maharashtra-tractor-ploughing.webp',
    'images/about/indian-tractor-field.webp',
    'images/services/rotavator-demo.webp',
    'images/services/tiller-cultivator.webp',
    'images/services/bed-shaping.webp',
    'images/services/vakhar-disc-harrow.webp',
    'images/services/nagar-client.webp',
    'images/services/trolley-client.webp',
  ]) {
    assert.ok(fs.existsSync(path.join(root, 'public', rel)), `Missing public asset: ${rel}`);
    assert.ok(fs.existsSync(path.join(root, 'dist', rel)), `Missing dist asset: ${rel}`);
  }
});

test('compiled Tailwind CSS includes amberGold shades and animations', () => {
  const distAssets = path.join(root, 'dist/assets');
  const cssFile = fs.readdirSync(distAssets).find((f) => f.endsWith('.css'));
  assert.ok(cssFile, 'Built CSS file must exist in dist/assets');
  const css = fs.readFileSync(path.join(distAssets, cssFile), 'utf8');
  for (const token of ['amberGold-50', 'amberGold-100', 'amberGold-200', 'amberGold-300', 'amberGold-900', 'animate-fadeIn']) {
    assert.ok(css.includes(token), `Expected compiled CSS to contain ${token}`);
  }
});

test('Cloudflare Pages SPA fallback has no 404.html in public or dist', () => {
  assert.equal(fs.existsSync(path.join(root, 'public/404.html')), false);
  assert.equal(fs.existsSync(path.join(root, 'dist/404.html')), false);
  assert.equal(fs.existsSync(path.join(root, 'dist/index.html')), true);
});

test('.gitignore allows KB docs while excluding secrets, databases, and backups', () => {
  const isIgnored = (relPath) => {
    try {
      execFileSync('git', ['check-ignore', '-q', relPath], { cwd: root });
      return true;
    } catch {
      return false;
    }
  };
  assert.equal(isIgnored('backend/data/kb/01_business_and_location.md'), false);
  assert.equal(isIgnored('.env'), true);
  assert.equal(isIgnored('backend/.env'), true);
  assert.equal(isIgnored('backend/data/deore_tractor.db'), true);
  assert.equal(isIgnored('backups/deore_backup.json'), true);
});

test('backend/render.yaml enforces zero-cost production configuration', () => {
  const renderYaml = fs.readFileSync(path.join(root, 'backend/render.yaml'), 'utf8');
  assert.match(renderYaml, /plan:\s*free/);
  assert.match(renderYaml, /ENVIRONMENT\s*\r?\n\s*value:\s*production/);
  assert.match(renderYaml, /WHATSAPP_PROVIDER\s*\r?\n\s*value:\s*manual/);
  assert.match(renderYaml, /AI_ASSISTANT_ENABLED\s*\r?\n\s*value:\s*"false"/);
});
