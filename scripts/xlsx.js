const ExcelJS = require('exceljs');
const D = require('./data');
const OUT = process.argv[2];

const wb = new ExcelJS.Workbook();
wb.creator = 'DropS plan';
wb.calcProperties.fullCalcOnLoad = true;

const FONT = 'Arial';
const BLUE = { argb: 'FF0000FF' }, GREEN = { argb: 'FF008000' };
const HEAD_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F3A5F' } };
const YELLOW = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFF00' } };
const SOFT = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFF4FA' } };
const thin = { style: 'thin', color: { argb: 'FFD0D7E2' } };
const BORDER = { top: thin, bottom: thin, left: thin, right: thin };
const EUR = '€#,##0;(€#,##0);-';
const EUR2 = '€#,##0.00;(€#,##0.00);-';
const PCT = '0.0%;(0.0%);-';

function sheet(name, title, note, widths) {
  const ws = wb.addWorksheet(name, { views: [{ state: 'frozen', ySplit: 0, showGridLines: false }] });
  ws.getCell('A1').value = title;
  ws.getCell('A1').font = { name: FONT, size: 15, bold: true, color: { argb: 'FF1F3A5F' } };
  if (note) { ws.getCell('A2').value = note; ws.getCell('A2').font = { name: FONT, size: 9, italic: true, color: { argb: 'FF666666' } }; }
  widths.forEach((w, i) => (ws.getColumn(i + 1).width = w));
  return ws;
}
function header(ws, row, labels) {
  labels.forEach((l, i) => {
    const c = ws.getCell(row, i + 1);
    c.value = l; c.font = { name: FONT, bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
    c.fill = HEAD_FILL; c.alignment = { wrapText: true, vertical: 'middle', horizontal: 'center' }; c.border = BORDER;
  });
  ws.getRow(row).height = 32;
}
function cell(ws, r, c, v, o = {}) {
  const x = ws.getCell(r, c);
  x.value = v;
  x.font = { name: FONT, size: 10, color: o.input ? BLUE : o.link ? GREEN : undefined, bold: !!o.bold };
  x.alignment = { wrapText: true, vertical: 'top', horizontal: o.align };
  x.border = BORDER;
  if (o.fmt) x.numFmt = o.fmt;
  if (o.fill) x.fill = o.fill;
  if (o.note) x.note = o.note;
  return x;
}
const f = (formula) => ({ formula });
const col = (n) => { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };

// ---------- Read Me ----------
{
  const ws = sheet('Read Me', 'DropS: Dropshipping Launch Plan (Serbia → EU)', 'Built Dec 2026 from your text.txt (r/Dropshipping guide) + 2026 web research. All money in EUR.', [30, 100]);
  const rows = [
    ['How to use', 'Blue text = inputs you can change. Black = formulas. Green = links to other sheets. Yellow fill = key assumptions to check first.'],
    ['Recommendation', 'Niche brand store on Shopify, selling to the EU, with EU-warehouse suppliers (CJ EU stock, Spocket, BigBuy). Start niche: "Desk setup / WFH" (developer advantage) + one pet product as a second test.'],
    ['Biggest blocker', 'Payments + tax structure: Shopify Payments and Stripe are not available to Serbian entities, and flat-rate (paušal) tax excludes retail trade. Sort this out with an accountant in week 1.'],
    ['Sheets', 'Suppliers · Business Models · Top 10 Products · Unit Economics · Marketing Channels · Marketing Approaches · 90-Day Plan · Content Calendar · Budget & Forecast · Challenges & Risks · Sources'],
    ['Scores', 'Product, supplier and model scores (1-5) are planning estimates from 2026 trend sources and the guide\'s criteria. Re-score after checking Google Trends, Meta Ad Library and samples.'],
    ['Example row', 'Each scoring sheet has filled rows as examples; overwrite the blue cells with your own findings.'],
  ];
  rows.forEach((r, i) => { cell(ws, 4 + i, 1, r[0], { bold: true, fill: SOFT }); cell(ws, 4 + i, 2, r[1]); ws.getRow(4 + i).height = 34; });
}

// ---------- weighted scoring helper ----------
function scoringTable(ws, startRow, fixedCols, criteria, rows, extraCols) {
  const names = Object.keys(criteria);
  const sc1 = fixedCols.length + 1, scN = sc1 + names.length - 1;
  const scoreCol = scN + 1, rankCol = scN + 2;
  header(ws, startRow, [...fixedCols, ...names, 'Weighted score (of 5)', 'Rank', ...extraCols.map(e => e.label)]);
  const wr = startRow + 1;
  cell(ws, wr, sc1 - 1, 'Weights (%) →', { bold: true, align: 'right' });
  names.forEach((n, i) => cell(ws, wr, sc1 + i, criteria[n], { input: true, fill: YELLOW, align: 'center' }));
  cell(ws, wr, scoreCol, f(`SUM(${col(sc1)}${wr}:${col(scN)}${wr})`), { align: 'center', note: 'Should total 100' });
  const first = wr + 1, last = wr + rows.length;
  rows.forEach((r, k) => {
    const rr = first + k;
    r.fixed.forEach((v, i) => cell(ws, rr, i + 1, v.v, v.o || {}));
    r.scores.forEach((s, i) => cell(ws, rr, sc1 + i, s, { input: true, align: 'center' }));
    cell(ws, rr, scoreCol, f(`SUMPRODUCT(${col(sc1)}${rr}:${col(scN)}${rr},$${col(sc1)}$${wr}:$${col(scN)}$${wr})/SUM($${col(sc1)}$${wr}:$${col(scN)}$${wr})`), { fmt: '0.00', bold: true, align: 'center' });
    cell(ws, rr, rankCol, f(`COUNTIF($${col(scoreCol)}$${first}:$${col(scoreCol)}$${last},">"&${col(scoreCol)}${rr})+1`), { align: 'center' });
    extraCols.forEach((e, i) => cell(ws, rr, rankCol + 1 + i, r.extra[i]));
    ws.getRow(rr).height = 42;
  });
  ws.addConditionalFormatting({ ref: `${col(scoreCol)}${first}:${col(scoreCol)}${last}`, rules: [{ type: 'colorScale', priority: 1, cfvo: [{ type: 'min' }, { type: 'max' }], color: [{ argb: 'FFFFFFFF' }, { argb: 'FF8FC1F0' }] }] });
  ws.views = [{ state: 'frozen', ySplit: startRow, xSplit: 2, showGridLines: false }];
  return { first, last };
}

// ---------- Suppliers ----------
{
  const ws = sheet('Suppliers', 'Top 10 suppliers & tools for a Serbia-based seller targeting the EU', 'Scores 1-5 (5 = best). Fees/delivery times from 2026 supplier reviews; verify on each site. EU-stock suppliers avoid the €3/item EU duty that applies to non-EU parcels since 1 Jul 2026.', [5, 20, 20, 26, 18, 16, 11, 11, 11, 11, 11, 11, 11, 7, 36, 36]);
  scoringTable(ws, 4, ['#', 'Supplier', 'Type', 'Warehouses', 'EU delivery', 'Monthly fee'], D.supplierCriteria,
    D.suppliers.map((s, i) => ({ fixed: [{ v: i + 1 }, { v: s[0], o: { bold: true } }, { v: s[1] }, { v: s[2] }, { v: s[3] }, { v: s[4] }], scores: s[5], extra: [s[6], s[7]] })),
    [{ label: 'Best use for you' }, { label: 'Watch-outs' }]);
}

// ---------- Business Models ----------
{
  const ws = sheet('Business Models', 'Which dropshipping model has the best ROI from Serbia?', 'Scores 1-5. "Feasible from Serbia" covers payments, company setup and platform access. Weight it heavily: a model you can\'t get paid for has no ROI.', [5, 44, 11, 11, 11, 11, 11, 11, 11, 11, 7, 24, 60]);
  scoringTable(ws, 4, ['#', 'Model'], D.modelCriteria,
    D.models.map((m, i) => ({ fixed: [{ v: i + 1 }, { v: m[0], o: { bold: true } }], scores: m[1], extra: [m[2], m[3]] })),
    [{ label: 'Typical margin' }, { label: 'Why' }]);
}

// ---------- Top 10 Products ----------
let P = {};
{
  const ws = sheet('Top 10 Products', 'Top 10 candidate products, scored on every aspect', 'Costs/prices are estimates (EUR) to verify in CJ/Spocket. Scores 1-5: higher = better (for competition/returns/regulation, 5 = LOW risk). Ships from: EU = EU warehouse, CN = China (adds the €3 EU duty).', [4, 28, 16, 8, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 7, 48, 40]);
  const fixed = ['#', 'Product', 'Niche', 'Ships from', 'Supplier cost €', 'Shipping €', 'Sell price €', 'Gross margin %'];
  const { first, last } = scoringTable(ws, 4, fixed, D.productWeights,
    D.products.map((p, i) => ({ fixed: [{ v: i + 1 }, { v: p[0], o: { bold: true } }, { v: p[1] }, { v: p[2], o: { input: true, align: 'center' } }, { v: p[3], o: { input: true, fmt: EUR2 } }, { v: p[4], o: { input: true, fmt: EUR2 } }, { v: p[5], o: { input: true, fmt: EUR2 } }, { v: null }], scores: p[6], extra: [p[7], p[8]] })),
    [{ label: 'Market challenges' }, { label: 'How to validate' }]);
  for (let r = first; r <= last; r++) cell(ws, r, 8, f(`IFERROR((G${r}-E${r}-F${r})/G${r},0)`), { fmt: PCT, align: 'center' });
  ws.getCell(5, 7).value = null; ws.getCell(5, 8).value = 'Weights (%) →'; ws.getCell(5, 8).font = { name: FONT, bold: true, size: 10 };
  P = { first, last };
}

// ---------- Unit Economics ----------
{
  const ws = sheet('Unit Economics', 'Unit economics per product: break-even ROAS and max CPA', 'Inputs on the left feed every row. If an ad set\'s ROAS is below "Break-even ROAS", that product loses money on every sale.', [34, 12, 12, 12, 12, 12, 12, 12, 12, 14, 12, 13, 13, 13]);
  const inputs = [['Payment fee %', 0.035, PCT, 'PayPal/Stripe EU cards approx. 2.9-3.5% + fixed fee'], ['Payment fixed fee €', 0.35, EUR2, 'Per order'], ['EU duty per item line € (non-EU parcels)', 3, EUR2, 'EU temporary flat duty, 1 Jul 2026 – 1 Jul 2028'], ['Refund / return reserve %', 0.05, PCT, 'EU 14-day withdrawal right; assume 5%'], ['Apps & overhead per order €', 1, EUR2, 'Shopify apps, email, packaging inserts'], ['Target profit share of contribution', 0.3, PCT, 'Profit you want to keep after ads']];
  inputs.forEach((x, i) => { cell(ws, 4 + i, 1, x[0], { bold: true }); cell(ws, 4 + i, 2, x[1], { input: true, fmt: x[2], fill: YELLOW, note: x[3] }); });
  const h = 11;
  header(ws, h, ['Product', 'Ships from', 'Price €', 'Product cost €', 'Shipping €', 'EU duty €', 'Payment fees €', 'Refund reserve €', 'Overhead €', 'Contribution before ads €', 'Contribution %', 'Break-even ROAS', 'Max CPA € (break-even)', 'Target CPA €']);
  D.products.forEach((p, i) => {
    const r = h + 1 + i, src = P.first + i, S = "'Top 10 Products'!";
    cell(ws, r, 1, f(`${S}B${src}`), { link: true });
    cell(ws, r, 2, f(`${S}D${src}`), { link: true, align: 'center' });
    cell(ws, r, 3, f(`${S}G${src}`), { link: true, fmt: EUR2 });
    cell(ws, r, 4, f(`${S}E${src}`), { link: true, fmt: EUR2 });
    cell(ws, r, 5, f(`${S}F${src}`), { link: true, fmt: EUR2 });
    cell(ws, r, 6, f(`IF(B${r}="CN",$B$6,0)`), { fmt: EUR2 });
    cell(ws, r, 7, f(`C${r}*$B$4+$B$5`), { fmt: EUR2 });
    cell(ws, r, 8, f(`C${r}*$B$7`), { fmt: EUR2 });
    cell(ws, r, 9, f(`$B$8`), { fmt: EUR2 });
    cell(ws, r, 10, f(`C${r}-SUM(D${r}:I${r})`), { fmt: EUR2, bold: true });
    cell(ws, r, 11, f(`IFERROR(J${r}/C${r},0)`), { fmt: PCT });
    cell(ws, r, 12, f(`IF(J${r}>0,C${r}/J${r},"n/a")`), { fmt: '0.00"x"', bold: true });
    cell(ws, r, 13, f(`MAX(J${r},0)`), { fmt: EUR2 });
    cell(ws, r, 14, f(`MAX(J${r}*(1-$B$9),0)`), { fmt: EUR2 });
  });
  const kr = h + D.products.length + 3;
  cell(ws, kr, 1, 'Kill / scale rules', { bold: true, fill: SOFT });
  ['Kill a creative: CTR < 1% after €30 spend, or hook rate < 20%.', 'Kill a product: CPA above "Max CPA" after €100-150 spend and 3+ creatives tested.', 'Scale: ROAS ≥ break-even × 1.3 for 3 days → +20% budget every 48-72 h.', 'Low-AOV items (< €25) only work with bundles/upsells: compare Max CPA to real CPA from the Budget sheet.']
    .forEach((t, i) => { ws.mergeCells(kr + 1 + i, 1, kr + 1 + i, 8); cell(ws, kr + 1 + i, 1, t); });
}

// ---------- Marketing Channels ----------
{
  const ws = sheet('Marketing Channels', 'What marketing channels other dropshippers find successful', 'Table 1: r/Dropshipping poll "What channel drives the most sales for your operation?" (from your text.txt). Table 2: recommended split of YOUR monthly budget by phase.', [52, 14, 14, 14, 14, 14, 14, 36]);
  header(ws, 4, ['Channel (poll)', 'Share of respondents']);
  D.pollChannels.forEach((c, i) => { cell(ws, 5 + i, 1, c[0]); cell(ws, 5 + i, 2, c[1] / 100, { input: true, fmt: PCT }); });
  cell(ws, 10, 1, 'Total', { bold: true }); cell(ws, 10, 2, f('SUM(B5:B9)'), { fmt: PCT, bold: true });
  cell(ws, 12, 1, '2026 benchmarks', { bold: true, fill: SOFT });
  [['TikTok ads CPM (Triple Whale, Aug 2025-Jul 2026)', 4.08, '$#,##0.00'], ['TikTok ads conversion rate', 0.0156, PCT], ['TikTok ads median ROAS', 1.51, '0.00"x"'], ['Meta CPM 2025 (Trendtrack)', 14.19, '$#,##0.00'], ['Typical e-commerce site conversion rate', 0.025, PCT]]
    .forEach((b, i) => { cell(ws, 13 + i, 1, b[0]); cell(ws, 13 + i, 2, b[1], { input: true, fmt: b[2] }); });

  const h = 20;
  cell(ws, h - 1, 1, 'Monthly budget per phase → (linked from Budget & Forecast: M1, M3, M5)', { bold: true });
  cell(ws, h - 1, 2, f("'Budget & Forecast'!C17"), { link: true, fmt: EUR });
  cell(ws, h - 1, 3, f("'Budget & Forecast'!E17"), { link: true, fmt: EUR });
  cell(ws, h - 1, 4, f("'Budget & Forecast'!G17"), { link: true, fmt: EUR });
  header(ws, h, ['Channel', 'Launch % (M1-2)', 'Growth % (M3-4)', 'Scale % (M5-6)', 'Launch €/mo', 'Growth €/mo', 'Scale €/mo', 'Owner']);
  D.allocation.forEach((a, i) => {
    const r = h + 1 + i;
    cell(ws, r, 1, a[0]);
    [1, 2, 3].forEach(k => cell(ws, r, 1 + k, a[k], { input: true, fmt: PCT }));
    cell(ws, r, 5, f(`B${r}*$B$${h - 1}`), { fmt: EUR }); cell(ws, r, 6, f(`C${r}*$C$${h - 1}`), { fmt: EUR }); cell(ws, r, 7, f(`D${r}*$D$${h - 1}`), { fmt: EUR });
    cell(ws, r, 8, a[4]);
  });
  const tr = h + 1 + D.allocation.length;
  cell(ws, tr, 1, 'Total (must be 100%)', { bold: true });
  ['B', 'C', 'D', 'E', 'F', 'G'].forEach((c, i) => cell(ws, tr, 2 + i, f(`SUM(${c}${h + 1}:${c}${tr - 1})`), { fmt: i < 3 ? PCT : EUR, bold: true }));
}

// ---------- Marketing Approaches ----------
{
  const ws = sheet('Marketing Approaches', 'Marketing approaches that work (playbook)', 'The first 7 come from the guide\'s "Known Successful Marketing Approaches"; the last 2 are added industry practice.', [30, 70, 14, 40, 24]);
  header(ws, 4, ['Approach', 'How to do it', 'Owner', 'KPI / target', 'Source']);
  D.approaches.forEach((a, i) => { a.forEach((v, k) => cell(ws, 5 + i, k + 1, v, { bold: k === 0 })); ws.getRow(5 + i).height = 36; });
}

// ---------- 90-Day Plan ----------
{
  const ws = sheet('90-Day Plan', '90-day launch plan: Developer/Investor + Marketing', 'Status column has a dropdown. Filter by Owner to get each person\'s to-do list.', [7, 12, 70, 12, 28, 26, 14]);
  header(ws, 4, ['Week', 'Phase', 'Task', 'Owner', 'Deliverable', 'KPI / done when', 'Status']);
  D.plan.forEach((p, i) => {
    const r = 5 + i;
    p.forEach((v, k) => cell(ws, r, k + 1, v, { align: k === 0 ? 'center' : undefined, fill: p[3] === 'Marketing' && k === 3 ? { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFDE7D9' } } : p[3] === 'Developer' && k === 3 ? SOFT : undefined }));
    const s = cell(ws, r, 7, 'Not started', { input: true });
    s.dataValidation = { type: 'list', allowBlank: true, formulae: ['"Not started,In progress,Done,Blocked"'] };
    ws.getRow(r).height = 32;
  });
  ws.autoFilter = { from: 'A4', to: `G${4 + D.plan.length}` };
  const r = 6 + D.plan.length;
  cell(ws, r, 3, 'Progress (tasks marked Done)', { bold: true });
  cell(ws, r, 4, f(`COUNTIF(G5:G${4 + D.plan.length},"Done")/COUNTA(G5:G${4 + D.plan.length})`), { fmt: PCT, bold: true });
  ws.views = [{ state: 'frozen', ySplit: 4, showGridLines: false }];
}

// ---------- Content Calendar ----------
{
  const ws = sheet('Content Calendar', 'Weekly content rhythm (Marketing)', 'Repeat weekly; swap hooks every week. Best-performing organic posts become Spark Ads / Meta ads.', [8, 22, 24, 54, 16, 16]);
  header(ws, 4, ['Day', 'Platform', 'Format', 'Hook / idea', 'Views (fill in)', 'Clicks (fill in)']);
  D.calendar.forEach((c, i) => { c.forEach((v, k) => cell(ws, 5 + i, k + 1, v, { bold: k === 0 })); cell(ws, 5 + i, 5, null, { input: true }); cell(ws, 5 + i, 6, null, { input: true }); });
  cell(ws, 12, 4, 'Weekly total', { bold: true, align: 'right' });
  cell(ws, 12, 5, f('SUM(E5:E11)'), { fmt: '#,##0', bold: true }); cell(ws, 12, 6, f('SUM(F5:F11)'), { fmt: '#,##0', bold: true });
  cell(ws, 13, 4, 'Click-through rate', { bold: true, align: 'right' }); cell(ws, 13, 6, f('IFERROR(F12/E12,0)'), { fmt: PCT, bold: true });
}

// ---------- Budget & Forecast ----------
{
  const F = D.forecast;
  const ws = sheet('Budget & Forecast', 'Startup budget & 6-month forecast (investor view)', 'Blue = assumptions. Realistic case: CPA falls as creatives and pixel data improve. Change inputs to run your own scenarios.', [40, 14, 13, 13, 13, 13, 13, 13, 14]);
  cell(ws, 4, 1, 'Startup costs', { bold: true, fill: SOFT }); cell(ws, 4, 2, '€', { bold: true, fill: SOFT });
  F.startup.forEach((s, i) => { cell(ws, 5 + i, 1, s[0]); cell(ws, 5 + i, 2, s[1], { input: true, fmt: EUR }); });
  const sEnd = 4 + F.startup.length;
  cell(ws, sEnd + 1, 1, 'Total startup', { bold: true }); cell(ws, sEnd + 1, 2, f(`SUM(B5:B${sEnd})`), { fmt: EUR, bold: true });
  // global assumptions
  cell(ws, 4, 4, 'COGS + shipping % of revenue', { bold: true }); cell(ws, 4, 7, F.cogsPct, { input: true, fmt: PCT, fill: YELLOW });
  cell(ws, 5, 4, 'Payment fees + refunds % of revenue', { bold: true }); cell(ws, 5, 7, F.feesPct, { input: true, fmt: PCT, fill: YELLOW });
  ws.mergeCells('D4:F4'); ws.mergeCells('D5:F5');
  cell(ws, 7, 4, 'Fixed monthly costs', { bold: true, fill: SOFT }); ws.mergeCells('D7:F7');
  F.fixed.forEach((x, i) => { ws.mergeCells(8 + i, 4, 8 + i, 6); cell(ws, 8 + i, 4, x[0]); cell(ws, 8 + i, 7, x[1], { input: true, fmt: EUR }); });
  const fxEnd = 7 + F.fixed.length;
  cell(ws, fxEnd + 1, 4, 'Total fixed / month', { bold: true }); ws.mergeCells(fxEnd + 1, 4, fxEnd + 1, 6);
  cell(ws, fxEnd + 1, 7, f(`SUM(G8:G${fxEnd})`), { fmt: EUR, bold: true });
  const FIX = `$G$${fxEnd + 1}`;

  const h = 16; // header row; ad spend on 17
  header(ws, h, ['Monthly forecast', '', ...F.months, 'Total']);
  const rows = [
    ['Ad spend €', 'adSpend', EUR],
    ['Blended CPA € (cost per order)', 'cpa', EUR2],
    ['Orders', null, '#,##0'],
    ['Average order value €', 'aov', EUR2],
    ['Revenue €', null, EUR],
    ['COGS + shipping €', null, EUR],
    ['Payment fees + refunds €', null, EUR],
    ['Fixed costs €', null, EUR],
    ['Net profit €', null, EUR],
    ['Cumulative profit €', null, EUR],
    ['ROAS (revenue / ad spend)', null, '0.00"x"'],
    ['Break-even ROAS', null, '0.00"x"'],
  ];
  rows.forEach((rw, i) => {
    const r = h + 1 + i;
    cell(ws, r, 1, rw[0], { bold: ['Revenue €', 'Net profit €'].includes(rw[0]) });
    ws.mergeCells(r, 1, r, 2);
    F.months.forEach((m, k) => {
      const c = 3 + k, L = col(c), prev = col(c - 1);
      let v;
      if (rw[1]) v = F[rw[1]][k];
      else v = f({
        'Orders': `IFERROR(${L}17/${L}18,0)`,
        'Revenue €': `${L}19*${L}20`,
        'COGS + shipping €': `${L}21*$G$4`,
        'Payment fees + refunds €': `${L}21*$G$5`,
        'Fixed costs €': FIX,
        'Net profit €': `${L}21-${L}22-${L}23-${L}24-${L}17`,
        'Cumulative profit €': k === 0 ? `${L}25` : `${prev}26+${L}25`,
        'ROAS (revenue / ad spend)': `IFERROR(${L}21/${L}17,0)`,
        'Break-even ROAS': `IFERROR(1/(1-$G$4-$G$5),0)`,
      }[rw[0]]);
      cell(ws, r, c, v, { input: !!rw[1], fmt: rw[2], bold: rw[0] === 'Net profit €' });
    });
    const tot = { 'Ad spend €': 'SUM(C17:H17)', 'Orders': 'SUM(C19:H19)', 'Revenue €': 'SUM(C21:H21)', 'COGS + shipping €': 'SUM(C22:H22)', 'Payment fees + refunds €': 'SUM(C23:H23)', 'Fixed costs €': 'SUM(C24:H24)', 'Net profit €': 'SUM(C25:H25)', 'ROAS (revenue / ad spend)': 'IFERROR(I21/I17,0)' }[rw[0]];
    cell(ws, r, 9, tot ? f(tot) : null, { fmt: rw[2], bold: true });
  });
  ws.addConditionalFormatting({ ref: 'C25:H26', rules: [{ type: 'cellIs', operator: 'lessThan', formulae: ['0'], priority: 1, style: { font: { color: { argb: 'FFC00000' } } } }] });
  const k = h + rows.length + 2;
  cell(ws, k, 1, 'Investor summary', { bold: true, fill: SOFT }); ws.mergeCells(k, 1, k, 2);
  const summ = [
    ['Lowest cumulative cash position (ops)', `MIN(0,MIN(C26:H26))`, EUR],
    ['Peak cash needed = startup + worst cumulative loss', `B${sEnd + 1}-B${k + 1}`, EUR],
    ['Recommended capital (peak + 30% safety)', `B${k + 2}*1.3`, EUR],
    ['6-month net profit', `I25`, EUR],
    ['6-month ROI on recommended capital', `IFERROR(B${k + 4}/B${k + 3},0)`, PCT],
    ['First month with positive net profit', `IF(C25>0,C16,IF(D25>0,D16,IF(E25>0,E16,IF(F25>0,F16,IF(G25>0,G16,IF(H25>0,H16,"not within 6 months"))))))`, '@'],
  ];
  summ.forEach((s, i) => { cell(ws, k + 1 + i, 1, s[0]); cell(ws, k + 1 + i, 2, f(s[1]), { fmt: s[2], bold: true }); });
}

// ---------- Challenges & Risks ----------
{
  const ws = sheet('Challenges & Risks', 'Biggest challenges & risk register', 'Likelihood and impact 1-5. Score = L × I; 15+ = act now.', [56, 14, 11, 11, 10, 60, 13]);
  header(ws, 4, ['Challenge / risk', 'Category', 'Likelihood', 'Impact', 'Score', 'Mitigation', 'Owner']);
  D.risks.forEach((x, i) => {
    const r = 5 + i;
    cell(ws, r, 1, x[0], { bold: true }); cell(ws, r, 2, x[1]);
    cell(ws, r, 3, x[2], { input: true, align: 'center' }); cell(ws, r, 4, x[3], { input: true, align: 'center' });
    cell(ws, r, 5, f(`C${r}*D${r}`), { align: 'center', bold: true });
    cell(ws, r, 6, x[4]); cell(ws, r, 7, x[5]);
    ws.getRow(r).height = 32;
  });
  const end = 4 + D.risks.length;
  ws.addConditionalFormatting({ ref: `E5:E${end}`, rules: [
    { type: 'cellIs', operator: 'greaterThanOrEqual', formulae: ['15'], priority: 1, style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFF8C9C9' } } } },
    { type: 'cellIs', operator: 'between', formulae: ['9', '14'], priority: 2, style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFFCE8B2' } } } },
  ] });
}

// ---------- Sources ----------
{
  const ws = sheet('Sources', 'Sources', 'Many 2026 dropshipping statistics come from vendors (suppliers, SaaS tools) with a commercial interest. Treat them as directional.', [48, 60, 90]);
  header(ws, 4, ['Source', 'Used for', 'URL']);
  D.sources.forEach((s, i) => { cell(ws, 5 + i, 1, s[0]); cell(ws, 5 + i, 2, s[1]); const c = cell(ws, 5 + i, 3, s[2].startsWith('http') ? { text: s[2], hyperlink: s[2] } : s[2]); if (s[2].startsWith('http')) c.font = { name: FONT, size: 10, color: { argb: 'FF0563C1' }, underline: true }; });
}

wb.xlsx.writeFile(OUT).then(() => console.log('wrote', OUT));
