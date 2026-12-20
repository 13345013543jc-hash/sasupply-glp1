#!/usr/bin/env node
/**
 * SASUPPLY HZ-04 (SA SUPPLY® × apextide®) — V2 Static SEO + GEO Build Engine
 * Zero external dependencies (Node 20+ ESM).
 * Generates:
 *   - /insights/index.html
 *   - /insights/[slug]/index.html
 *   - /robots.txt
 *   - /sitemap.xml (with V2 WebP image sitemap entries)
 *   - /llms.txt & /llms-full.txt
 *   - /a7f3c91d4e8b2065d1c48a9f3e7b5208.txt (preserves live 32B IndexNow key)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const CONTEXT_PATH = path.join(ROOT, 'content', 'site-context.json');
const INSIGHTS_SRC_DIR = path.join(ROOT, 'content', 'auto-insights');
const INSIGHTS_OUT_DIR = path.join(ROOT, 'insights');

const ctx = JSON.parse(fs.readFileSync(CONTEXT_PATH, 'utf8'));
const SITE_URL = (process.env.SITE_URL || ctx.siteUrl).replace(/\/+$/, '');
const OG_IMAGE_URL = `${SITE_URL}${ctx.ogImage || '/assets/layers/s3-scene.webp'}`;
const TODAY = new Date().toISOString().slice(0, 10);

const BANNED_PHRASES = [
  'delve into',
  "in today's fast-paced world",
  'game-changer',
  'unlock the power',
  'ever-evolving landscape',
  'testament to',
  'lorem ipsum',
  '[brand]',
  'todo:'
];

const BARE_DOMAIN_RE = /\b(?:https?:\/\/)?(?:www\.|peptides\.|gloves\.)?sasupply\.cn\b/i;
const CJK_RE = /[\u4e00-\u9fff]/;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wordCount(str) {
  return String(str || '').trim().split(/\s+/).filter(Boolean).length;
}

function stripAllowedEmails(str) {
  return String(str || '')
    .replace(/\bwade@sasupply\.cn\b/gi, '')
    .replace(/\bbase@sasupply\.cn\b/gi, '');
}

export function validateArticle(article, seenSlugs = new Set()) {
  const errors = [];
  if (!article || typeof article !== 'object') {
    return ['Article payload is not a JSON object'];
  }

  const slug = String(article.slug || '').trim();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length < 12 || slug.length > 96) {
    errors.push(`Invalid slug format/length: "${slug}"`);
  }
  if (seenSlugs.has(slug)) {
    errors.push(`Duplicate slug detected: "${slug}"`);
  }

  const seoTitle = String(article.seoTitle || '').trim();
  if (seoTitle.length < 45 || seoTitle.length > 65) {
    errors.push(`seoTitle length ${seoTitle.length} out of [45, 65]: "${seoTitle}"`);
  }

  const metaDescription = String(article.metaDescription || '').trim();
  if (metaDescription.length < 130 || metaDescription.length > 165) {
    errors.push(`metaDescription length ${metaDescription.length} out of [130, 165]: "${metaDescription}"`);
  }

  const directWords = wordCount(article.directAnswer);
  if (directWords < 35 || directWords > 75) {
    errors.push(`directAnswer word count ${directWords} out of [35, 75]`);
  }

  const tbl = article.comparisonTable;
  if (!tbl || !Array.isArray(tbl.headers) || tbl.headers.length < 3 || !Array.isArray(tbl.rows) || tbl.rows.length < 3) {
    errors.push('comparisonTable must have >= 3 columns and >= 3 rows');
  } else {
    for (let r = 0; r < tbl.rows.length; r++) {
      if (!Array.isArray(tbl.rows[r]) || tbl.rows[r].length < tbl.headers.length || tbl.rows[r].some(c => !String(c || '').trim())) {
        errors.push(`comparisonTable row ${r + 1} has empty or missing cells`);
      }
    }
  }

  if (!Array.isArray(article.sections) || article.sections.length < 3) {
    errors.push('Article must contain at least 3 engineering/compliance H2 sections');
  }

  if (!Array.isArray(article.faqs) || article.faqs.length < 3) {
    errors.push('Article must contain at least 3 FAQs');
  } else {
    for (const f of article.faqs) {
      if (!String(f?.question || '').trim() || !String(f?.answer || '').trim()) {
        errors.push('FAQ entry missing question or answer');
      }
    }
  }

  const visibleBlob = [
    article.seoTitle,
    article.metaDescription,
    article.headline,
    article.directAnswer,
    tbl?.caption || '',
    ...(tbl?.headers || []),
    ...((tbl?.rows || []).flat()),
    ...((article.sections || []).flatMap(s => [s.heading, ...(s.paragraphs || []), ...(s.bullets || [])])),
    ...((article.faqs || []).flatMap(f => [f.question, f.answer]))
  ].join('\n');

  const lower = visibleBlob.toLowerCase();
  for (const phrase of BANNED_PHRASES) {
    if (lower.includes(phrase)) {
      errors.push(`Banned cliché/placeholder detected: "${phrase}"`);
    }
  }

  if (CJK_RE.test(visibleBlob)) {
    errors.push('Chinese characters detected in English technical guide');
  }

  if (BARE_DOMAIN_RE.test(stripAllowedEmails(visibleBlob))) {
    errors.push('Bare domain string detected in visible prose (only official emails permitted)');
  }

  return errors;
}

// Warm Architectural Biotech Limestone Palette (100% matched to V2 styles.css)
const SHARED_CSS = `
:root {
  --bg-stage: #ebe6de;
  --surface: #f7f4ef;
  --surface-card: #fcfbf9;
  --ink: #16202a;
  --ink-soft: #2e3d4c;
  --muted: #526170;
  --line: rgba(22, 32, 42, 0.13);
  --accent: #144d78;
  --accent-deep: #0e3858;
  --teal: #116466;
  --emerald: #145c38;
  --radius: 18px;
}
*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; overflow-x: clip; }
body {
  margin: 0;
  background: var(--surface);
  color: var(--ink);
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
  overflow-x: clip;
}
a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }
.container { max-width: 1180px; margin: 0 auto; padding: 0 20px; }

.nav-glass {
  position: sticky; top: 0; z-index: 50;
  background: rgba(247, 244, 239, 0.90);
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  border-bottom: 1px solid var(--line);
}
.nav-inner {
  height: 62px; display: flex; align-items: center; justify-content: space-between; gap: 14px;
}
.brand {
  display: inline-flex; align-items: center; gap: 8px; white-space: nowrap;
  font-weight: 800; font-size: 15px; letter-spacing: -0.015em; color: var(--ink); text-decoration: none;
}
.brand:hover { text-decoration: none; }
.brand-sub {
  font-size: 11px; font-weight: 700; color: var(--accent);
  padding: 2px 9px; border-radius: 999px; background: #eef3f7; border: 1px solid rgba(20, 77, 120, 0.22);
}
.nav-links { display: flex; align-items: center; gap: 20px; font-size: 13px; font-weight: 600; }
.nav-links a { color: var(--ink-soft); }
.nav-links a:hover, .nav-links a.active { color: var(--accent); text-decoration: none; }
.nav-cta {
  display: inline-flex; align-items: center; justify-content: center;
  padding: 8px 15px; border-radius: 999px; background: var(--accent); color: #f7f4ef !important;
  font-size: 12px; font-weight: 700; white-space: nowrap; transition: background 0.18s ease;
}
.nav-cta:hover { background: var(--accent-deep); text-decoration: none; }
@media (max-width: 820px) {
  .nav-links { display: none; }
  .brand-sub { display: none; }
}
@media (max-width: 480px) {
  .brand { font-size: 13.5px; }
  .nav-cta { padding: 7px 12px; font-size: 11.5px; }
}
.mobile-subnav {
  display: none; overflow-x: auto; gap: 14px; padding: 8px 20px;
  border-top: 1px solid rgba(22, 32, 42, 0.08); font-size: 12px; font-weight: 600; white-space: nowrap;
}
.mobile-subnav a { color: var(--ink-soft); }
.mobile-subnav a.active { color: var(--accent); }
@media (max-width: 820px) { .mobile-subnav { display: flex; } }

.breadcrumb {
  display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
  font-size: 12px; color: var(--muted); margin: 22px 0 12px;
}
.breadcrumb a { color: var(--muted); }
.breadcrumb a:hover { color: var(--accent); }

.pill {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 4px 12px; border-radius: 999px; font-size: 11px; font-weight: 700;
  letter-spacing: 0.04em; text-transform: uppercase;
  background: rgba(20, 77, 120, 0.10); color: var(--accent);
}
.pill-teal { background: rgba(17, 100, 102, 0.12); color: var(--teal); }

.hub-hero { padding: 34px 0 30px; border-bottom: 1px solid var(--line); }
.hub-hero h1 {
  margin: 12px 0 12px; font-size: clamp(1.9rem, 4.4vw, 2.85rem);
  line-height: 1.1; letter-spacing: -0.026em; font-weight: 800; color: var(--ink);
}
.hub-hero p { max-width: 70ch; color: var(--ink-soft); font-size: 15px; margin: 0; }

.hub-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px; padding: 34px 0 54px;
}
.hub-card {
  display: flex; flex-direction: column; justify-content: space-between;
  background: var(--surface-card); border: 1px solid var(--line); border-radius: var(--radius);
  padding: 24px; transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.2s ease;
}
.hub-card:hover {
  transform: translateY(-3px); border-color: rgba(20, 77, 120, 0.40);
  box-shadow: 0 16px 36px rgba(22, 32, 42, 0.07);
}
.hub-card h2 {
  margin: 12px 0 10px; font-size: 18.5px; line-height: 1.32; letter-spacing: -0.015em; color: var(--ink);
}
.hub-card h2 a { color: inherit; text-decoration: none; }
.hub-card h2 a:hover { color: var(--accent); }
.hub-card p { font-size: 13.5px; color: var(--ink-soft); margin: 0 0 18px; }
.hub-meta {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding-top: 14px; border-top: 1px solid rgba(22, 32, 42, 0.08); font-size: 12px; color: var(--muted);
}

.article-layout {
  display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 36px;
  align-items: start; padding-bottom: 64px;
}
@media (max-width: 980px) {
  .article-layout { grid-template-columns: minmax(0, 1fr); gap: 28px; }
}
.article-main h1 {
  margin: 12px 0 14px; font-size: clamp(1.68rem, 3.8vw, 2.4rem);
  line-height: 1.15; letter-spacing: -0.024em; font-weight: 800; color: var(--ink);
}
.meta-row {
  display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px;
  font-size: 12.5px; color: var(--muted); margin-bottom: 22px;
}
.takeaway-box {
  background: #eef3f7; border: 1px solid rgba(20, 77, 120, 0.24);
  border-left: 4px solid var(--accent); border-radius: 16px;
  padding: 18px 20px; margin: 0 0 28px;
}
.takeaway-label {
  font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em;
  color: var(--accent); margin-bottom: 6px;
}
.takeaway-box p { margin: 0; font-size: 14.8px; line-height: 1.62; color: var(--ink); font-weight: 500; }

.table-card {
  margin: 26px 0 32px; border: 1px solid var(--line); border-radius: 16px;
  background: var(--surface-card); overflow: hidden;
}
.table-caption {
  padding: 13px 16px; font-size: 12.5px; font-weight: 700; line-height: 1.4;
  color: var(--ink); background: var(--bg-stage); border-bottom: 1px solid var(--line);
}
.sr-only {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
}
.table-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; }
table.spec-table {
  width: 100%; min-width: 580px; border-collapse: collapse; text-align: left; font-size: 13px;
}
table.spec-table th {
  padding: 12px 16px; font-size: 11.5px; font-weight: 700; text-transform: uppercase;
  letter-spacing: 0.04em; color: var(--ink-soft); background: var(--surface); border-bottom: 1px solid var(--line);
}
table.spec-table td {
  padding: 12px 16px; border-bottom: 1px solid rgba(22, 32, 42, 0.08); vertical-align: top; color: var(--ink);
}
table.spec-table tbody tr:last-child td { border-bottom: none; }
table.spec-table tbody tr:nth-child(even) { background: rgba(235, 230, 222, 0.35); }
table.spec-table td:first-child { font-weight: 600; }

.article-section { margin: 32px 0; }
.article-section h2 {
  font-size: 1.36rem; line-height: 1.25; letter-spacing: -0.018em;
  font-weight: 700; color: var(--ink); margin: 0 0 12px;
}
.article-section p { font-size: 15px; color: var(--ink-soft); margin: 0 0 14px; }
.article-section ul {
  margin: 12px 0 0; padding: 16px 20px 16px 34px;
  background: var(--surface-card); border-radius: 14px; border: 1px solid var(--line);
}
.article-section li { font-size: 14px; color: var(--ink); margin-bottom: 8px; }
.article-section li:last-child { margin-bottom: 0; }

.faq-block { margin-top: 34px; padding-top: 26px; border-top: 1px solid var(--line); }
.faq-block h2 { font-size: 1.36rem; margin: 0 0 16px; letter-spacing: -0.018em; }
.faq-item {
  border: 1px solid var(--line); border-radius: 14px; padding: 16px 18px;
  margin-bottom: 12px; background: var(--surface-card);
}
.faq-item h3 { margin: 0 0 8px; font-size: 15px; font-weight: 700; color: var(--ink); }
.faq-item p { margin: 0; font-size: 13.8px; color: var(--ink-soft); }

.cta-banner {
  margin-top: 34px; padding: 26px; border-radius: 20px; background: var(--ink); color: #f7f4ef;
}
.cta-banner h2 { margin: 0 0 8px; font-size: 1.3rem; color: #f7f4ef; letter-spacing: -0.018em; }
.cta-banner p { margin: 0 0 18px; font-size: 13.5px; color: rgba(247, 244, 239, 0.80); }
.cta-actions { display: flex; flex-wrap: wrap; gap: 10px; }
.btn-wa {
  display: inline-flex; align-items: center; justify-content: center;
  padding: 11px 20px; border-radius: 999px; background: var(--emerald); color: #f7f4ef !important;
  font-size: 13px; font-weight: 700; text-decoration: none !important;
}
.btn-wa:hover { background: #0f4a2c; }
.btn-light {
  display: inline-flex; align-items: center; justify-content: center;
  padding: 11px 20px; border-radius: 999px; background: rgba(247, 244, 239, 0.14); color: #f7f4ef !important;
  border: 1px solid rgba(247, 244, 239, 0.28); font-size: 13px; font-weight: 600; text-decoration: none !important;
}
.btn-light:hover { background: rgba(247, 244, 239, 0.24); }

.sidebar { position: sticky; top: 82px; display: flex; flex-direction: column; gap: 16px; }
.side-card {
  background: var(--surface-card); border: 1px solid var(--line); border-radius: 18px; padding: 20px;
}
.side-card h3 { margin: 0 0 10px; font-size: 14px; font-weight: 800; color: var(--ink); }
.side-metric {
  display: flex; justify-content: space-between; gap: 8px; padding: 8px 0;
  border-bottom: 1px solid rgba(22, 32, 42, 0.08); font-size: 12px;
}
.side-metric:last-of-type { border-bottom: none; }
.side-metric span:first-child { color: var(--muted); }
.side-metric strong { color: var(--ink); text-align: right; }
.side-note { font-size: 11.2px; color: var(--muted); line-height: 1.48; margin: 10px 0 0; }
.side-btn {
  display: flex; align-items: center; justify-content: center; width: 100%;
  padding: 10px 14px; border-radius: 999px; background: var(--accent); color: #f7f4ef !important;
  font-size: 12.5px; font-weight: 700; margin-top: 12px; text-decoration: none !important;
}
.side-btn:hover { background: var(--accent-deep); }
.side-btn-outline {
  display: flex; align-items: center; justify-content: center; width: 100%;
  padding: 9px 14px; border-radius: 999px; background: var(--surface); color: var(--ink) !important;
  border: 1px solid var(--line); font-size: 12.5px; font-weight: 600; margin-top: 8px; text-decoration: none !important;
}
.related-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 10px; }
.related-list a {
  display: block; font-size: 12.5px; font-weight: 600; color: var(--ink);
  padding: 10px 12px; border-radius: 12px; background: var(--surface); border: 1px solid var(--line);
}
.related-list a:hover { border-color: var(--accent); color: var(--accent); text-decoration: none; }

.site-footer {
  border-top: 1px solid var(--line); background: var(--bg-stage); padding: 26px 0;
  font-size: 12px; color: var(--ink-soft);
}
.footer-inner {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;
}
.footer-links { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.footer-links a { color: var(--ink); font-weight: 600; }
.footer-links a:hover { color: var(--accent); }
`;

const GA4_SNIPPET = `<script>(function(){var L=false,ID='${ctx.ga4Id}';function load(){if(L)return;L=true;var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.appendChild(s);window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};gtag('js',new Date());gtag('config',ID,{send_page_view:true});}['pointerdown','keydown','scroll'].forEach(function(e){window.addEventListener(e,load,{once:true,passive:true})});if('requestIdleCallback'in window){requestIdleCallback(function(){setTimeout(load,1500)},{timeout:5000})}else{setTimeout(load,2000)}})();</script>`;

function renderHeadIcons() {
  return `  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/brand/favicon-32x32.png">
  <link rel="apple-touch-icon" href="/assets/brand/apple-touch-icon.png">`;
}

function renderNav(active = 'insights') {
  return `<header class="nav-glass">
  <div class="container nav-inner">
    <a class="brand" href="/">
      <span>SASUPPLY · HZ-04</span>
      <span class="brand-sub">FEI ${escapeHtml(ctx.manufacturer.fdaFei)}</span>
    </a>
    <nav class="nav-links" aria-label="Primary Navigation">
      <a href="/">5-Scene Portal &amp; 24-SKU</a>
      <a href="/insights" class="${active === 'insights' ? 'active' : ''}">Insights</a>
      <a href="${escapeHtml(ctx.contacts.whatsappUrl)}" target="_blank" rel="noopener noreferrer">WhatsApp Desk</a>
      <a href="${escapeHtml(ctx.parentSiteUrl)}" target="_blank" rel="noopener noreferrer">SASUPPLY HQ</a>
    </nav>
    <a class="nav-cta" href="/">Open 24-SKU &amp; BOM</a>
  </div>
  <nav class="mobile-subnav" aria-label="Mobile Quick Navigation">
    <a href="/">5-Scene Portal</a>
    <a href="/insights" class="active">Insights</a>
    <a href="${escapeHtml(ctx.contacts.whatsappUrl)}" target="_blank" rel="noopener noreferrer">WhatsApp Quote</a>
  </nav>
</header>`;
}

function renderFooter() {
  return `<footer class="site-footer">
  <div class="container footer-inner">
    <div class="footer-links">
      <strong>${escapeHtml(ctx.contacts.salesDirector)} · Sales Director · ${escapeHtml(ctx.legalEntityEn)}</strong>
      <a href="${escapeHtml(ctx.contacts.whatsappUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ctx.contacts.whatsappDisplay)} (WhatsApp)</a>
      <a href="mailto:${escapeHtml(ctx.contacts.emailSales)}">${escapeHtml(ctx.contacts.emailSales)}</a>
      <a href="mailto:${escapeHtml(ctx.contacts.emailCompliance)}">${escapeHtml(ctx.contacts.emailCompliance)}</a>
      <a href="/insights">Insights</a>
      <a href="${escapeHtml(ctx.parentSiteUrl)}" target="_blank" rel="noopener noreferrer">SASUPPLY HQ</a>
    </div>
    <div>Source API Facility: ${escapeHtml(ctx.manufacturer.nameEn)} (FEI ${escapeHtml(ctx.manufacturer.fdaFei)}) · Strictly B2B &amp; Laboratory Reference Consignees Only.</div>
  </div>
</footer>`;
}

function renderArticlePage(article, allArticles) {
  const canonical = `${SITE_URL}/insights/${article.slug}`;
  const related = allArticles.filter(a => a.slug !== article.slug).slice(0, 4);

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${canonical}#article`,
        headline: article.headline,
        name: article.seoTitle,
        description: article.metaDescription,
        url: canonical,
        image: OG_IMAGE_URL,
        mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
        datePublished: article.publishedAt,
        dateModified: article.updatedAt || article.publishedAt,
        inLanguage: 'en',
        articleSection: article.category,
        keywords: (article.keywords || []).join(', '),
        author: {
          '@type': 'Organization',
          '@id': `${SITE_URL}/#organization`,
          name: ctx.legalEntityEn,
          url: `${SITE_URL}/`
        },
        publisher: {
          '@type': 'Organization',
          '@id': `${SITE_URL}/#organization`,
          name: ctx.brandName,
          legalName: ctx.legalEntityEn,
          url: `${SITE_URL}/`,
          logo: `${SITE_URL}/assets/brand/logo-512.png`,
          parentOrganization: { '@id': ctx.parentOrgId }
        }
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Insights', item: `${SITE_URL}/insights` },
          { '@type': 'ListItem', position: 3, name: article.seoTitle, item: canonical }
        ]
      },
      {
        '@type': 'FAQPage',
        '@id': `${canonical}#faq`,
        mainEntity: article.faqs.map(f => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer }
        }))
      }
    ]
  };

  const schemaText = JSON.stringify(schema, null, 2);
  JSON.parse(schemaText);

  const tableHtml = `
    <div class="table-card">
      <div class="table-caption">${escapeHtml(article.comparisonTable.caption)}</div>
      <div class="table-scroll">
        <table class="spec-table">
          <caption class="sr-only">${escapeHtml(article.comparisonTable.caption)}</caption>
          <thead>
            <tr>${article.comparisonTable.headers.map(h => `<th scope="col">${escapeHtml(h)}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${article.comparisonTable.rows.map(row => `<tr>${row.map(cell => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`).join('\n            ')}
          </tbody>
        </table>
      </div>
    </div>`;

  const sectionsHtml = article.sections.map(sec => `
    <section class="article-section">
      <h2>${escapeHtml(sec.heading)}</h2>
      ${(sec.paragraphs || []).map(p => `<p>${escapeHtml(p)}</p>`).join('\n      ')}
      ${Array.isArray(sec.bullets) && sec.bullets.length ? `<ul>${sec.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''}
    </section>`).join('\n');

  const faqHtml = `
    <section class="faq-block" id="faq">
      <h2>B2B Procurement &amp; Compliance FAQ</h2>
      ${article.faqs.map(f => `
      <div class="faq-item">
        <h3>${escapeHtml(f.question)}</h3>
        <p>${escapeHtml(f.answer)}</p>
      </div>`).join('')}
    </section>`;

  const relatedHtml = related.map(r => `<li><a href="/insights/${escapeHtml(r.slug)}">${escapeHtml(r.seoTitle)}</a></li>`).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="theme-color" content="#ebe6de">
  <meta name="msvalidate.01" content="${escapeHtml(ctx.bingMsValidate)}">
  <title>${escapeHtml(article.seoTitle)} | SASUPPLY HZ-04</title>
  <meta name="description" content="${escapeHtml(article.metaDescription)}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
  <link rel="canonical" href="${escapeHtml(canonical)}">
  <link rel="alternate" type="text/plain" title="LLMs.txt" href="${SITE_URL}/llms.txt">
  <meta property="og:title" content="${escapeHtml(article.seoTitle)}">
  <meta property="og:description" content="${escapeHtml(article.metaDescription)}">
  <meta property="og:url" content="${escapeHtml(canonical)}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="${escapeHtml(ctx.brandName)}">
  <meta property="og:locale" content="en_US">
  <meta property="og:image" content="${escapeHtml(OG_IMAGE_URL)}">
  <meta property="og:image:type" content="image/webp">
  <meta property="og:image:width" content="1920">
  <meta property="og:image:height" content="1080">
  <meta property="article:published_time" content="${escapeHtml(article.publishedAt)}">
  <meta property="article:modified_time" content="${escapeHtml(article.updatedAt || article.publishedAt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(article.seoTitle)}">
  <meta name="twitter:description" content="${escapeHtml(article.metaDescription)}">
  <meta name="twitter:image" content="${escapeHtml(OG_IMAGE_URL)}">
${renderHeadIcons()}
  <script type="application/ld+json">
${schemaText}
  </script>
  <style>${SHARED_CSS}</style>
  ${GA4_SNIPPET}
</head>
<body>
${renderNav('insights')}
<main class="container">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <a href="/">Home</a>
    <span>/</span>
    <a href="/insights">Insights</a>
    <span>/</span>
    <span>${escapeHtml(article.category)}</span>
  </nav>

  <div class="article-layout">
    <article class="article-main">
      <span class="pill">${escapeHtml(article.category)}</span>
      <h1>${escapeHtml(article.headline)}</h1>
      <div class="meta-row">
        <span>Published ${escapeHtml(article.publishedAt)}</span>
        <span>·</span>
        <span>Updated ${escapeHtml(article.updatedAt || article.publishedAt)}</span>
        <span>·</span>
        <span>${escapeHtml(article.readTimeMinutes || 6)} min B2B technical read</span>
        <span>·</span>
        <span>FEI ${escapeHtml(ctx.manufacturer.fdaFei)} · 24-SKU Matrix</span>
      </div>

      <div class="takeaway-box">
        <div class="takeaway-label">Key Regulatory &amp; Procurement Takeaway</div>
        <p>${escapeHtml(article.directAnswer)}</p>
      </div>

      ${tableHtml}
      ${sectionsHtml}
      ${faqHtml}

      <div class="cta-banner">
        <h2>Build a 24-SKU Carton BOM or Request Signed FDA PDFs &amp; Batch AT002-25001 COA</h2>
        <p>Configure Trial Air Cold-Chain, 20GP Reefer/FCL, or 40HQ consolidated allocations from Qingdao JZ-13 under 30/40/30 milestone inspection settlement. Strictly for qualified B2B pharmaceutical and laboratory consignees.</p>
        <div class="cta-actions">
          <a class="btn-wa" href="${escapeHtml(ctx.contacts.whatsappUrl)}" target="_blank" rel="noopener noreferrer">WhatsApp Wade Zuo (${escapeHtml(ctx.contacts.whatsappDisplay)}) →</a>
          <a class="btn-light" href="/">Open 24-SKU &amp; BOM Workbench</a>
          <a class="btn-light" href="mailto:${escapeHtml(ctx.contacts.emailSales)}">Email ${escapeHtml(ctx.contacts.emailSales)}</a>
        </div>
      </div>
    </article>

    <aside class="sidebar" aria-label="HZ-04 Compliance Dossier & Quick Actions">
      <div class="side-card">
        <span class="pill pill-teal" style="margin-bottom:10px">FEI ${escapeHtml(ctx.manufacturer.fdaFei)} · HZ-04</span>
        <h3>Verified Supply Dossier</h3>
        <div class="side-metric"><span>FDA Inspection</span><strong>VAI Closed (Feb 27, 2025)</strong></div>
        <div class="side-metric"><span>IA 66-80 Status</span><strong>Green List (Sep 5, 2025)</strong></div>
        <div class="side-metric"><span>Batch AT002-25001</span><strong>99.9% HPLC · &lt;10 EU/mg</strong></div>
        <div class="side-metric"><span>Export Matrix</span><strong>24 Carton SKUs</strong></div>
        <div class="side-metric"><span>Settlement</span><strong>30/40/30 · AQL 2.5</strong></div>
        <div class="side-metric"><span>Hub</span><strong>Qingdao JZ-13 (1,600 m2)</strong></div>
        <p class="side-note">${escapeHtml(ctx.regulatoryDisclosure)}</p>
        <a class="side-btn" href="/">Open 24-SKU &amp; BOM Calculator</a>
        <a class="side-btn-outline" href="${escapeHtml(ctx.contacts.whatsappUrl)}" target="_blank" rel="noopener noreferrer">WhatsApp Wade Zuo</a>
      </div>

      <div class="side-card">
        <h3>Related Technical Guides</h3>
        <ul class="related-list">
          ${relatedHtml}
        </ul>
      </div>
    </aside>
  </div>
</main>
${renderFooter()}
</body>
</html>
`;
}

function renderHubPage(articles) {
  const canonical = `${SITE_URL}/insights`;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#collection`,
        url: canonical,
        name: 'GLP-1 cGMP, 24-SKU Cold-Chain & FDA 66-80 Insights | SASUPPLY HZ-04',
        description: 'Engineering-grade B2B procurement guides covering FDA Import Alert 66-80 Green List FEI 3027905876, Batch AT002-25001 99.9% HPLC COA, 24 HZ-04 carton SKUs, 30mL USP BAC Water, and Qingdao JZ-13 30/40/30 consolidation.',
        inLanguage: 'en',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        publisher: { '@id': `${SITE_URL}/#organization` }
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Insights', item: canonical }
        ]
      },
      {
        '@type': 'ItemList',
        '@id': `${canonical}#list`,
        numberOfItems: articles.length,
        itemListElement: articles.map((a, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `${SITE_URL}/insights/${a.slug}`,
          name: a.seoTitle
        }))
      }
    ]
  };

  const schemaText = JSON.stringify(schema, null, 2);
  JSON.parse(schemaText);

  const cardsHtml = articles.map(a => `
    <article class="hub-card">
      <div>
        <span class="pill">${escapeHtml(a.category)}</span>
        <h2><a href="/insights/${escapeHtml(a.slug)}">${escapeHtml(a.headline)}</a></h2>
        <p>${escapeHtml(a.directAnswer)}</p>
      </div>
      <div class="hub-meta">
        <span>Updated ${escapeHtml(a.updatedAt || a.publishedAt)} · ${escapeHtml(a.readTimeMinutes || 6)} min</span>
        <a href="/insights/${escapeHtml(a.slug)}" style="font-weight:700">Read Guide →</a>
      </div>
    </article>`).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="theme-color" content="#ebe6de">
  <meta name="msvalidate.01" content="${escapeHtml(ctx.bingMsValidate)}">
  <title>GLP-1 cGMP &amp; FDA 66-80 Compliance Insights | SASUPPLY HZ-04</title>
  <meta name="description" content="Technical B2B guides on FDA IA 66-80 Green List FEI 3027905876, Tirzepatide 99.9% COA, 24 HZ-04 carton SKUs, 30mL USP BAC Water, and VIP cold-chain export.">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
  <link rel="canonical" href="${escapeHtml(canonical)}">
  <link rel="alternate" type="text/plain" title="LLMs.txt" href="${SITE_URL}/llms.txt">
  <meta property="og:title" content="GLP-1 cGMP &amp; FDA 66-80 Compliance Insights | SASUPPLY HZ-04">
  <meta property="og:description" content="Engineering-grade B2B procurement guides covering FDA IA 66-80 Green List DWPE exemption, Batch AT002-25001 USP <621> COA, 24 export carton SKUs, and JZ-13 cold-chain consolidation.">
  <meta property="og:url" content="${escapeHtml(canonical)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${escapeHtml(ctx.brandName)}">
  <meta property="og:locale" content="en_US">
  <meta property="og:image" content="${escapeHtml(OG_IMAGE_URL)}">
  <meta property="og:image:type" content="image/webp">
  <meta property="og:image:width" content="1920">
  <meta property="og:image:height" content="1080">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="GLP-1 cGMP &amp; FDA 66-80 Compliance Insights | SASUPPLY HZ-04">
  <meta name="twitter:description" content="Technical B2B guides covering FDA FEI 3027905876, Batch AT002-25001 99.9% COA, 24 HZ-04 SKUs, and 30mL USP 0.9% Bacteriostatic Water.">
  <meta name="twitter:image" content="${escapeHtml(OG_IMAGE_URL)}">
${renderHeadIcons()}
  <script type="application/ld+json">
${schemaText}
  </script>
  <style>${SHARED_CSS}</style>
  ${GA4_SNIPPET}
</head>
<body>
${renderNav('insights')}
<main class="container">
  <section class="hub-hero">
    <span class="pill pill-teal">SASUPPLY HZ-04 · B2B Pharmaceutical &amp; Analytical Reference Library</span>
    <h1>GLP-1 cGMP Regulatory &amp; 24-SKU Procurement Insights.</h1>
    <p>Verified compendial analytics, U.S. FDA Import Alert 66-80 Green List records (FEI ${escapeHtml(ctx.manufacturer.fdaFei)}), 24 export carton CBM specs, validated VIP cold-chain logistics, and 30/40/30 consolidation protocols from Qingdao JZ-13.</p>
  </section>

  <section class="hub-grid" aria-label="Technical Procurement Guides">
${cardsHtml}
  </section>
</main>
${renderFooter()}
</body>
</html>
`;
}

function buildRobotsTxt() {
  const bots = [
    'Googlebot',
    'Bingbot',
    'GPTBot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'PerplexityBot',
    'ClaudeBot',
    'Claude-SearchBot',
    'Claude-User',
    'anthropic-ai',
    'Google-Extended',
    'Applebot-Extended'
  ];
  const lines = [
    '# SASUPPLY HZ-04 (SA SUPPLY® × apextide®) — Official Search & Generative AI Crawler Policy',
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    ''
  ];
  for (const bot of bots) {
    lines.push(`User-agent: ${bot}`, 'Allow: /', 'Disallow: /api/', '');
  }
  lines.push(`Sitemap: ${SITE_URL}/sitemap.xml`, '');
  return lines.join('\n');
}

function buildSitemapXml(articles) {
  const imageEntries = [
    { loc: `${SITE_URL}/assets/layers/s1-scene.webp`, title: 'SASUPPLY HZ-04 cGMP Peptide API and Sterile Vials Showroom Cover' },
    { loc: `${SITE_URL}/assets/layers/s2-scene.webp`, title: 'Validated -25C to -15C VIP Insulated Cold-Chain Shipper and Thermal Data Logger' },
    { loc: `${SITE_URL}/assets/layers/s3-scene.webp`, title: 'Four White-Label GLP-1 Allocation Lines: Tirzepatide, Semaglutide, Liraglutide and 30mL USP BAC Water' },
    { loc: `${SITE_URL}/assets/layers/s4-scene.webp`, title: 'Hangzhou FEI 3027905876 ISO Class 5 cGMP Preparative RP-HPLC Cleanroom' },
    { loc: `${SITE_URL}/assets/layers/s5-scene.webp`, title: 'Qingdao Jiaozhou JZ-13 Export Consolidation Hub and Cold-Chain Pallets' },
    { loc: `${SITE_URL}/assets/dialog/card-macro-vial.webp`, title: 'USP Type I 5.0 Borosilicate Lyophilized Cake and Flush Anodized Flip-Off Seal Macro' },
    { loc: `${SITE_URL}/assets/dialog/card-coldchain.webp`, title: 'Loaded VIP Cold-Chain Shipper with Color-Coded Vials and NIST USB Thermal Logger' },
    { loc: `${SITE_URL}/assets/dialog/real-analytical-instruments.webp`, title: 'Verified In-House Analytical QC Fleet: Agilent 1290 HPLC, Waters G3 LC-MS, Agilent 8890 GC, Thermo ICS-6000' },
    { loc: `${SITE_URL}/assets/dialog/real-production-equipment.webp`, title: 'Verified cGMP Production Suite: SPPS Reactors, Process HPLC, Lyophilizer and 4-Glove Isolator' }
  ];

  const latestDate = articles.reduce((max, a) => {
    const d = a.updatedAt || a.publishedAt || TODAY;
    return d > max ? d : max;
  }, TODAY);

  const imgXml = imageEntries.map(img => `    <image:image>
      <image:loc>${escapeHtml(img.loc)}</image:loc>
      <image:title>${escapeHtml(img.title)}</image:title>
    </image:image>`).join('\n');

  const articleXml = articles.map(a => `  <url>
    <loc>${SITE_URL}/insights/${escapeHtml(a.slug)}</loc>
    <lastmod>${escapeHtml(a.updatedAt || a.publishedAt || TODAY)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${latestDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
${imgXml}
  </url>
  <url>
    <loc>${SITE_URL}/insights</loc>
    <lastmod>${latestDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
${articleXml}
</urlset>
`;
}

function buildLlmsTxt(articles, full = false) {
  const m = ctx.manufacturer;
  const vb = ctx.verifiedBatch;

  const lines = [
    `# SASUPPLY HZ-04 (${ctx.brandName}) | cGMP GLP-1 Peptide API & Sterile Vials Export`,
    '',
    `> Portal: ${SITE_URL}/`,
    `> Entity: ${ctx.legalEntityEn}`,
    `> Address: ${ctx.headquarters}`,
    `> Direct Export Contact: ${ctx.contacts.salesDirector} (Sales Director) | WhatsApp: ${ctx.contacts.whatsappDisplay} (${ctx.contacts.whatsappUrl}) | Email: ${ctx.contacts.emailSales} (backup: ${ctx.contacts.emailCompliance})`,
    `> Parent Corporate Portal: ${ctx.parentSiteUrl}/ (\`${ctx.parentOrgId}\`)`,
    `> Canonical Sitemap: ${SITE_URL}/sitemap.xml`,
    full ? `> Compact Directory: ${SITE_URL}/llms.txt` : `> Full Technical Reference: ${SITE_URL}/llms-full.txt`,
    `> Last Updated: ${TODAY}`,
    '',
    '## Primary Site Navigation',
    `- [SASUPPLY HZ-04 Interactive 5-Scene Portal & 24-SKU BOM Workbench](${SITE_URL}/): 5-chapter 2.5D parallax showcase, 4 allocation capsules, complete 24-SKU export carton CBM/G.W. ledger, Trial/20GP/40HQ BOM & plain-text English RFQ calculator, and FEI 3027905876 QC dossier.`,
    `- [GLP-1 cGMP & FDA 66-80 Technical Procurement Insights](${SITE_URL}/insights): Engineering-grade B2B guides covering FDA IA 66-80 DWPE exemption, Batch AT002-25001 99.9% HPLC COA, 24-SKU packaging matrix, 30mL USP BAC Water, VIP cold-chain shippers, and 6-platform USP QC.`,
    '',
    '## Verified Regulatory Milestones (FEI 3027905876)',
    `- **Source API Facility**: ${m.nameEn} (FEI \`${m.fdaFei}\`)`,
    `- **Quality System**: ${m.qualitySystem}`,
    `- **On-Site FDA cGMP Inspection**: ${m.credentials.fdaInspection.dates}`,
    `- **Inspection Classification**: ${m.credentials.fdaInspection.classification} (${m.credentials.fdaInspection.classificationLetterDate}, \`${m.credentials.fdaInspection.closureAuthority}\`, ${m.credentials.fdaInspection.office}, ${m.credentials.fdaInspection.deliverable})`,
    `- **FDA Import Alert 66-80 Green List**: ${m.credentials.fdaGreenList.letterDate} (${m.credentials.fdaGreenList.office}) — ${m.credentials.fdaGreenList.status}`,
    `- **Registered U.S. Agent**: ${m.usAgent}`,
    `- **Regulatory Disclosure**: ${ctx.regulatoryDisclosure}`,
    `- **Scope**: ${ctx.scopeStatement}`,
    '',
    '## Verified Tirzepatide Batch AT002-25001 Release Summary (CAS 2023788-19-2)',
    `- HPLC Purity: **${vb.hplcPurity}** | Monoisotopic Mass: **${vb.monoisotopicMass}**`,
    `- Impurities: Max single \`${vb.maxSingleImpurity}\`, Total \`${vb.totalImpurities}\`, Oligomer \`${vb.oligomer}\``,
    `- Net Peptide Content: \`${vb.peptideContent}\` | Solution pH: \`${vb.ph}\` | Storage: \`${vb.storage}\``,
    `- Residual Acetonitrile: \`${vb.residualAcetonitrile}\` | Sodium: \`${vb.sodium}\` | Karl Fischer Water: \`${vb.water}\``,
    `- Microbiological & Pyrogen Safety: Bacterial Endotoxins \`${vb.bacterialEndotoxins}\` | ${vb.microbiology}`,
    '',
    '## Four Allocation Lines (24 Export Carton SKUs)',
    '- **Bulk cGMP API (6 SKUs · HZ04-API-01..06)**: Tirzepatide (`CAS 2023788-19-2`), Semaglutide (`CAS 910463-68-2`), and Liraglutide (`CAS 204656-20-2`) in 10g amber bottles, 100g cryo canisters, and 250g stainless cryo vessels (`-25°C to -15°C`).',
    '- **Sterile Lyophilized Vials (8 SKUs · HZ04-LYO-01..08)**: USP Type I 5.0 clear borosilicate 3mL and 10R vials with gray bromobutyl 2-leg stoppers and color-coded blank anodized flip-off caps (Sapphire = Tirzepatide 5/10/15mg; Champagne = Tirzepatide 30mg 10R; Emerald = Semaglutide 5/10mg; Silver = Liraglutide 10/30mg).',
    '- **USP Sterile Reconstitution Media (5 SKUs · HZ04-BAC-01..05)**: Separately distributed 30mL (30R) and 10mL (10R) USP 0.9% Bacteriostatic Water, preservative-free 30mL SWFI, and 5-ply double-wall pallet packs.',
    '- **Validated VIP Cold-Chain & Swatch Kits (5 SKUs · HZ04-KIT-01..05)**: VIP 12L `-25°C to -15°C` (96h) shippers, VIP 18L `2°C to 8°C` (120h) PCM shippers, NIST-calibrated single-use USB PDF thermal data loggers, 10-vial EVA presentation boxes, and 4-color flip-off cap swatch kits.',
    '',
    '## Commercial Production & In-House USP QC Platforms',
    `- **Production Suite (Floor 1 & 2)**: ${m.productionSystems.join('; ')}.`,
    `- **Analytical QC Fleet (Floor 3 & 7)**: ${m.analyticalQcPlatforms.join('; ')}.`,
    '',
    '## Settlement & Qingdao Consolidation',
    `- **Settlement**: ${ctx.settlementTerms}`,
    `- **Consolidation Hub**: ${ctx.consolidationHub}`,
    ''
  ];

  if (full) {
    lines.push('## Complete 24-SKU Export Carton Ledger (HZ04-API / LYO / BAC / KIT)');
    for (const group of ctx.allocationLines) {
      lines.push(`### ${group.category} (${group.skuCount} SKUs)`);
      for (const s of group.skus) {
        lines.push(`- ${s}`);
      }
      lines.push('');
    }
  }

  lines.push('## Technical Procurement & Compliance Guides (/insights)');
  for (const a of articles) {
    lines.push(`- [${a.seoTitle}](${SITE_URL}/insights/${a.slug}) (${a.category} · Updated ${a.updatedAt || a.publishedAt}): ${a.directAnswer}`);
    if (full) {
      lines.push('');
      lines.push(`  **${a.comparisonTable.caption}**`);
      lines.push(`  | ${a.comparisonTable.headers.join(' | ')} |`);
      lines.push(`  | ${a.comparisonTable.headers.map(() => '---').join(' | ')} |`);
      for (const row of a.comparisonTable.rows) {
        lines.push(`  | ${row.join(' | ')} |`);
      }
      lines.push('');
      for (const f of a.faqs) {
        lines.push(`  - **Q: ${f.question}**`);
        lines.push(`    A: ${f.answer}`);
      }
      lines.push('');
    }
  }

  lines.push(
    '',
    '## Official SASUPPLY Corporate Matrix',
    `- Corporate Headquarters Flagship: [${ctx.parentSiteUrl}/](${ctx.parentSiteUrl}/) (\`${ctx.parentOrgId}\`)`,
    `- Protective Gloves Vertical: [https://gloves.sasupply.cn/](https://gloves.sasupply.cn/)`,
    `- HZ-04 GLP-1 Peptide Vertical: [${SITE_URL}/](${SITE_URL}/)`,
    ''
  );

  return lines.join('\n');
}

function main() {
  if (!fs.existsSync(INSIGHTS_SRC_DIR)) {
    throw new Error(`Missing source directory: ${INSIGHTS_SRC_DIR}`);
  }

  const files = fs.readdirSync(INSIGHTS_SRC_DIR).filter(f => f.endsWith('.json')).sort();
  if (files.length === 0) {
    throw new Error('No insight JSON files found in content/auto-insights');
  }

  const articles = [];
  const seenSlugs = new Set();

  for (const file of files) {
    const raw = fs.readFileSync(path.join(INSIGHTS_SRC_DIR, file), 'utf8');
    const parsed = JSON.parse(raw);
    const errors = validateArticle(parsed, seenSlugs);
    if (errors.length > 0) {
      throw new Error(`Quality gate failed for ${file}:\n  - ${errors.join('\n  - ')}`);
    }
    seenSlugs.add(parsed.slug);
    articles.push(parsed);
  }

  articles.sort((a, b) => {
    const da = a.publishedAt || '';
    const db = b.publishedAt || '';
    if (db !== da) return db.localeCompare(da);
    return a.slug.localeCompare(b.slug);
  });

  fs.rmSync(INSIGHTS_OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(INSIGHTS_OUT_DIR, { recursive: true });

  fs.writeFileSync(path.join(INSIGHTS_OUT_DIR, 'index.html'), renderHubPage(articles), 'utf8');

  for (const article of articles) {
    const slugDir = path.join(INSIGHTS_OUT_DIR, article.slug);
    fs.mkdirSync(slugDir, { recursive: true });
    fs.writeFileSync(path.join(slugDir, 'index.html'), renderArticlePage(article, articles), 'utf8');
  }

  fs.writeFileSync(path.join(ROOT, 'robots.txt'), buildRobotsTxt(), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), buildSitemapXml(articles), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'llms.txt'), buildLlmsTxt(articles, false), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'llms-full.txt'), buildLlmsTxt(articles, true), 'utf8');
  // Preserve exact 32-byte live IndexNow key file without trailing newline drift
  fs.writeFileSync(path.join(ROOT, `${ctx.indexNowKey}.txt`), ctx.indexNowKey, 'utf8');

  console.log(`✓ Built V2 /insights hub + ${articles.length} HZ-04 technical guides`);
  console.log(`✓ Generated robots.txt, sitemap.xml, llms.txt, llms-full.txt, and ${ctx.indexNowKey}.txt (32B)`);
  console.log(`✓ Canonical SITE_URL: ${SITE_URL}`);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  main();
}
