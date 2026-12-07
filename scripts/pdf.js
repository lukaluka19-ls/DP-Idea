const fs = require('fs');
const D = require('./data');
const OUT = process.argv[2];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const eur = (n) => (Math.round(n) < 0 ? '−' : '') + '€' + Math.abs(Math.round(n)).toLocaleString('en-US');
const eur2 = (n) => '€' + n.toFixed(2);

// ---- same math as the Excel sheets ----
const wScore = (scores, weights) => { const w = Object.values(weights); return scores.reduce((a, s, i) => a + s * w[i], 0) / w.reduce((a, b) => a + b, 0); };
const UE = { pay: 0.035, fix: 0.35, duty: 3, refund: 0.05, over: 1 };
const products = D.products.map(p => {
  const [name, niche, from, cost, ship, price, scores, chall] = p;
  const contrib = price - cost - ship - (from === 'CN' ? UE.duty : 0) - (price * UE.pay + UE.fix) - price * UE.refund - UE.over;
  return { name, niche, from, cost, ship, price, margin: (price - cost - ship) / price, score: wScore(scores, D.productWeights), maxCpa: contrib, be: price / contrib, chall };
});
const ranked = [...products].sort((a, b) => b.score - a.score);
const F = D.forecast, fixed = F.fixed.reduce((a, x) => a + x[1], 0), startup = F.startup.reduce((a, x) => a + x[1], 0);
let cum = 0;
const fc = F.months.map((m, i) => { const orders = F.adSpend[i] / F.cpa[i], rev = orders * F.aov[i]; const net = rev - rev * F.cogsPct - rev * F.feesPct - fixed - F.adSpend[i]; cum += net; return { m, ad: F.adSpend[i], cpa: F.cpa[i], orders, aov: F.aov[i], rev, net, cum, roas: rev / F.adSpend[i] }; });
const worst = Math.min(0, ...fc.map(x => x.cum)), peak = startup - worst, capital = peak * 1.3, profit6 = fc.reduce((a, x) => a + x.net, 0);
const beRoas = 1 / (1 - F.cogsPct - F.feesPct);
const firstPos = (fc.find(x => x.net > 0) || {}).m;

// ---- charts (static SVG; palette from dataviz reference) ----
const C = { s1: '#257de0', s2: '#f47230', text: '#191919', muted: '#666666', grid: '#e6e6e6' };
function hbar(rows, { max, fmt, w = 640, rowH = 26, labelW = 210 }) {
  const h = rows.length * rowH + 24, plotW = w - labelW - 60;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" font-family="Inter, Segoe UI, Arial" font-size="12">`;
  [0, 0.25, 0.5, 0.75, 1].forEach(t => { const x = labelW + plotW * t; s += `<line x1="${x}" y1="4" x2="${x}" y2="${h - 18}" stroke="${C.grid}" stroke-width="1"/><text x="${x}" y="${h - 4}" fill="${C.muted}" font-size="10" text-anchor="middle">${fmt(max * t)}</text>`; });
  rows.forEach((r, i) => {
    const y = 6 + i * rowH, bw = Math.max(2, plotW * r.v / max), bh = rowH - 10;
    s += `<text x="${labelW - 8}" y="${y + bh / 2 + 4}" fill="${C.text}" text-anchor="end">${esc(r.label)}</text>`;
    s += `<path d="M${labelW},${y} h${bw - 4} a4,4 0 0 1 4,4 v${bh - 8} a4,4 0 0 1 -4,4 h-${bw - 4} z" fill="${r.color || C.s1}"/>`;
    s += `<text x="${labelW + bw + 6}" y="${y + bh / 2 + 4}" fill="${C.text}" font-weight="600">${fmt(r.v)}</text>`;
  });
  return s + '</svg>';
}
function forecastChart() {
  const w = 640, h = 250, L = 56, R = 70, T = 16, B = 30, pw = w - L - R, ph = h - T - B;
  const max = 9000, x = i => L + pw * (i + 0.5) / fc.length, y = v => T + ph * (1 - v / max);
  let s = `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" font-family="Inter, Segoe UI, Arial" font-size="11">`;
  for (let v = 0; v <= max; v += 3000) s += `<line x1="${L}" x2="${w - R}" y1="${y(v)}" y2="${y(v)}" stroke="${C.grid}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" fill="${C.muted}" font-size="10">${eur(v)}</text>`;
  fc.forEach((d, i) => s += `<text x="${x(i)}" y="${h - 10}" text-anchor="middle" fill="${C.muted}">${d.m}</text>`);
  [['rev', C.s1, 'Revenue'], ['ad', C.s2, 'Ad spend']].forEach(([k, col, name]) => {
    s += `<polyline fill="none" stroke="${col}" stroke-width="2" points="${fc.map((d, i) => `${x(i)},${y(d[k])}`).join(' ')}"/>`;
    fc.forEach((d, i) => s += `<circle cx="${x(i)}" cy="${y(d[k])}" r="4" fill="${col}" stroke="#fff" stroke-width="2"/>`);
    const last = fc[fc.length - 1];
    s += `<text x="${x(fc.length - 1) + 10}" y="${y(last[k]) + 4}" fill="${C.text}" font-weight="600">${name} ${eur(last[k])}</text>`;
  });
  return s + '</svg>';
}

