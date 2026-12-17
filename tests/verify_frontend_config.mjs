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

test('pricing section and unconfirmed rates are removed', () => {
  assert.equal(fs.existsSync(path.join(root, 'src/components/PricingSection.tsx')), false);
  const appTsx = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  const servicesTs = fs.readFileSync(path.join(root, 'src/config/services.ts'), 'utf8');
  assert.doesNotMatch(appTsx, /PricingSection/);
  assert.doesNotMatch(servicesTs, /pricingPlaceholder|pricingUnit|defaultRate/);
  assert.doesNotMatch(servicesTs, /unsplash\.com/);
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
