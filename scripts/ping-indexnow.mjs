#!/usr/bin/env node
/**
 * SASUPPLY HZ-04 — IndexNow Instant Indexing Notifier
 * Uses existing live key a7f3c91d4e8b2065d1c48a9f3e7b5208.
 * Polls live URL until HTTP 200, then submits batch to api.indexnow.org.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const ctx = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'site-context.json'), 'utf8'));
const SITE_URL = (process.env.SITE_URL || ctx.siteUrl).replace(/\/+$/, '');
const HOST = new URL(SITE_URL).host;
const KEY = ctx.indexNowKey;
const NEW_SLUG = (process.env.NEW_SLUG || process.argv[2] || '').trim();
const WAIT_SECONDS = Number(process.env.POLL_TIMEOUT_SECONDS || 180);

function getUrlsToSubmit() {
  if (NEW_SLUG) {
    return [
      `${SITE_URL}/`,
      `${SITE_URL}/insights`,
      `${SITE_URL}/insights/${NEW_SLUG}`,
      `${SITE_URL}/llms.txt`
    ];
  }
  const dir = path.join(ROOT, 'content', 'auto-insights');
  const slugs = fs.readdirSync(dir)
    .filter(f => f.endsWith('.json'))
    .map(f => f.replace(/\.json$/, ''));
  return [
    `${SITE_URL}/`,
    `${SITE_URL}/insights`,
    ...slugs.map(s => `${SITE_URL}/insights/${s}`),
    `${SITE_URL}/llms.txt`,
    `${SITE_URL}/llms-full.txt`
  ];
}

async function waitForLive200(url) {
  const deadline = Date.now() + WAIT_SECONDS * 1000;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url, { method: 'GET', redirect: 'follow' });
      if (res.status === 200) {
        console.log(`✓ Live URL verified HTTP 200: ${url}`);
        return true;
      }
      console.log(`Waiting for HTTP 200 on ${url} (got ${res.status})...`);
    } catch (err) {
      console.log(`Waiting for ${url} (${err.message})...`);
    }
    await new Promise(r => setTimeout(r, 8000));
  }
  return false;
}

async function main() {
  const urlList = getUrlsToSubmit();
  const primaryCheckUrl = NEW_SLUG ? `${SITE_URL}/insights/${NEW_SLUG}` : `${SITE_URL}/insights`;

  const ready = await waitForLive200(primaryCheckUrl);
  if (!ready) {
    console.warn(`Timed out waiting for ${primaryCheckUrl} to return HTTP 200. Skipping IndexNow ping.`);
    process.exit(0);
  }

  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: `${SITE_URL}/${KEY}.txt`,
    urlList
  };

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload)
  });

  console.log(`IndexNow response: HTTP ${res.status} (${urlList.length} URLs submitted)`);
  if (res.status >= 400) {
    const body = await res.text();
    console.warn('IndexNow warning body:', body.slice(0, 300));
  }
}

main();
