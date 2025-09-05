import { Router } from 'express';

const router = Router();
const RAW_URL =
  'https://raw.githubusercontent.com/SimplifyJobs/Summer2026-Internships/dev/README.md';

// 5-minute in-memory cache
let cache = { at: 0, text: '' };
const TTL_MS = 5 * 60 * 1000;

const stripTags = (s = '') => s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

function parseRecent(md, maxDays = 1, limit = 30) {
  const lines = md.split('\n');

  // Find the SWE section bounds
  let startIdx = lines.findIndex(l =>
    /software engineering internship roles/i.test(l)
  );
  if (startIdx === -1) startIdx = 0;
  let endIdx = lines.length;
  for (let i = startIdx + 1; i < lines.length; i++) {
    if (/^##\s/.test(lines[i])) { endIdx = i; break; }
  }
  const section = lines.slice(startIdx, endIdx).join('\n');

  const items = [];

  const rowRe = /<tr[\s\S]*?<\/tr>/gi;
  const tdRe = /<td[^>]*>([\s\S]*?)<\/td>/gi;
  const aRe = /<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i;

  for (const rowMatch of section.matchAll(rowRe)) {
    const row = rowMatch[0];
    const tds = Array.from(row.matchAll(tdRe)).map(m => m[1]);
    if (tds.length < 5) continue;

    const ageText = stripTags(tds[4]);
    const ageMatch = ageText.match(/(\d+)d\b/);
    if (!ageMatch) continue;
    const ageDays = parseInt(ageMatch[1], 10);
    if (!Number.isFinite(ageDays) || ageDays > maxDays) continue;

    // company/link
    const companyAnchor = aRe.exec(tds[0]);
    const company = stripTags(companyAnchor?.[2] ?? tds[0]) || 'Unknown';
    const companyUrl = companyAnchor?.[1] ?? null;

    const role = stripTags(tds[1]);
    const location = stripTags(tds[2]);

    const appAnchor = /<a[^>]+href="([^"]+)"/i.exec(tds[3]);
    const applyUrl = appAnchor?.[1] ?? companyUrl;

    items.push({
      company,
      role,
      location,
      url: applyUrl || companyUrl || null,
      ageDays,
      text: `${role} — ${location}`,
    });
    if (items.length >= limit) break;
  }

  if (items.length) return items;

  for (const line of lines.slice(startIdx, endIdx)) {
    if (!/^\|/.test(line)) continue;
    const cols = line.split('|').slice(1, -1).map(c => c.trim());
    if (cols.length < 5) continue;
    const [companyCol, roleCol, locationCol, appCol, ageCol] = cols;

    const m = ageCol.match(/(\d+)d/); if (!m) continue;
    const ageDays = parseInt(m[1], 10); if (ageDays > maxDays) continue;

    const mdLink = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/.exec(companyCol);
    const company = mdLink?.[1] ?? companyCol.replace(/\[|\]|\(.*?\)/g, '').trim();
    const applyLink =
      /\((https?:\/\/[^\s)]+)\)/.exec(appCol)?.[1] ?? mdLink?.[2] ?? null;

    const role = roleCol.replace(/[*_`]/g, '').trim();
    const location = locationCol.replace(/[*_`]/g, '').trim();

    items.push({ company, role, location, url: applyLink, ageDays, text: `${role} — ${location}` });
    if (items.length >= limit) break;
  }

  return items;
}

router.get('/simplify', async (req, res) => {
  try {
    const maxDays = Math.max(0, parseInt(req.query.days ?? '1', 10)) || 1;
    const limit = Math.max(1, Math.min(100, parseInt(req.query.limit ?? '30', 10)));

    const now = Date.now();
    if (now - cache.at > TTL_MS || !cache.text) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20_000);
      const r = await fetch(RAW_URL, {
        signal: controller.signal,
        headers: { 'user-agent': 'jobtrack/1.0 (+local dev)' },
      });
      clearTimeout(timeout);
      if (!r.ok) throw new Error(`GitHub fetch failed: ${r.status}`);
      cache = { at: now, text: await r.text() };
    }

    const items = parseRecent(cache.text, maxDays, limit);
    res.json({ items, source: 'simplify-2026', days: maxDays, count: items.length });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Failed to fetch list' });
  }
});

export default router;