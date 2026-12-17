import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(import.meta.dirname, '..');

test('location is Khupkheda without pending placeholders or invented PIN/coordinates', () => {
  const businessTs = fs.readFileSync(path.join(root, 'src/config/business.ts'), 'utf8');
  const translationsTs = fs.readFileSync(path.join(root, 'src/config/translations.ts'), 'utf8');
  const availabilityTsx = fs.readFileSync(path.join(root, 'src/components/AvailabilitySection.tsx'), 'utf8');

  assert.match(businessTs, /Khupkheda, Baglan, Nashik, Maharashtra, India/);
  assert.match(businessTs, /खुपखेडा, बागलाण तालुका, नाशिक जिल्हा, महाराष्ट्र/);
  assert.doesNotMatch(businessTs + translationsTs + availabilityTsx, /Pending confirmation|लवकरच निश्चित होईल/);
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

  // Verify all 7 owner-confirmed rates & units
  for (const snippet of [
    '₹1,200/hour',
    '₹1,200 प्रति तास',
    '₹1,800/acre',
    '₹1,800 प्रति एकर',
    '₹2,400/acre',
    '₹2,400 प्रति एकर',
    '₹1,500/acre',
    '₹1,500 प्रति एकर',
    '5–7 km',
    '५–७ किमी',
    '₹1,000',
    '20–39 km',
    '२०–३९ किमी',
    '₹2,500',
    'Below 5 km',
    '५ किमी पेक्षा कमी',
    '8–19 km',
    '८–१९ किमी',
    'उक्त / ठेका पद्धतीसाठी चौकशी',
  ]) {
    assert.ok(pricingTs.includes(snippet), `Expected pricing config to contain: ${snippet}`);
  }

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

  assert.match(businessTs, /आमच्या सेवा खुपखेडा गावापासून २० किमी परिसरात उपलब्ध आहेत\./);
  assert.match(businessTs, /Our agricultural services are available within a 20 km radius of Khupkheda village\./);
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

test('SEO files have no yourdomain.com placeholder', () => {
  const robots = fs.readFileSync(path.join(root, 'public/robots.txt'), 'utf8');
  const sitemap = fs.readFileSync(path.join(root, 'public/sitemap.xml'), 'utf8');
  assert.doesNotMatch(robots + sitemap, /yourdomain\.com/);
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
