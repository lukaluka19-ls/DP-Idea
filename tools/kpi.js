#!/usr/bin/env node
// Daily KPI report: Shopify orders + ad spend → revenue, orders, AOV, CPA, ROAS vs break-even.
//
// Usage:
//   node tools/kpi.js --demo                       # sample data, no store needed
//   SHOPIFY_STORE=yourstore.myshopify.com SHOPIFY_ADMIN_TOKEN=shpat_xxx node tools/kpi.js --days 7
// Options: --days N (default 7) · --spend tools/ad-spend.csv · --out tools/kpi-report.csv · --be 1.68 (break-even ROAS)
//
// The token needs the read_orders scope (an app with Admin API access).
// Ad spend is not pulled from Meta/TikTok yet: export daily spend into tools/ad-spend.csv (date,platform,spend).
const fs = require('fs');
const path = require('path');

const API_VERSION = '2026-10';
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i === -1 ? def : args[i + 1]; };
const has = (name) => args.includes('--' + name);

const days = parseInt(opt('days', '7'), 10);
const spendFile = opt('spend', path.join(__dirname, 'ad-spend.csv'));
const outFile = opt('out', path.join(__dirname, 'kpi-report.csv'));
const breakEven = parseFloat(opt('be', '1.68'));

const isoDay = (d) => d.toISOString().slice(0, 10);
const since = new Date(Date.now() - (days - 1) * 86400000);
since.setUTCHours(0, 0, 0, 0);

async function fetchOrders() {
  const store = process.env.SHOPIFY_STORE, token = process.env.SHOPIFY_ADMIN_TOKEN;
  if (!store || !token) throw new Error('Set SHOPIFY_STORE and SHOPIFY_ADMIN_TOKEN, or run with --demo');
  const query = `query($cursor: String, $q: String) {
    orders(first: 250, after: $cursor, query: $q, sortKey: CREATED_AT) {
      pageInfo { hasNextPage endCursor }
      nodes {
        createdAt
        test
        cancelledAt
        currentTotalPriceSet { shopMoney { amount } }
        totalRefundedSet { shopMoney { amount } }
      }
    }
  }`;
  const orders = [];
  let cursor = null;
  do {
    const res = await fetch(`https://${store}/admin/api/${API_VERSION}/graphql.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
      body: JSON.stringify({ query, variables: { cursor, q: `created_at:>=${isoDay(since)}` } }),
    });
    if (!res.ok) throw new Error(`Shopify API ${res.status}: ${await res.text()}`);
    const json = await res.json();
    if (json.errors) throw new Error(JSON.stringify(json.errors));
    const page = json.data.orders;
    for (const o of page.nodes) {
      if (o.test || o.cancelledAt) continue;
      orders.push({
        day: o.createdAt.slice(0, 10),
        total: parseFloat(o.currentTotalPriceSet.shopMoney.amount),
        refunded: parseFloat(o.totalRefundedSet.shopMoney.amount),
      });
    }
    cursor = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (cursor);
  return orders;
}

function demoData() {
  const orders = [], spend = [];
  let seed = 42;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < days; i++) {
    const day = isoDay(new Date(since.getTime() + i * 86400000));
    const n = Math.floor(rnd() * 6) + 1;
    for (let k = 0; k < n; k++) orders.push({ day, total: 34 + Math.round(rnd() * 45), refunded: rnd() < 0.05 ? 39 : 0 });
    spend.push({ day, platform: 'meta', spend: 60 + Math.round(rnd() * 30) }, { day, platform: 'tiktok', spend: 30 + Math.round(rnd() * 20) });
  }
  return { orders, spend };
}

function readSpend(file) {
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').trim().split(/\r?\n/).slice(1).filter(Boolean).map(l => {
    const [day, platform, spend] = l.split(',');
    return { day: day.trim(), platform: (platform || '').trim(), spend: parseFloat(spend) || 0 };
  });
}

function report(orders, spend) {
  const rows = [];
  for (let i = 0; i < days; i++) {
    const day = isoDay(new Date(since.getTime() + i * 86400000));
    const os = orders.filter(o => o.day === day);
    const revenue = os.reduce((a, o) => a + o.total - o.refunded, 0);
    const ad = spend.filter(s => s.day === day).reduce((a, s) => a + s.spend, 0);
    rows.push({ day, orders: os.length, revenue, ad, aov: os.length ? revenue / os.length : 0, cpa: os.length ? ad / os.length : 0, roas: ad ? revenue / ad : 0 });
  }
  const tot = rows.reduce((a, r) => ({ orders: a.orders + r.orders, revenue: a.revenue + r.revenue, ad: a.ad + r.ad }), { orders: 0, revenue: 0, ad: 0 });
  tot.aov = tot.orders ? tot.revenue / tot.orders : 0;
  tot.cpa = tot.orders ? tot.ad / tot.orders : 0;
  tot.roas = tot.ad ? tot.revenue / tot.ad : 0;
  return { rows, tot };
}

(async () => {
  let orders, spend;
  if (has('demo')) ({ orders, spend } = demoData());
  else { orders = await fetchOrders(); spend = readSpend(spendFile); }
  const { rows, tot } = report(orders, spend);
  const f = (n) => n.toFixed(2);
  const flag = (r) => (!r.ad ? '' : r.roas >= breakEven * 1.3 ? 'SCALE' : r.roas >= breakEven ? 'OK' : 'LOSS');
  console.table(rows.map(r => ({ day: r.day, orders: r.orders, revenue: f(r.revenue), adSpend: f(r.ad), AOV: f(r.aov), CPA: f(r.cpa), ROAS: f(r.roas), status: flag(r) })));
  console.log(`TOTAL ${days}d: orders ${tot.orders} · revenue €${f(tot.revenue)} · ad spend €${f(tot.ad)} · AOV €${f(tot.aov)} · CPA €${f(tot.cpa)} · ROAS ${f(tot.roas)}x (break-even ${breakEven}x) → ${flag(tot) || 'no spend'}`);
  const csv = ['day,orders,revenue,ad_spend,aov,cpa,roas,status', ...rows.map(r => [r.day, r.orders, f(r.revenue), f(r.ad), f(r.aov), f(r.cpa), f(r.roas), flag(r)].join(','))].join('\n');
  fs.writeFileSync(outFile, csv + '\n');
  console.log('wrote', outFile);
})().catch(e => { console.error('Error:', e.message); process.exit(1); });
