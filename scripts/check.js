const ExcelJS = require('exceljs'); const { HyperFormula } = require('hyperformula');
(async () => {
  const wb = new ExcelJS.Workbook(); await wb.xlsx.readFile(process.argv[2]);
  const sheets = {};
  wb.eachSheet(ws => { const rows = []; ws.eachRow({ includeEmpty: true }, (row, r) => { const arr = []; row.eachCell({ includeEmpty: true }, (c, k) => { let v = c.value; if (v && v.formula) v = '=' + v.formula; else if (v && v.text) v = v.text; arr[k - 1] = v ?? null; }); rows[r - 1] = arr; }); for (let i = 0; i < rows.length; i++) rows[i] = rows[i] || []; sheets[ws.name] = rows; });
  const hf = HyperFormula.buildFromSheets(sheets, { licenseKey: 'gpl-v3' });
  let errs = 0, n = 0;
  for (const name of Object.keys(sheets)) { const id = hf.getSheetId(name); sheets[name].forEach((row, r) => row.forEach((v, c) => { if (typeof v === 'string' && v.startsWith('=')) { n++; const val = hf.getCellValue({ sheet: id, row: r, col: c }); if (val && val.type) { errs++; console.log('ERR', name, r + 1, c + 1, v, val.value || val.type); } } })); }
  console.log('formulas', n, 'errors', errs);
  const g = (s, a) => { const id = hf.getSheetId(s); return hf.getCellValue(hf.simpleCellAddressFromString(a, id)); };
  const B = 'Budget & Forecast';
  for (let r = 17; r <= 28; r++) console.log(g(B, 'A' + r), ['C','D','E','F','G','H','I'].map(c => { const v = g(B, c + r); return typeof v === 'number' ? Math.round(v * 100) / 100 : v; }).join(' | '));
  for (let r = 31; r <= 36; r++) console.log(g(B, 'A' + r), '=', g(B, 'B' + r));
  for (let r = 12; r <= 21; r++) console.log(g('Unit Economics', 'A' + r), 'BE', g("Unit Economics", "L"+r), 'maxCPA', g('Unit Economics', 'M' + r));
  for (let r = 6; r <= 15; r++) console.log(g('Top 10 Products', 'B' + r), (g('Top 10 Products', 'H' + r)*100).toFixed(0)+'%', g('Top 10 Products', 'Q' + r).toFixed(2), '#' + g('Top 10 Products', 'R' + r));
  for (let r = 6; r <= 15; r++) console.log(g('Suppliers', 'B' + r), g('Suppliers', 'M' + r).toFixed(2), '#' + g('Suppliers', 'N' + r));
  for (let r = 6; r <= 12; r++) console.log(g('Business Models', 'B' + r), g('Business Models', 'J' + r).toFixed(2), '#' + g('Business Models', 'K' + r));
  console.log('alloc totals', ['B','C','D','E','F','G'].map(c => g('Marketing Channels', c + 27)));
})();
