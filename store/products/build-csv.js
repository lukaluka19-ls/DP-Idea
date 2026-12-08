// Builds store/products/desk-setup-products.csv for Shopify admin → Products → Import.
// All products are imported as DRAFT. Add images and real supplier SKUs/costs before publishing.
// Usage: node store/products/build-csv.js
const fs = require('fs');
const path = require('path');

const products = [
  {
    handle: 'monitor-light-bar', title: 'Monitor Light Bar: Glare-Free Desk Lighting', type: 'Desk Lighting', tags: 'desk-setup, hero, lighting',
    price: 39, cost: 9, grams: 450, sku: 'DS-LB-01',
    body: '<p>Light your desk, not your screen. The monitor light bar clamps on top of your display and throws light down onto your desk, with no glare on the screen and no lamp taking up space.</p><ul><li>Asymmetric light: no reflection on the screen</li><li>Adjustable brightness and colour temperature</li><li>Clamps on top of most monitors (check the fit guide)</li><li>USB-C powered</li></ul>',
    seo: 'Glare-free monitor light bar for long coding and gaming sessions. Clamps on your screen, saves desk space. Fast EU delivery.',
  },
  {
    handle: 'foldable-laptop-stand', title: 'Foldable Aluminium Laptop Stand', type: 'Laptop Stands', tags: 'desk-setup, ergonomics',
    price: 34, cost: 8, grams: 400, sku: 'DS-LS-01',
    body: '<p>Raise your screen to eye level at home, in the office or at a café. Folds flat and fits in your laptop bag.</p><ul><li>Adjustable height and angle</li><li>Ventilated aluminium for cooling</li><li>Fits 10–17" laptops</li><li>Non-slip silicone pads</li></ul>',
    seo: 'Foldable aluminium laptop stand. Raises your screen to eye level, folds flat for travel. Fits 10-17 inch laptops.',
  },
  {
    handle: 'felt-desk-mat', title: 'Felt & Leather Desk Mat', type: 'Desk Accessories', tags: 'desk-setup, accessory, bundle',
    price: 24, cost: 6, grams: 600, sku: 'DS-DM-01',
    body: '<p>A clean base for your setup: smooth for the mouse, soft for your wrists, and it protects the desk.</p><ul><li>Large size for keyboard and mouse</li><li>Non-slip underside</li><li>Water-resistant top</li></ul>',
    seo: 'Large felt and leather desk mat for keyboard and mouse. Non-slip, water-resistant, minimal look.',
  },
  {
    handle: 'cable-management-kit', title: 'Under-Desk Cable Management Kit', type: 'Desk Accessories', tags: 'desk-setup, accessory, upsell',
    price: 19, cost: 4, grams: 350, sku: 'DS-CM-01',
    body: '<p>Hide the cable chaos in 15 minutes: an under-desk tray, cable clips and reusable ties.</p><ul><li>Adhesive and screw mounting</li><li>Holds a power strip</li><li>Reusable velcro ties included</li></ul>',
    seo: 'Under-desk cable management kit with tray, clips and ties. Clean desk setup in 15 minutes.',
  },
];

const cols = ['Handle', 'Title', 'Body (HTML)', 'Vendor', 'Type', 'Tags', 'Published', 'Option1 Name', 'Option1 Value', 'Variant SKU', 'Variant Grams', 'Variant Inventory Policy', 'Variant Fulfillment Service', 'Variant Price', 'Variant Compare At Price', 'Variant Requires Shipping', 'Variant Taxable', 'Cost per item', 'SEO Title', 'SEO Description', 'Status'];
const q = (v) => {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const vendor = process.env.BRAND || 'DropS';
const rows = products.map(p => [
  p.handle, p.title, p.body, vendor, p.type, p.tags, 'FALSE', 'Title', 'Default Title', p.sku, p.grams, 'deny', 'manual',
  p.price.toFixed(2), '', 'TRUE', 'TRUE', p.cost.toFixed(2), `${p.title} | ${vendor}`, p.seo, 'draft',
]);
const out = path.join(__dirname, 'desk-setup-products.csv');
fs.writeFileSync(out, [cols, ...rows].map(r => r.map(q).join(',')).join('\n') + '\n');
console.log('wrote', out, rows.length, 'products');
