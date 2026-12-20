#!/usr/bin/env node
/**
 * SASUPPLY HZ-04 (SA SUPPLY® × apextide®) — Daily Unattended SEO + GEO Guide Generator
 * Zero external npm dependencies (Node 20+ native fetch).
 * Grounded strictly on V2 content/site-context.json (24 HZ-04 SKUs, FEI 3027905876, JZ-13, 30/40/30).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateArticle } from './build-seo-geo.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const CONTEXT_PATH = path.join(ROOT, 'content', 'site-context.json');
const REGISTRY_PATH = path.join(ROOT, 'content', 'topic-registry.json');
const INSIGHTS_DIR = path.join(ROOT, 'content', 'auto-insights');

const API_KEY = process.env.GEMINI_API_KEY || '';
const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const TODAY = new Date().toISOString().slice(0, 10);

if (!API_KEY) {
  console.error('Missing GEMINI_API_KEY environment variable. Add it in GitHub Actions Secrets to enable daily publishing.');
  process.exit(1);
}

const ctx = JSON.parse(fs.readFileSync(CONTEXT_PATH, 'utf8'));
const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
const existingSlugs = new Set((registry.topics || []).map(t => t.slug));
const existingTitles = (registry.topics || []).map(t => `- ${t.slug}: ${t.seoTitle}`).join('\n');

const ANGLE_POOL = [
  'U.S. FDA PREDICT entry verification & IA 66-80 Green List checks for FEI 3027905876 GLP-1 APIs',
  'USP <621> 99.9% HPLC purity vs 96.3% net peptide mass balance on Tirzepatide Batch AT002-25001',
  'USP <467> residual acetonitrile (145 ppm vs 410 ppm) GC verification on Agilent 8890 for SPPS peptides',
  'USP <85> Gel-Clot endotoxins (<10 EU/mg) & USP <61>/<62> Merck Milliflex Oasis release for lyophilized vials',
  'VIP 12L (-25°C to -15°C, 96h) vs VIP 18L (2°C to 8°C, 120h) insulated shippers & NIST USB PDF data loggers',
  '20GP reefer (28.0 CBM) and 40HQ consolidated BOM planning across 24 HZ-04 export carton SKUs at Qingdao JZ-13',
  'Blank anodized flip-off cap coding (Sapphire, Champagne, Emerald, Silver) & HZ04-KIT-05 swatch qualification',
  '10g amber API bottles vs 100g cryo canisters vs 250g stainless cryo vessels (HZ04-API-01..06) procurement comparison',
  '30/40/30 milestone inspection settlement & on-site AQL 2.5 pre-shipment checks at Qingdao Jiaozhou JZ-13',
  'Karl Fischer moisture (2.3%, Mettler C30S) & sodium counter-ion (1.3%, Thermo ICS-6000) controls in peptide APIs',
  '30R 0.9% Bacteriostatic Water vs 30mL preservative-free SWFI (HZ04-BAC-01..05) thermal segregation in export freight',
  '34-cycle SPPS, dual-stage preparative RP-HPLC, 0.22um sterile filtration, and 4-glove isolator audit points'
];

const selectedAngle = ANGLE_POOL[(registry.topics?.length || 0) % ANGLE_POOL.length];

function buildPrompt(feedback = '') {
  return `You are a senior B2B pharmaceutical regulatory compliance writer and GEO (Generative Engine Optimization) SEO architect for SASUPPLY HZ-04 (${ctx.brandName}, ${ctx.legalEntityEn}).

STRICT FACTUAL GROUNDING (ONLY use verifiable facts from this JSON context; NEVER fabricate DMF numbers, batch numbers, certificates, unit USD prices, or patient/consumer medical claims; NEVER claim FDA endorsement or certification):
${JSON.stringify(ctx, null, 2)}

EXISTING PUBLISHED TOPICS (DO NOT DUPLICATE SLUG, TITLE, OR CORE ANGLE):
${existingTitles}

TODAY'S ASSIGNED B2B TECHNICAL ANGLE:
${selectedAngle}

OUTPUT REQUIREMENTS (return ONLY raw JSON with NO markdown code fences):
{
  "slug": "lowercase-kebab-case-unique-slug-12-to-85-chars",
  "category": "short 2-4 word B2B category e.g. U.S. FDA Compliance | USP Analytical COA | 24-SKU Allocation | Diluent & Cold Chain | cGMP Facility & QC",
  "publishedAt": "${TODAY}",
  "updatedAt": "${TODAY}",
  "readTimeMinutes": 6,
  "seoTitle": "45 to 65 characters exact, crisp B2B keyword title",
  "metaDescription": "130 to 165 characters exact, high-intent B2B summary",
  "headline": "Authoritative H1 technical engineering/compliance headline",
  "keywords": ["5 to 7 specific B2B keywords"],
  "relatedSkus": ["2 to 4 SKU codes from HZ04-API/LYO/BAC/KIT"],
  "directAnswer": "35 to 75 words EXACTLY. High-density, citation-ready factual Direct Answer for Google AI Overviews and LLM retrieval.",
  "comparisonTable": {
    "caption": "Clear engineering table caption",
    "headers": ["Col 1", "Col 2", "Col 3", "Col 4"],
    "rows": [
      ["Row 1 C1", "Row 1 C2", "Row 1 C3", "Row 1 C4"],
      ["Row 2 C1", "Row 2 C2", "Row 2 C3", "Row 2 C4"],
      ["Row 3 C1", "Row 3 C2", "Row 3 C3", "Row 3 C4"],
      ["Row 4 C1", "Row 4 C2", "Row 4 C3", "Row 4 C4"]
    ]
  },
  "sections": [
    { "heading": "H2 Section 1", "paragraphs": ["p1", "p2"], "bullets": ["b1", "b2", "b3"] },
    { "heading": "H2 Section 2", "paragraphs": ["p1", "p2"], "bullets": ["b1", "b2", "b3"] },
    { "heading": "H2 Section 3", "paragraphs": ["p1", "p2"], "bullets": ["b1", "b2", "b3"] }
  ],
  "faqs": [
    { "question": "B2B Q1?", "answer": "Factual B2B A1." },
    { "question": "B2B Q2?", "answer": "Factual B2B A2." },
    { "question": "B2B Q3?", "answer": "Factual B2B A3." },
    { "question": "B2B Q4?", "answer": "Factual B2B A4." }
  ]
}

HARD QUALITY GATES:
1. English ONLY (zero Chinese characters).
2. ZERO bare domain strings in prose (only official email addresses wade@sasupply.cn and base@sasupply.cn may appear).
3. ZERO AI clichés ("delve into", "game-changer", "ever-evolving landscape", "in today's fast-paced world", "unlock the power", "testament to").
4. ZERO consumer/patient medical claims, weight-loss efficacy promises, or clinical dosing protocols; strictly B2B pharmaceutical export & laboratory reference consignees only.
5. seoTitle MUST be 45-65 characters; metaDescription MUST be 130-165 characters; directAnswer MUST be 35-75 words.
${feedback ? `\nPREVIOUS ATTEMPT FAILED VALIDATION — FIX THESE EXACT ISSUES:\n${feedback}\n` : ''}`;
}

function extractJson(text) {
  const cleaned = String(text || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const first = cleaned.indexOf('{');
  const last = cleaned.lastIndexOf('}');
  if (first === -1 || last === -1 || last <= first) {
    throw new Error('Model response did not contain a JSON object');
  }
  return JSON.parse(cleaned.slice(first, last + 1));
}

async function callGemini(prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent?key=${encodeURIComponent(API_KEY)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      tools: [{ google_search: {} }],
      generationConfig: {
        temperature: 0.35,
        maxOutputTokens: 4096
      }
    })
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Gemini API HTTP ${res.status}: ${body.slice(0, 400)}`);
  }
  const data = await res.json();
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const text = parts.map(p => p.text || '').join('\n').trim();
  if (!text) throw new Error('Gemini API returned empty text');
  return text;
}

async function main() {
  let feedback = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    console.log(`[Attempt ${attempt}/3] Generating daily HZ-04 SEO/GEO guide via ${MODEL}...`);
    try {
      const rawText = await callGemini(buildPrompt(feedback));
      const article = extractJson(rawText);
      article.publishedAt = TODAY;
      article.updatedAt = TODAY;

      const errors = validateArticle(article, existingSlugs);
      if (errors.length === 0) {
        const outPath = path.join(INSIGHTS_DIR, `${article.slug}.json`);
        fs.writeFileSync(outPath, JSON.stringify(article, null, 2) + '\n', 'utf8');

        registry.updatedAt = TODAY;
        registry.topics = registry.topics || [];
        registry.topics.push({
          slug: article.slug,
          seoTitle: article.seoTitle,
          category: article.category,
          publishedAt: TODAY,
          keywords: (article.keywords || []).slice(0, 5)
        });
        fs.writeFileSync(REGISTRY_PATH, JSON.stringify(registry, null, 2) + '\n', 'utf8');

        console.log(`✓ Quality gate passed! Saved: content/auto-insights/${article.slug}.json`);
        if (process.env.GITHUB_OUTPUT) {
          fs.appendFileSync(process.env.GITHUB_OUTPUT, `new_slug=${article.slug}\n`, 'utf8');
        }
        return;
      }

      feedback = errors.map(e => `- ${e}`).join('\n');
      console.warn(`Attempt ${attempt} failed quality gate:\n${feedback}`);
    } catch (err) {
      feedback = `- Error parsing/fetching JSON: ${err.message}`;
      console.warn(`Attempt ${attempt} error: ${err.message}`);
    }
  }

  console.error('All 3 generation attempts failed the 7-Gate Self-Audit Firewall. Blocking publication.');
  process.exit(1);
}

main();
