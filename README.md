# SA SUPPLY® × apextide® — HZ-04 GLP-1 Vertical Portal (V2)

- **Live Production URL**: [https://peptides.sasupply.cn/](https://peptides.sasupply.cn/) (Vercel project `sasupply-peptides`, auto-deployed from `main`)
- **Corporate HQ**: SASUPPLY Co., Ltd. | Junhong (Qingdao) International Trading Co., Ltd. (Building 179, Huanghe East Road, Huangdao District, Qingdao, China) · [www.sasupply.cn](https://www.sasupply.cn)
- **Sales Director**: Wade Zuo · WhatsApp `+86 15376737107` · `wade@sasupply.cn` (backup: `base@sasupply.cn`)
- **Contracted cGMP Partner**: Hangzhou ApexTide Biomedical Technology Co., Ltd. (`FEI 3027905876`, FDA VAI Closed Feb 27, 2025 under `21 CFR 20.64(d)(3)`, U.S. FDA IA 66-80 Green List Sep 5, 2025)
- **Bundled V2 Assets**: 5-scene 2.5D parallax `index.html` + `app.js` + `styles.css` + 28 WebP desktop/mobile/dialog assets + 24-SKU BOM/RFQ & QC workbenches.

## SEO & GEO Infrastructure
- **Homepage (`index.html`)**: Preload hero WebP layers, Bing `msvalidate.01` meta verification, complete OG/Twitter WebP metadata, `@graph` JSON-LD (`Organization`, `Manufacturer`, `WebSite`, `WebPage`, 4-line / 24-SKU `ItemList`, `FAQPage`), lazy GA4 (`G-E3W0KF3RV5`), and crawlable links to `/insights`.
- **Technical Procurement Library (`/insights`)**: Pre-rendered B2B procurement & compliance guides matched to V2's warm biotech palette (`content/auto-insights/*.json` → `insights/`), built by `scripts/build-seo-geo.mjs`.
- **Machine-Readable Endpoints**: `/robots.txt`, `/sitemap.xml` (with WebP image sitemap extensions), `/llms.txt`, `/llms-full.txt`, and live IndexNow key `/a7f3c91d4e8b2065d1c48a9f3e7b5208.txt`.

## Build & Daily Automation
```bash
# Rebuild /insights, robots.txt, sitemap.xml, llms.txt, and llms-full.txt
node scripts/build-seo-geo.mjs

# Notify IndexNow after production push
node scripts/ping-indexnow.mjs
```

Configure `GEMINI_API_KEY` in **GitHub → Settings → Secrets and variables → Actions** and copy `scripts/daily-seo-geo.workflow.yml` to `.github/workflows/daily-seo-geo.yml` (via GitHub Web UI or a PAT with `workflow` scope) to enable unattended daily publishing (strictly whitelisted to `content/`, `insights/`, and root crawler indexes — `index.html`, `app.js`, `styles.css`, `assets/`, and `vercel.json` are never modified by cron).