// ---- tables ----
const table = (head, rows, cls = '') => `<table class="${cls}"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const supRanked = D.suppliers.map(s => ({ s, score: wScore(s[5], D.supplierCriteria) })).sort((a, b) => b.score - a.score);
const modRanked = D.models.map(m => ({ m, score: wScore(m[1], D.modelCriteria) })).sort((a, b) => b.score - a.score);
const phaseRows = [];
const byPhase = {}; D.plan.forEach(p => { const k = `W${p[0]}`; (byPhase[k] = byPhase[k] || []).push(p); });

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>DropS - Dropshipping Launch Plan</title>
<style>
@page { size: A4; margin: 16mm 15mm 16mm 15mm; }
* { box-sizing: border-box; }
body { font-family: "Segoe UI", Inter, Arial, sans-serif; color: #191919; font-size: 10.5pt; line-height: 1.45; margin: 0; }
h1 { font-size: 30pt; line-height: 1.1; margin: 0 0 8px; letter-spacing: -0.5px; }
h2 { font-size: 17pt; margin: 0 0 4px; color: #1f3a5f; border-bottom: 2px solid #257de0; padding-bottom: 4px; }
h3 { font-size: 12pt; margin: 14px 0 4px; color: #1f3a5f; }
.section { break-before: page; }
.kicker { color: #257de0; font-weight: 700; text-transform: uppercase; font-size: 9pt; letter-spacing: 1px; }
.lead { color: #444; font-size: 11pt; margin: 6px 0 12px; }
table { width: 100%; border-collapse: collapse; margin: 6px 0 10px; font-size: 9pt; }
th { background: #1f3a5f; color: #fff; text-align: left; padding: 5px 6px; font-weight: 600; }
td { border-bottom: 1px solid #dde3ec; padding: 4px 6px; vertical-align: top; }
tr { break-inside: avoid; }
tr:nth-child(even) td { background: #f6f8fb; }
.num td:not(:first-child) { text-align: right; }
.tiles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 16px 0; }
.tile { border: 1px solid #dde3ec; border-radius: 8px; padding: 10px 12px; }
.tile .v { font-size: 18pt; font-weight: 700; color: #1f3a5f; }
.tile .l { font-size: 8.5pt; color: #666; }
.box { background: #eff4fa; border-left: 4px solid #257de0; padding: 10px 14px; border-radius: 4px; margin: 10px 0; break-inside: avoid; }
.warn { background: #fff4e5; border-left-color: #f2a600; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.card { border: 1px solid #dde3ec; border-radius: 8px; padding: 10px 14px; break-inside: avoid; }
.card h3 { margin-top: 0; }
ul { margin: 4px 0 8px 18px; padding: 0; } li { margin: 2px 0; }
.small { font-size: 8.5pt; color: #666; }
.cover { height: 255mm; display: flex; flex-direction: column; justify-content: center; }
.badge { display: inline-block; padding: 1px 7px; border-radius: 10px; font-size: 8pt; font-weight: 700; }
.dev { background: #e3effc; color: #1f3a5f; } .mkt { background: #fde7d9; color: #8a3a10; } .both { background: #e5f6ef; color: #0b5e46; }
.chart { break-inside: avoid; margin: 6px 0 4px; }
.cap { font-size: 8.5pt; color: #666; margin-top: -2px; }
a { color: #0563c1; word-break: break-all; }
</style></head><body>

<div class="cover">
  <div class="kicker">Business plan · December 2026</div>
  <h1>DropS<br>Dropshipping launch plan<br><span style="color:#257de0">Serbia → European Union</span></h1>
  <p class="lead">For the founder (developer &amp; investor) and the marketing lead. Built from the r/Dropshipping Beginner's Guide (text.txt) and 2026 market, customs and advertising data. The working version is the Excel file <b>DropS_Dropshipping_Plan.xlsx</b>, where every number here can be changed.</p>
  <div class="tiles">
    <div class="tile"><div class="v">${eur(Math.round(capital / 100) * 100)}</div><div class="l">Recommended starting capital (peak cash need + 30%)</div></div>
    <div class="tile"><div class="v">${firstPos}</div><div class="l">First profitable month (realistic scenario)</div></div>
    <div class="tile"><div class="v">${beRoas.toFixed(2)}x</div><div class="l">Break-even ROAS: below this, ads lose money</div></div>
    <div class="tile"><div class="v">Shopify</div><div class="l">Platform · EU customers · EU-warehouse suppliers</div></div>
  </div>
  <div class="two">
    <div class="card"><h3>Developer / investor</h3>Company &amp; payments, store build, tracking, automation, suppliers, finances and the KPI dashboard.</div>
    <div class="card"><h3>Marketing lead</h3>Brand, short-form video, paid social, creators/influencers, community, email copy and the content calendar.</div>
  </div>
</div>

<div class="section">
  <div class="kicker">01</div><h2>Executive summary</h2>
  <ul>
    <li><b>Model with the best ROI from Serbia:</b> a <b>niche brand store</b> (not a general store) selling to the EU, using <b>EU-warehouse suppliers</b>. Since <b>1 July 2026</b> every non-EU parcel to EU consumers pays a <b>€3 duty per item line</b>, and the US ended its $800 duty-free rule in August 2025. Cheap China-direct dropshipping no longer pays.</li>
    <li><b>Platform:</b> Shopify. It won the r/Dropshipping platform poll, and as a developer you can customise themes (Liquid), add JSON-LD schema yourself (the guide notes an app charges $399 for this) and automate operations with the Admin API.</li>
    <li><b>Main supplier:</b> CJdropshipping (free, EU stock for selected SKUs, custom packaging, later private label). Use Spocket/BigBuy for fast EU delivery on test products.</li>
    <li><b>Products to test first (3):</b> LED monitor light bar (desk-setup niche: the developer knows this audience), heatless curling set (the marketing lead can demo it herself), pet hair remover (top TikTok demo product). All are light, cheap to ship and easy to show on video.</li>
    <li><b>Marketing:</b> paid social (50% of dropshippers in the guide's poll say it drives most sales) using 9:16 demo videos, plus organic TikTok/Reels (21.7%), turning the best organic posts into ads.</li>
    <li><b>Biggest blocker:</b> getting paid. Shopify Payments and Stripe are not available to Serbian entities, and flat-rate (paušal) tax excludes retail trade. Decide the company setup with an accountant in week 1.</li>
  </ul>
  <h3>Reality check: what the statistics say</h3>
  ${table(['Metric', '2026 figure', 'What it means for us'], [
    ['Stores that become profitable in year 1', '~10-20% (strict: 1-5%)', 'Treat the first 90 days as paid learning; kill rules protect the budget.'],
    ['Net margin of efficient stores', '~10-20%', 'Do not plan on 50%+ margins after ads.'],
    ['TikTok ads (5,900+ brands)', 'CPM $4.08 · CVR 1.56% · ROAS 1.51', 'Median ROAS 1.51 is <b>below</b> our break-even of ' + beRoas.toFixed(2) + 'x: we need better-than-median creatives and bundles.'],
    ['Meta vs TikTok CPM (2025)', '$14.19 vs $13.26', 'Meta usually converts better despite higher CPMs. Start with Meta + TikTok.'],
    ['Channel driving most sales (guide poll)', 'Paid social 50% · organic social 21.7% · SEO 17.4%', 'Video creative quality is the main lever, so it is the marketing lead\'s job #1.'],
  ])}
  <p class="small">Most dropshipping statistics come from vendors (suppliers, SaaS tools) with a commercial interest. Treat them as directional. Sources on the last page.</p>
</div>

<div class="section">
  <div class="kicker">02</div><h2>Living in Serbia: the challenges no guide mentions</h2>
  <p class="lead">These problems are specific to Serbia and come before any product or ad decision.</p>
  ${table(['Challenge', 'What it means', 'What we do'], [
    ['<b>Payments</b>', 'Shopify Payments, Stripe and Revolut Business are not available to Serbian entities. PayPal is the main option and card gateways need a registered company.', 'Option A: Serbian company (DOO or entrepreneur keeping books) + PayPal Business + Payoneer. Option B: foreign entity (e.g. US LLC or Estonian OÜ) for Stripe card checkout. Card checkout lifts conversion, but B adds foreign filings and Serbian CFC/tax-residency questions. <b>Decide with an accountant.</b>'],
    ['<b>Tax regime</b>', 'Flat-rate (paušal) tax is not allowed when the main activity is retail trade; paušal limit 6M RSD/yr, VAT threshold 8M RSD.', 'Budget for an accountant (~€100/month) and an entrepreneur-with-books or DOO structure.'],
    ['<b>EU VAT / IOSS</b>', 'A non-EU seller selling to EU consumers must handle EU VAT (IOSS for parcels ≤ €150 needs an EU intermediary for Serbian sellers).', 'EU VAT advice before launch; prefer EU-stock suppliers; show prices VAT-inclusive.'],
    ['<b>EU €3 duty</b>', 'From 1 Jul 2026 to 1 Jul 2028: €3 per item line on low-value parcels from outside the EU. Product IDs required per line from 1 Nov 2026.', 'Already in the Unit Economics sheet. Prefer EU warehouses; bundle items under one tariff line.'],
    ['<b>US market</b>', 'US de minimis ($800 duty-free) ended 29 Aug 2025; tariffs on China goods.', 'Not a launch market. Revisit only with US-warehouse suppliers.'],
    ['<b>TikTok Shop</b>', 'Needs a company in a supported market (US, UK, some EU countries).', 'Use TikTok for ads + organic only.'],
    ['<b>Receiving money</b>', 'Banks may ask for proof of the origin of foreign income; PayPal withdrawals go through a Serbian bank.', 'Keep invoices and payout reports; use a company account from day one.'],
    ['<b>Time zone &amp; language</b>', 'Support in EN/DE; customers expect replies within 24 h.', 'Canned replies + AI-assisted translation; SOPs by week 11.'],
  ])}
  <div class="box warn"><b>Not legal or tax advice.</b> Serbian and EU rules change often. Take this page to a Serbian accountant who handles e-commerce exports before registering anything.</div>
</div>

<div class="section">
  <div class="kicker">03</div><h2>Best-ROI dropshipping type &amp; platform</h2>
  <p class="lead">Each model is scored 1-5 on margin, capital, speed, scalability, defensibility, feasibility from Serbia (weighted 20%) and risk.</p>
  ${table(['#', 'Model', 'Score / 5', 'Typical margin', 'Why'], modRanked.map((x, i) => [i + 1, `<b>${esc(x.m[0])}</b>`, x.score.toFixed(2), esc(x.m[2]), esc(x.m[3])]))}
  <div class="box"><b>Path:</b> start with a niche brand store on EU-stock suppliers → add POD for a developer/geek apparel line once traffic exists → move the proven winner to <b>private label</b> (own packaging, bulk EU stock) for 40-60% margins.</div>
  <h3>Platform: Shopify</h3>
  ${table(['Platform', 'Cost', 'Verdict for a developer'], [
    ['<b>Shopify (recommended)</b>', 'Basic ~$39/mo (~$29 billed yearly)', 'The r/Dropshipping poll winner. Best app ecosystem (DSers, CJ, Klaviyo), Liquid themes, Admin/Storefront APIs, Hydrogen for headless later. Fastest to launch.'],
    ['WooCommerce', 'Free + hosting + plugins', 'Full control, but you maintain hosting, security and updates. Only if you want a custom stack and accept the extra work.'],
    ['Wix / Squarespace / BigCommerce', 'Similar to Shopify', 'Fewer dropshipping integrations; no advantage for us.'],
    ['Marketplaces (eBay, Etsy, Amazon)', 'Fees per sale', 'Strict dropshipping policies (see guide: "Platform Policies"); no brand asset.'],
  ])}
  <h3>Developer advantages to use</h3>
  <ul>
    <li>Custom theme sections (bundle builder, sticky add-to-cart, comparison tables); keep Lighthouse mobile above 80.</li>
    <li>JSON-LD Product/Review/FAQ schema, a clean Google Merchant feed and Meta Conversions API via server events.</li>
    <li>A small internal app: supplier stock/price sync, order-tracking alerts, a daily KPI dashboard (Shopify API → Google Sheets).</li>
    <li>Later, a sellable asset: a Shopify app or tools for other Balkan merchants.</li>
  </ul>
</div>

<div class="section">
  <div class="kicker">04</div><h2>Top suppliers</h2>
  <p class="lead">Weighted on EU delivery speed (25%), price (20%), catalogue, automation, branding and monthly cost. Full scoring in the "Suppliers" sheet.</p>
  ${table(['#', 'Supplier', 'Score', 'Warehouses', 'EU delivery', 'Fee', 'Best use'], supRanked.map((x, i) => [i + 1, `<b>${esc(x.s[0])}</b>`, x.score.toFixed(2), esc(x.s[2]), esc(x.s[3]), esc(x.s[4]), esc(x.s[6])]))}
  <div class="box"><b>Supplier rules:</b> order samples from 2 suppliers per product and time the delivery to Serbia and to a friend in the EU. Only list SKUs with confirmed EU stock. Ask for CE/UN38.3 documents on anything with LEDs or batteries. Re-check prices every month.</div>
</div>

<div class="section">
  <div class="kicker">05</div><h2>Top 10 winning-product candidates</h2>
  <p class="lead">Scored on demand (20%), margin, competition, ad-ability on video (15% each), shipping, returns, regulation (10% each) and repeat purchase (5%). The scores are planning estimates: validate each product with Google Trends, Meta Ad Library and samples before spending on ads.</p>
  <div class="chart">${hbar(ranked.map(p => ({ label: p.name, v: p.score })), { max: 5, fmt: v => v.toFixed(v % 1 ? 2 : 0) })}</div>
  <div class="cap">Weighted score out of 5 (higher is better).</div>
  ${table(['Product', 'Ships', 'Price', 'Gross margin', 'Max CPA*', 'Break-even ROAS', 'Score'], ranked.map(p => [`<b>${esc(p.name)}</b>`, p.from, eur(p.price), Math.round(p.margin * 100) + '%', eur2(p.maxCpa), p.be.toFixed(2) + 'x', p.score.toFixed(2)]), 'num')}
  <p class="small">*Max CPA = what you can pay in ads per order before losing money, after product, shipping, EU duty (CN only), payment fees, a 5% refund reserve and €1 overhead.</p>
</div>

<div class="section">
  <h3 style="margin-top:0">Market challenges by product</h3>
  ${table(['Product', 'Niche', 'Market challenges'], ranked.map(p => [`<b>${esc(p.name)}</b>`, esc(p.niche), esc(p.chall)]))}
  <div class="box"><b>What the scores hide: AOV.</b> The top-scoring items (curler, pet roller) sell for €19-24, so the most you can pay per order is only ~€11-13, while 2026 CPAs are usually €15-25. They only work with <b>bundles</b> (2-packs, "complete kit") and upsells. The light bar (€39) leaves ~€22 per order, which is why it leads the test even though it scores #3.</div>
  <div class="box"><b>Test plan:</b> three products at a time: <b>LED monitor light bar</b> (desk setup), <b>heatless curling set</b> (beauty, filmed by the marketing lead), <b>pet hair remover</b> (pets). €20-30/day each with 3-5 creatives. Kill or scale after ~€100-150 per product using the kill rules in "Unit Economics".</div>
</div>

<div class="section">
  <div class="kicker">06</div><h2>Marketing: what works for other dropshippers</h2>
  <p class="lead">From the r/Dropshipping poll in the guide: "What channel drives the most sales for your operation?"</p>
  <div class="chart">${hbar(D.pollChannels.map(c => ({ label: c[0], v: c[1] })), { max: 50, fmt: v => v.toFixed(v % 1 ? 1 : 0) + '%', rowH: 28 })}</div>
  <div class="cap">Share of respondents naming each channel as their #1 source of sales.</div>
  <h3>Approaches that work (guide + 2026 practice)</h3>
  ${table(['Approach', 'How', 'Owner', 'KPI'], D.approaches.map(a => [`<b>${esc(a[0])}</b>`, esc(a[1]), `<span class="badge ${a[2] === 'Developer' ? 'dev' : a[2] === 'Marketing' ? 'mkt' : 'both'}">${a[2]}</span>`, esc(a[3])]))}
</div>

<div class="section">
  <div class="kicker">07</div><h2>Marketing plan (for the marketing lead)</h2>
  <h3>The funnel</h3>
  ${table(['Stage', 'Goal', 'Content / channel', 'KPI'], [
    ['<b>See</b> (cold)', 'Stop the scroll', '9:16 demo videos, UGC reviews, trend formats on TikTok, Reels, Meta ads', 'Hook rate > 25% · CTR > 1.5% · CPC < €1'],
    ['<b>Think</b> (warm)', 'Build trust', 'Retargeting with reviews, before/after, "how it works", FAQ ads', 'Add-to-cart rate > 8%'],
    ['<b>Do</b> (hot)', 'Close the sale', 'Bundle offer, abandoned-cart email/SMS, free-shipping threshold', 'Conversion rate > 2% · CPA < Max CPA'],
    ['<b>Care</b> (customers)', 'Repeat + referrals', 'Post-purchase email, review request, community group', 'Email > 15% of revenue by M4'],
  ])}
  <h3>Budget split by phase (from the Excel "Marketing Channels" sheet)</h3>
  ${table(['Channel', 'Launch M1-2', 'Growth M3-4', 'Scale M5-6'], D.allocation.map(a => [esc(a[0]), Math.round(a[1] * 100) + '%', Math.round(a[2] * 100) + '%', Math.round(a[3] * 100) + '%']), 'num')}
  <h3>Creative system: the most important habit</h3>
  <ul>
    <li><b>Volume:</b> 10+ new ad videos per week. Winning ads usually fade within 2-4 weeks.</li>
    <li><b>Formula:</b> hook (0-2 s, show the problem) → demo (product solving it) → proof (result, review) → offer/CTA. Captions on, 15-30 s.</li>
    <li><b>Test hooks, not whole videos:</b> keep the body and swap the first 3 seconds.</li>
    <li><b>Organic first:</b> post 2 TikToks + 1 Reel daily; boost posts that beat the account average as Spark Ads / Meta ads.</li>
    <li><b>Creators:</b> seed 10-20 micro-creators (5k-50k followers) a month; pay for usage rights rather than reach.</li>
    <li><b>Compliance:</b> no medical claims ("cures acne"), no fake reviews, no before/after for health products. Meta/TikTok ban accounts for this.</li>
  </ul>
  <h3>Weekly content rhythm</h3>
  ${table(['Day', 'Platform', 'Format', 'Idea'], D.calendar.map(c => c.map(esc)))}
</div>

<div class="section">
  <div class="kicker">08</div><h2>Who does what</h2>
  <div class="two">
    <div class="card"><h3><span class="badge dev">Developer / investor</span></h3><ul>
      <li>Company, accountant, payments, EU VAT</li><li>Funds the budget; owns the P&amp;L and cash</li>
      <li>Shopify build, speed, schema, legal pages (GDPR, 14-day returns)</li><li>Pixel + Conversions API, Merchant feed, Klaviyo flows</li>
      <li>Suppliers, samples, order issues, refunds</li><li>Daily KPI dashboard; kill/scale calls with the marketing lead</li>
      <li>Landing-page tests: bundles, upsells, price</li></ul></div>
    <div class="card"><h3><span class="badge mkt">Marketing lead</span></h3><ul>
      <li>Brand name, visual identity, tone of voice</li><li>Competitor swipe file (Meta Ad Library, TikTok Creative Center)</li>
      <li>Filming &amp; editing: 10+ creatives/week</li><li>Running Meta &amp; TikTok campaigns (with the developer on budgets)</li>
      <li>Organic social: 2 TikToks + 1 Reel/day</li><li>Creator/influencer seeding and usage rights</li>
      <li>Email copy, community group, meme account</li></ul></div>
  </div>
  <div class="box"><b>Shared rituals:</b> 30-minute review every Monday (spend, CPA, ROAS vs break-even, top 3 creatives, next week's tests). Agree in writing up front on profit split, who owns which accounts (ad accounts, domain, store), time per week, and what happens if one of you stops. That protects the business and the relationship.</div>
  <h3>KPI targets</h3>
  ${table(['KPI', 'Kill below', 'Good', 'Owner'], [
    ['Hook rate (3-s views / impressions)', '20%', '> 30%', 'Marketing'], ['Link CTR', '1%', '> 1.5-2%', 'Marketing'], ['CPC', '> €1.50', '< €0.80', 'Marketing'],
    ['Add-to-cart rate', '4%', '> 8%', 'Developer'], ['Store conversion rate', '1%', '> 2.5%', 'Developer'], ['ROAS', `< ${beRoas.toFixed(2)}x (break-even)`, `> ${(beRoas * 1.3).toFixed(1)}x`, 'Both'],
    ['Refund rate', '> 8%', '< 4%', 'Developer'],
  ])}
</div>

<div class="section">
  <div class="kicker">09</div><h2>90-day roadmap</h2>
  ${table(['Week', 'Task', 'Owner', 'Done when'], D.plan.map(p => [p[0], `<b>${esc(p[1])}:</b> ${esc(p[2])}`, `<span class="badge ${p[3] === 'Developer' ? 'dev' : p[3] === 'Marketing' ? 'mkt' : 'both'}">${p[3]}</span>`, esc(p[5])]))}
  <p class="small">Track status in the Excel "90-Day Plan" sheet (dropdown + filter by owner).</p>
</div>

<div class="section">
  <div class="kicker">10</div><h2>Budget &amp; 6-month forecast (investor view)</h2>
  <p class="lead">Realistic scenario: ad budget grows from €600 to €3,200/month while cost per order falls from €24 to €15 as creatives and pixel data improve. COGS + shipping 32% of revenue; fees + refunds 8.5%; fixed costs ${eur(fixed)}/month.</p>
  <div class="chart">${forecastChart()}</div>
  <div class="cap">Monthly revenue vs ad spend, realistic scenario (EUR).</div>
  ${table(['Month', 'Ad spend', 'CPA', 'Orders', 'AOV', 'Revenue', 'ROAS', 'Net profit', 'Cumulative'], fc.map(d => [d.m, eur(d.ad), eur(d.cpa), Math.round(d.orders), eur(d.aov), eur(d.rev), d.roas.toFixed(2) + 'x', eur(d.net), eur(d.cum)]), 'num')}
  <div class="two">
    <div>${table(['Startup costs', '€'], [...F.startup.map(s => [esc(s[0]), eur(s[1])]), ['<b>Total</b>', `<b>${eur(startup)}</b>`]], 'num')}</div>
    <div>${table(['Investor summary', ''], [
      ['Worst cumulative operating loss', eur(worst)], ['Peak cash needed', eur(peak)], ['Recommended capital (+30% safety)', `<b>${eur(capital)}</b>`],
      ['6-month net profit (scenario)', eur(profit6)], ['6-month ROI on capital', Math.round(profit6 / capital * 100) + '%'], ['First profitable month', firstPos]], 'num')}</div>
  </div>
  <div class="box warn">This is a <b>scenario, not a promise</b>. Only ~10-20% of stores turn a profit in year 1. If CPA stays at €24, the business loses money every month, so the kill rules matter more than the forecast. Change the blue inputs in the Excel "Budget &amp; Forecast" sheet to run pessimistic and optimistic cases.</div>
</div>

<div class="section">
  <div class="kicker">11</div><h2>Biggest challenges &amp; risks</h2>
  ${table(['Risk', 'L × I', 'Mitigation', 'Owner'], [...D.risks].sort((a, b) => b[2] * b[3] - a[2] * a[3]).map(r => [`<b>${esc(r[0])}</b>`, r[2] * r[3], esc(r[4]), r[5]]))}
  <h3>General dropshipping challenges (from the guide)</h3>
  <ul>
    <li><b>No inventory control:</b> suppliers sell out and you oversell. Use stock sync (CJ/AutoDS).</li>
    <li><b>Low margins and a low barrier to entry:</b> competitors copy winners fast. Brand, bundles and content are the moat.</li>
    <li><b>Shipping issues:</b> buy your own products regularly to see what customers experience.</li>
    <li><b>Branding is hard without your own packaging:</b> custom inserts/packaging via CJ once orders are steady.</li>
    <li><b>Scammers in the space:</b> never buy "secret winning product" courses or reply to DMs offering mentorship.</li>
  </ul>
</div>

<div class="section">
  <div class="kicker">12</div><h2>Sources</h2>
  ${table(['Source', 'Used for', 'Link'], D.sources.map(s => [esc(s[0]), esc(s[1]), s[2].startsWith('http') ? `<a href="${s[2]}">${esc(s[2])}</a>` : esc(s[2])]))}
  <p class="small">Prepared December 2026. Product costs and prices are estimates; verify current supplier prices, fees, tax and customs rules before committing money.</p>
</div>
</body></html>`;
fs.writeFileSync(OUT, html);
console.log('wrote', OUT, { capital, peak, profit6, firstPos, beRoas });
