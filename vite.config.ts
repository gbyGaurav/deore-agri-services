import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';

function normalizeSiteUrl(raw?: string): string {
  const trimmed = (raw || '').trim().replace(/\/+$/, '');
  if (!/^https?:\/\/[^/\s]+/i.test(trimmed)) return '';
  return trimmed;
}

function seoSiteUrlPlugin(siteUrl: string): Plugin {
  let outDir = 'dist';
  return {
    name: 'deore-seo-site-url',
    configResolved(cfg) {
      outDir = cfg.build.outDir || 'dist';
    },
    transformIndexHtml(html) {
      if (!siteUrl) {
        return html.replace(/\s*<!-- CANONICAL_PLACEHOLDER -->\r?\n/, '\n');
      }
      const canonicalTags = `    <link rel="canonical" href="${siteUrl}/" />\n    <meta property="og:url" content="${siteUrl}/" />\n`;
      return html
        .replace('<!-- CANONICAL_PLACEHOLDER -->', canonicalTags.trimEnd())
        .replaceAll('content="/og-preview.jpg"', `content="${siteUrl}/og-preview.jpg"`)
        .replace('"@type": "LocalBusiness",', `"@type": "LocalBusiness",\n        "url": "${siteUrl}/",`)
        .replace('"image": "/og-preview.jpg"', `"image": "${siteUrl}/og-preview.jpg"`);
    },
    closeBundle() {
      if (!siteUrl) return;
      const absOut = path.resolve(process.cwd(), outDir);
      if (!fs.existsSync(absOut)) return;

      const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${siteUrl}/</loc>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`;
      fs.writeFileSync(path.join(absOut, 'sitemap.xml'), sitemapXml, 'utf8');

      const robotsTxt = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
      fs.writeFileSync(path.join(absOut, 'robots.txt'), robotsTxt, 'utf8');
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const siteUrl = normalizeSiteUrl(env.VITE_SITE_URL);

  return {
    plugins: [react(), seoSiteUrlPlugin(siteUrl)],
    server: {
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:8000',
          changeOrigin: true,
        },
      },
    },
  };
});
