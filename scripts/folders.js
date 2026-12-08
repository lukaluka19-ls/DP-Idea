// Generates products/<nn-slug>/ and suppliers/<slug>/ folders from data.js + folders-content.js.
// Usage: node scripts/folders.js <repo-root>
const fs = require('fs');
const path = require('path');
const D = require('./data');
const C = require('./folders-content');
const ROOT = process.argv[2] || path.join(__dirname, '..');

const UE = { pay: 0.035, fix: 0.35, duty: 3, refund: 0.05, over: 1, keep: 0.3 };
const wScore = (s, w) => { const v = Object.values(w); return s.reduce((a, x, i) => a + x * v[i], 0) / v.reduce((a, b) => a + b, 0); };
const e2 = (n) => '€' + n.toFixed(2);
const q = (s) => encodeURIComponent(s);
const write = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s.trimStart()); };

const ranked = D.products
  .map(p => ({ p, score: wScore(p[6], D.productWeights) }))
  .sort((a, b) => b.score - a.score)
  .filter(x => C.products[x.p[0]]);

const index = [];
ranked.forEach(({ p, score }, i) => {
  const [name, niche, from, cost, ship, price, scores, chall, validate] = p;
  const c = C.products[name];
  const duty = from === 'CN' ? UE.duty : 0;
  const fees = price * UE.pay + UE.fix, refund = price * UE.refund;
  const contrib = price - cost - ship - duty - fees - refund - UE.over;
  const dir = path.join(ROOT, 'products', `${String(i + 1).padStart(2, '0')}-${c.slug}`);
  const crit = Object.keys(D.productWeights);
  index.push(`| ${i + 1} | [${name}](${String(i + 1).padStart(2, '0')}-${c.slug}/) | ${niche} | ${score.toFixed(2)} | €${price} | ${e2(contrib)} | ${c.status} |`);

  write(path.join(dir, 'README.md'), `
# ${name}

**Status:** ${c.status} · **Niche:** ${niche} · **Score:** ${score.toFixed(2)} / 5 · **Ships from (plan):** ${from === 'EU' ? 'EU warehouse' : 'China (try to find EU stock)'}

## Why it has potential
- **Customer:** ${c.audience}
- **Problem it solves:** ${c.problem}
- **Selling angles:** ${c.angles.join(' · ')}

## Numbers (planning estimates, verify with real supplier quotes)
| Item | € |
|---|---|
| Sell price | ${e2(price)} |
| Product cost | ${e2(cost)} |
| Shipping | ${e2(ship)} |
| EU duty (non-EU parcels) | ${e2(duty)} |
| Payment fees (3.5% + €0.35) | ${e2(fees)} |
| Refund reserve (5%) | ${e2(refund)} |
| Apps/overhead | ${e2(UE.over)} |
| **Max CPA (break-even ad cost per order)** | **${e2(contrib)}** |
| Target CPA (keep 30% profit) | ${e2(contrib * (1 - UE.keep))} |
| Break-even ROAS | ${(price / contrib).toFixed(2)}x |

**Bundle to raise AOV:** ${c.bundle}
**Post-purchase upsell:** ${c.upsell}

## Scores
| ${crit.join(' | ')} |
|${crit.map(() => '---').join('|')}|
| ${scores.join(' | ')} |

## Market challenges
${chall}

## Compliance / legal
${c.compliance.map(x => `- ${x}`).join('\n')}

## Validation checklist (do before spending on ads)
- [ ] Google Trends, 5 years, Germany: https://trends.google.com/trends/explore?date=today%205-y&geo=DE&q=${q(c.search)}
- [ ] Meta Ad Library, active ads: https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=ALL&media_type=all&q=${q(c.search)}
      Count advertisers; ads running 30+ days = proven demand; 50+ advertisers = saturated.
- [ ] TikTok Creative Center top ads: https://ads.tiktok.com/business/creativecenter/inspiration/topads/pc/en (search "${c.search}")
- [ ] Amazon.de price anchor: https://www.amazon.de/s?k=${q(c.search)}. Read the 1-3★ reviews for pain points.
- [ ] AliExpress price floor: https://www.aliexpress.com/w/wholesale-${c.search.replace(/ /g, '-')}.html
- [ ] Other sources: ${validate}
- [ ] Supplier quotes: CJ (EU warehouse?) + Spocket/BigBuy. Fill in [sourcing.md](sourcing.md)
- [ ] Samples received and passed QA
- [ ] Re-score in the Excel "Top 10 Products" sheet

## Files
- [creative.md](creative.md): hooks and video scripts (marketing)
- [listing.md](listing.md): product page copy draft
- [sourcing.md](sourcing.md): supplier quotes, samples, QA
`);

  write(path.join(dir, 'creative.md'), `
# ${name}: creative brief (marketing)

**Audience:** ${c.audience}
**Angles:** ${c.angles.map(a => `\n- ${a}`).join('')}

## Hooks (first 2 seconds, test them against each other)
${c.hooks.map((h, k) => `${k + 1}. ${h}`).join('\n')}

## Video scripts (9:16, 15-30 s, captions on)
${c.scripts.map(([t, s], k) => `### ${k + 1}. ${t}\n${s}`).join('\n\n')}

## Rules
- Film with the real sample, in natural light; no stock footage.
- 1 body + 3-5 different hooks = 3-5 ads. Kill hooks with a hook rate < 20% or CTR < 1% after €30.
- No exaggerated or medical claims (see README → Compliance).
- Log every creative in the tracker below.

## Creative tracker
| ID | Hook # | Script | Platform | Spend € | Hook rate | CTR | CPA € | Verdict |
|---|---|---|---|---|---|---|---|---|
| ${c.slug.slice(0, 3).toUpperCase()}-01 | 1 | 1 | Meta | | | | | |
`);

  write(path.join(dir, 'listing.md'), `
# ${name}: product page draft

**Title:** ${c.title}

**Price:** €${price} · **Bundle:** ${c.bundle}

## Bullets
${c.bullets.map(b => `- ${b}`).join('\n')}

## Description (short)
${c.problem} ${c.angles[0]}. Ships from our EU partner warehouse with tracking. 14-day right of withdrawal + 30-day returns.

## FAQ
${c.faq.map(([a, b]) => `**${a}**\n${b}`).join('\n\n') || '_To be written after the compliance review._'}
**How long is delivery?**
Fill in from real sample delivery times (target 3-7 business days in the EU).

## Pricing rules (EU/UK law)
- A "was" price must be the **lowest price of the last 30 days** (EU Omnibus directive). No fake "compare at" prices.
- No fake countdown timers or fake stock counters.
- Prices shown VAT-inclusive for EU consumers.
`);

  write(path.join(dir, 'sourcing.md'), `
# ${name}: sourcing

Search term: **"${c.search}"**

## Supplier quotes
| Supplier | SKU / link | Ships from | Cost € | Shipping € to DE | Days to DE | Days to RS (sample) | MOQ | Notes |
|---|---|---|---|---|---|---|---|---|
| CJdropshipping | | | | | | | | |
| Spocket | | | | | | | | |
| BigBuy | | | | | | | | |
| AliExpress (benchmark only) | | | | | | | | |

## Sample QA checklist
${c.qa.map(x => `- [ ] ${x}`).join('\n')}
- [ ] Matches supplier photos
- [ ] Packaging survives shipping
- [ ] Photographed and filmed for creatives

## Documents to request
${c.compliance.filter(x => /CE|RoHS|REACH|UN38|IEC|Food|declaration/i.test(x)).map(x => `- [ ] ${x}`).join('\n') || '- [ ] Basic product spec sheet and material info'}
`);
});

write(path.join(ROOT, 'products', 'README.md'), `
# Products with potential

Ranked by weighted score (see the Excel "Top 10 Products" sheet). Not included: mini massage gun, cordless car vacuum and portable blender (score < 3.4, saturated, battery-shipping issues).

| # | Product | Niche | Score | Price | Max CPA | Status |
|---|---|---|---|---|---|---|
${index.join('\n')}

**Test batch 1:** monitor light bar, heatless curling set, pet hair remover (3 niches, 1 test each).
Each folder: \`README.md\` (numbers, validation), \`creative.md\` (marketing), \`listing.md\` (page copy), \`sourcing.md\` (supplier quotes and QA).

Regenerate with \`node scripts/folders.js .\` after changing \`scripts/data.js\` or \`scripts/folders-content.js\`. Generating **overwrites** these files, so record quotes and test results in the Excel file, or stop regenerating once you start filling them in.
`);

// suppliers
const sIndex = [];
Object.entries(C.suppliers).forEach(([name, s]) => {
  const row = D.suppliers.find(x => x[0] === name);
  const score = wScore(row[5], D.supplierCriteria);
  const crit = Object.keys(D.supplierCriteria);
  sIndex.push(`| [${name}](${s.slug}/) | ${s.role} | ${score.toFixed(2)} | ${row[3]} | ${row[4]} |`);
  write(path.join(ROOT, 'suppliers', s.slug, 'README.md'), `
# ${name}: ${s.role}

**Website:** ${s.url} · **Type:** ${row[1]} · **Warehouses:** ${row[2]} · **EU delivery:** ${row[3]} · **Fee:** ${row[4]} (verify on the site)

## Why we use it
${s.why}

## Setup steps
${s.setup.map((x, i) => `${i + 1}. [ ] ${x}`).join('\n')}

## Red flags
${[...s.redFlags, row[7]].map(x => `- ${x}`).join('\n')}

## Scores (planning estimate)
| ${crit.join(' | ')} | Weighted |
|${crit.map(() => '---').join('|')}|---|
| ${row[5].join(' | ')} | ${score.toFixed(2)} |

## Scorecard (fill in after samples)
| Product | Quote € | Ships from | Days to DE | Days to RS | Sample quality 1-5 | Support reply time | Verdict |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

## Account log
| Date | What | Notes |
|---|---|---|
| | Account created | |
`);
});
write(path.join(ROOT, 'suppliers', 'README.md'), `
# Suppliers with potential

| Supplier | Role | Score | EU delivery | Fee |
|---|---|---|---|---|
${sIndex.join('\n')}

Not used: Zendrop (US-focused), DSers/AliExpress (research benchmark only: slow, €3 EU duty), Printful (Printify is cheaper for a phase-2 test), Syncee and vidaXL (revisit for home/furniture).
`);
console.log('products:', ranked.length, 'suppliers:', Object.keys(C.suppliers).length);
