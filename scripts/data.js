// Shared data for the Excel plan and the PDF. All money in EUR.
// Product costs/prices are planning estimates; verify in CJ/Spocket/AliExpress before launch.

exports.productWeights = { Demand: 20, Margin: 15, 'Low competition': 15, 'Shipping ease': 10, 'Video / ad-ability': 15, 'Low return risk': 10, 'Repeat / upsell': 5, 'Low regulatory risk': 10 };

exports.products = [
  // name, niche, shipsFrom, cost, ship, price, scores[8], challenges, validate
  ['LED monitor light bar', 'Desk setup / WFH', 'EU', 9, 3, 39, [4,4,4,4,4,4,3,4], 'Amazon price anchoring (~€25-45); needs good clamp/USB-C spec content; tech buyers read reviews.', 'Google Trends "monitor light bar"; Amazon BSR in Office; r/battlestations'],
  ['Foldable aluminium laptop stand', 'Desk setup / WFH', 'EU', 8, 3.5, 34, [4,4,3,3,3,4,2,5], 'Commodity item; hard to stand out without bundles (stand + light bar + mat).', 'Amazon Best Sellers Office; Meta Ad Library "laptop stand"'],
  ['Reusable pet hair remover roller', 'Pets', 'EU', 3, 2.5, 19, [4,5,2,5,5,4,2,5], 'Heavily saturated on TikTok; low AOV means you need bundles/upsells to cover CPA.', 'TikTok Creative Center; Meta Ad Library active ads count'],
  ['Portable dog water bottle', 'Pets', 'EU', 3.5, 2.5, 22, [3,5,3,5,4,4,2,5], 'Seasonal (spring/summer peak); cheap copies on Temu/Amazon.', 'Google Trends seasonality; Pinterest Trends'],
  ['Heatless curling rod set', 'Beauty / hair', 'CN', 2.5, 2.5, 24, [4,5,2,5,5,4,3,5], 'Very competitive; result depends on hair type, so before/after content must be honest to avoid refunds.', 'TikTok hashtag views; Amazon reviews (pain points)'],
  ['Ice roller + gua sha set', 'Skincare tools', 'CN', 3, 2.5, 24, [3,5,3,5,4,4,3,4], 'Avoid medical/skin-healing claims (EU consumer law + ad policy). Gift-season dependent.', 'Pinterest Trends; Etsy best sellers'],
  ['LED red-light face mask', 'Beauty tech', 'CN', 28, 6, 99, [5,4,3,3,5,3,2,2], 'High AOV but CE/EMC/LVD compliance + strict health-claim rules on Meta; higher return & chargeback risk.', 'Google Trends "red light mask"; check CE docs from supplier'],
  ['Mini massage gun', 'Fitness / recovery', 'CN', 14, 4, 59, [4,4,2,3,4,3,2,3], 'Battery shipping restrictions (lithium), many cheap clones, warranty claims.', 'Amazon BSR Sports; supplier battery certs (UN38.3)'],
  ['Cordless car vacuum', 'Car accessories', 'CN', 13, 4.5, 49, [3,4,2,3,4,3,2,4], 'Quality varies a lot by supplier (suction claims); lithium battery shipping.', 'Order 2-3 samples; Meta Ad Library'],
  ['Portable blender', 'Kitchen', 'CN', 8, 4, 35, [3,4,1,3,4,2,2,3], 'Textbook saturated product; leaks/defects drive returns. Include only as a benchmark.', 'Meta Ad Library (very many advertisers = saturated)'],
];

exports.supplierCriteria = { 'EU delivery speed': 25, 'Catalogue breadth': 15, 'Price / margin': 20, 'Shopify automation': 15, 'Branding / private label': 15, 'Low monthly cost': 10 };
exports.suppliers = [
  // name, type, warehouses, eu ship, monthly fee, scores[6], best for, watch-outs
  ['CJdropshipping', 'Agent + catalogue', 'China + overseas warehouses (incl. EU for selected SKUs)', '3-8 days (EU wh.) / 7-15 (CN)', '$0 (free plan)', [4,5,5,5,5,5], 'Main supplier: sourcing requests, custom packaging, later private label.', 'Check which SKUs are actually in EU stock; quality varies by SKU.'],
  ['Spocket', 'EU/US supplier marketplace', 'Mostly EU & US suppliers', '2-5 days', 'from ~$39.99/mo', [5,3,3,5,4,2], 'Fast EU delivery for test products; branded invoices.', 'Higher product cost; subscription needed.'],
  ['BigBuy', 'EU wholesaler (Spain)', 'Spain (EU)', '2-5 days', 'paid plans (check site)', [5,4,3,4,2,2], 'EU-stocked electronics, home, pet, beauty; no customs.', 'Brand names in catalogue = little uniqueness; membership fee.'],
  ['Zendrop', 'Supplier + automation', 'China + US', '7-12 days EU', '$0-$79/mo', [3,4,4,5,4,3], 'Beginner-friendly automation, custom packaging.', 'Strongest for US; EU speed weaker.'],
  ['Syncee', 'Supplier marketplace', 'EU, US, global', '3-10 days', 'free-paid tiers', [4,4,3,4,2,3], 'Finding EU niche suppliers (home, pet, eco).', 'Supplier quality varies; vet each one.'],
  ['DSers (AliExpress)', 'AliExpress order tool', 'China (some EU "local" listings)', '7-20 days', '$0 basic', [2,5,5,4,1,5], 'Cheapest product research and testing.', 'Slow, inconsistent quality, €3 EU duty per item line since 1 Jul 2026.'],
  ['AutoDS', 'Automation tool (multi-source)', 'Depends on source', 'Depends on source', 'paid (from ~$20s/mo)', [3,5,4,5,2,3], 'Price/stock sync and auto-ordering across sources.', 'Tool, not supplier; costs add up.'],
  ['Printful', 'Print on demand', 'EU (Latvia, Spain) + US', '3-7 days', '$0 (pay per order)', [4,3,2,5,5,5], 'Branded apparel/accessories; zero inventory risk.', 'Low margins (often 20-35%).'],
  ['Printify', 'Print on demand network', 'EU + US print providers', '3-8 days', '$0 / ~$25-29 Premium', [4,4,3,5,4,4], 'Cheaper POD than Printful; many EU printers.', 'Quality depends on chosen print provider.'],
  ['vidaXL', 'EU dropship programme', 'EU warehouses (NL etc.)', '2-7 days', 'subscription (check site)', [5,4,3,4,1,2], 'Bulky home/garden/furniture items with EU stock.', 'Low margins on big items; heavy returns are expensive.'],
];

exports.modelCriteria = { 'Margin potential': 20, 'Low starting capital': 10, 'Speed to first sale': 10, 'Scalability': 15, 'Defensibility / brand': 15, 'Feasible from Serbia': 20, 'Low risk': 10 };
exports.models = [
  ['Niche brand store, EU-warehouse suppliers (RECOMMENDED)', [4,4,3,5,4,4,4], '25-40% gross after ads at scale', 'Avoids the new EU €3/item duty and slow shipping; builds an asset you can sell later; fits a developer (custom theme, automation).'],
  ['Print on demand (EU print partners)', [2,5,4,3,4,5,5], '20-35% gross', 'Lowest risk, but thin margins; good secondary line (e.g. developer/geek apparel).'],
  ['Private label (after a winner is proven)', [5,1,1,5,5,3,2], '40-60% gross', 'Phase 2: needs stock investment (MOQ), but highest margin and brand control.'],
  ['Single-product store from China', [3,4,4,3,1,3,2], '15-30% gross', 'Hit by EU €3 duty (Jul 2026) and end of US de minimis (Aug 2025); short product life.'],
  ['General store from AliExpress', [2,4,3,2,1,3,2], '10-20% gross', 'The old model; slow shipping + duties + low trust now kill ROI.'],
  ['Local Serbia / Balkans store (COD)', [3,3,5,2,3,5,3], '20-35% gross, low AOV', 'Cheap ads and cash-on-delivery culture, but small market and needs local stock; good for learning.'],
  ['TikTok Shop (EU/UK/US)', [3,4,4,4,2,1,3], 'varies', 'Needs a company registered in a supported market; not open to a Serbian entity directly.'],
];

exports.pollChannels = [['Paid social', 50.0], ['Organic social', 21.73], ['SEO', 17.39], ['Content marketing', 6.5], ['PPC (paid search)', 4.3]];

exports.allocation = [
  // channel, launch%, growth%, scale%, role
  ['Meta ads (Facebook + Instagram Reels)', 0.45, 0.40, 0.35, 'Marketing (creatives) + Dev (pixel/CAPI)'],
  ['TikTok ads (Spark Ads from organic posts)', 0.30, 0.25, 0.20, 'Marketing'],
  ['Influencer / UGC creators (micro, product seeding)', 0.10, 0.15, 0.15, 'Marketing'],
  ['Google Shopping / Performance Max', 0.05, 0.10, 0.15, 'Dev (feed) + Marketing'],
  ['Email/SMS tooling (Klaviyo etc.)', 0.05, 0.05, 0.05, 'Dev (flows) + Marketing (copy)'],
  ['Creative production (props, editing apps, freelance UGC)', 0.05, 0.05, 0.10, 'Marketing'],
];

exports.approaches = [
  ['9:16 demo video ads', 'Show the product solving the problem in the first 2 seconds; run on Meta, Instagram, TikTok.', 'Marketing', 'Hook rate (3-s views / impressions) > 25%, CTR > 1.5%', 'From the guide (#1 approach)'],
  ['Influencer / creator seeding', 'Send samples to 10-20 micro creators (5k-50k) per month; pay for usage rights to whitelist as ads.', 'Marketing', 'Cost per usable video < €60; 2+ ad-worthy videos / month', 'From the guide'],
  ['Quality SEO', 'Unique product descriptions, JSON-LD schema (developer can do it for free), fast theme, buying-guide blog posts.', 'Developer', 'Core Web Vitals green; 10+ indexed guides by month 3', 'From the guide'],
  ['Closed community', 'Facebook group / Discord around the niche (e.g. "desk setup" or "dog owners").', 'Marketing', '300 members by month 6; 5% of revenue from community', 'From the guide'],
  ['Google Merchant Center', 'Free listings + Shopping ads from the product feed.', 'Developer', 'Feed approved, 0 disapprovals; Shopping ROAS > break-even', 'From the guide'],
  ['Content marketing & curation', 'Blog/YouTube guides that recommend your products; retarget readers.', 'Both', '1 long-form piece / week', 'From the guide'],
  ['Non-branded humour/meme account', 'Meme page for the niche audience; drives followers you can retarget.', 'Marketing', '1-2 posts/day; 5k followers by month 4', 'From the guide'],
  ['Email & SMS flows', 'Welcome, abandoned cart, post-purchase, win-back flows; 20-30% of revenue in mature stores.', 'Both', 'Email share of revenue > 15% by month 4', 'Added (industry practice)'],
  ['Bundles & upsells', 'Raise AOV so a €15-25 CPA works: 2-packs, "complete setup" bundles, post-purchase upsell.', 'Developer', 'AOV +20% vs single item', 'Added (industry practice)'],
];

exports.plan = [
  // week, phase, task, owner, deliverable, kpi
  [1, 'Foundation', 'Meet a Serbian accountant: entity choice (DOO vs entrepreneur with books vs foreign LLC), EU VAT/IOSS, FX inflows', 'Developer', 'Written entity & tax decision', 'Decision made'],
  [1, 'Foundation', 'Build a competitor swipe file: 50 ads from Meta Ad Library + TikTok Creative Center in 3 candidate niches', 'Marketing', 'Swipe file (Notion/Drive)', '50 ads saved'],
  [2, 'Foundation', 'Register company; open PayPal Business + Payoneer/Wise-type account; apply for Stripe if a foreign entity is chosen', 'Developer', 'Payments that can accept EUR cards', 'Test payment succeeds'],
  [2, 'Research', 'Score shortlisted products in the "Top 10 Products" sheet; validate with Google Trends + Ad Library', 'Both', 'Top 3 products chosen', '3 products with score >= 3.8'],
  [2, 'Research', 'Order samples (2 suppliers per product) to Serbia; time the delivery', 'Developer', 'Samples ordered', 'Delivery times logged'],
  [3, 'Build', 'Shopify store: theme, speed, legal pages (EU returns 14-day, GDPR, cookie banner), JSON-LD, analytics', 'Developer', 'Store live (password-protected)', 'Lighthouse mobile > 80'],
  [3, 'Brand', 'Brand name, logo, colours, tone of voice; social handles on IG/TikTok/FB', 'Marketing', 'Brand kit (Canva)', 'Handles secured'],
  [4, 'Build', 'Meta Pixel + Conversions API, TikTok Pixel, Google Merchant feed, Klaviyo welcome & abandoned-cart flows', 'Developer', 'Tracking verified', 'Events firing in Events Manager'],
  [4, 'Content', 'Film 15 short videos with samples (3 hooks x 5 angles), product photos, 3 UGC-style testimonials from friends', 'Marketing', '15 creatives ready', '15 videos edited'],
  [5, 'Launch', 'Start organic posting: 2 TikToks + 1 Reel per day', 'Marketing', 'Content calendar running', '14 posts / week'],
  [5, 'Launch', 'Paid test: €20-30/day per product, 3-5 creatives each, broad targeting EU (DE/AT/NL/HR/SI first)', 'Both', 'Campaigns live', 'CTR > 1.5%, CPC < €1'],
  [6, 'Test', 'Daily dashboard: spend, CPA, ROAS vs break-even; kill creatives under 1% CTR after €30', 'Developer', 'KPI dashboard (Shopify + Sheets)', 'Updated daily'],
  [6, 'Test', 'Iterate hooks on the top creative (new first 3 seconds); turn best organic posts into Spark Ads', 'Marketing', '10 new variations', 'Hook rate > 25%'],
  [7, 'Decide', 'Kill/scale review: keep products with CPA below break-even after 50+ clicks/day for 5 days', 'Both', 'Go/no-go per product', '1 product at ROAS > break-even'],
  [8, 'Optimise', 'Landing page CRO: bundles, upsell, reviews, FAQ; A/B test price points', 'Developer', 'CRO changes shipped', 'CVR > 2%'],
  [8, 'Optimise', 'Seed 10 micro-influencers; secure usage rights', 'Marketing', 'Creator list + agreements', '5 videos received'],
  [9, 'Scale', 'Raise budget 20% every 2-3 days on winners; duplicate into new ad sets; launch Google Shopping', 'Both', 'Scaled campaigns', 'ROAS held within 15%'],
  [10, 'Scale', 'Post-purchase flow, review requests, win-back emails', 'Developer', 'Retention flows live', 'Email > 10% of revenue'],
  [10, 'Scale', 'Start community (FB group/Discord) + meme account', 'Marketing', 'Community live', '100 members'],
  [11, 'Systemise', 'Write SOPs: order issues, refunds, supplier delays; automate tracking emails', 'Developer', 'SOP doc', 'Support reply < 24h'],
  [12, 'Review', 'Quarter review: P&L vs forecast, decide on private label / EU stock for the winner', 'Both', 'Q2 plan', 'Net profit positive month'],
];

exports.calendar = [
  ['Mon', 'TikTok + Reel', 'Problem/solution demo', '"I stopped doing X after I found this…"'],
  ['Tue', 'TikTok + Reel', 'Before / after', 'Split screen, real result, no filters'],
  ['Wed', 'TikTok + Story', 'Behind the scenes', 'Packing orders / testing samples (builds trust)'],
  ['Thu', 'TikTok + Reel', 'UGC-style review', 'Friend/creator talks to camera, 15-25 s'],
  ['Fri', 'TikTok + Reel', 'Trend / meme format', 'Use a trending sound with niche humour'],
  ['Sat', 'Carousel + Pinterest', 'Educational / tips', '"5 desk setup mistakes" style list'],
  ['Sun', 'Email + Story', 'Offer / bundle', 'Weekly email: tip + bundle offer; plan next week'],
];

exports.risks = [
  ['Payments: Shopify Payments & Stripe not available to Serbian entities', 'Legal/finance', 5, 4, 'Decide entity with accountant in week 1; PayPal + foreign entity with Stripe if needed', 'Developer'],
  ['Flat-rate (paušal) tax not allowed for retail trade activity', 'Legal/finance', 4, 4, 'Plan for entrepreneur with books or DOO; budget for an accountant', 'Developer'],
  ['EU VAT/IOSS obligations for a non-EU seller', 'Legal/finance', 4, 5, 'EU VAT specialist; IOSS intermediary or EU-stock suppliers handled correctly', 'Developer'],
  ['EU €3 duty per item line on parcels from outside the EU (1 Jul 2026 – 1 Jul 2028)', 'Cost', 5, 3, 'Prefer EU-warehouse suppliers; bundle to fewer tariff lines; price it in', 'Developer'],
  ['Meta/TikTok ad account bans or limits', 'Marketing', 3, 5, 'Warm up accounts, use a Business Manager, back-up ad account, no exaggerated claims', 'Marketing'],
  ['Creative fatigue: winning ads stop working within 2-4 weeks', 'Marketing', 5, 3, '10+ new creatives per week; creator pipeline', 'Marketing'],
  ['Product saturation / copycats', 'Market', 4, 3, 'Niche brand, bundles, better content, own packaging', 'Both'],
  ['Slow shipping and delivery complaints', 'Operations', 3, 4, 'EU stock, tracking emails, honest delivery estimates', 'Developer'],
  ['Chargebacks/returns eating margin (EU 14-day right of withdrawal)', 'Finance', 3, 3, 'Clear product pages, quality samples, return reserve of 5% in pricing', 'Developer'],
  ['Running out of test budget before finding a winner', 'Finance', 3, 4, 'Kill rules (see Unit Economics); max 3 products at a time; 6-month runway', 'Both'],
  ['Partner workload / burnout (both have other jobs?)', 'Team', 3, 3, 'Fixed weekly hours, weekly 30-min review, clear role split', 'Both'],
];

exports.sources = [
  ['r/Dropshipping Beginner\'s Guide (your text.txt)', 'Channel poll results, platform poll, marketing approaches, winning product criteria', 'local: text.txt'],
  ['Shopify Help - payment gateway availability', 'Which gateways work per country', 'https://help.shopify.com/en/manual/payments/third-party-providers/payment-gateway-availability'],
  ['Shopify Community - payment gateway for Serbia', 'Shopify Payments / Stripe not available; PayPal is the main option', 'https://community.shopify.com/t/payment-gateway-for-serbia/399696'],
  ['European Commission - €3 flat duty on low-value imports', 'Duty from 1 Jul 2026 to 1 Jul 2028', 'https://taxation-customs.ec.europa.eu/news/guidance-and-legal-text-temporary-flat-fee-low-value-imports-which-will-apply-until-1-july-2028-2026-06-08_en'],
  ['EU Access2Markets - €3 per item', 'How the duty is counted', 'https://trade.ec.europa.eu/access-to-markets/en/news/eu-applies-eu3-customs-duty-item-low-value-e-commerce-consignments'],
  ['Practical Ecommerce - after de minimis', 'End of US $800 exemption (29 Aug 2025) and its impact', 'https://www.practicalecommerce.com/ecommerce-after-de-minimis-tariff-exemption'],
  ['biznis.rs - paušal limits and rules', '6M RSD limit; rules extended to 2028', 'https://biznis.rs/preduzetnik/porezi/pravila-za-oporezivanje-pausalaca-produzena-do-2028-godine/'],
  ['Triple Whale - TikTok Ads Benchmarks 2026', 'CPM $4.08, CVR 1.56%, ROAS 1.51 (Aug 2025 - Jul 2026)', 'https://www.triplewhale.com/blog/tiktok-benchmarks'],
  ['Trendtrack - TikTok vs Meta CPM 2026', 'TikTok CPM $13.26 vs Meta $14.19 (2025)', 'https://www.trendtrack.io/blog-post/tiktok-vs-meta-cpm'],
  ['TrueProfit - dropshipping success rate 2026', 'Success rates 10-20% (strict definition 1-5%)', 'https://trueprofit.io/blog/dropshipping-success-rate'],
  ['SaleHoo - dropshipping statistics 2026', 'Market size, margins', 'https://www.salehoo.com/learn/dropshipping-market-size'],
  ['FitSmallBusiness - best dropshipping suppliers 2026', 'Supplier pricing/positioning', 'https://fitsmallbusiness.com/best-dropshipping-suppliers/'],
  ['Trendtrack - Top 10 dropshipping niches 2026', 'Niche ranking (beauty, home fitness, pets, gadgets)', 'https://www.trendtrack.io/blog-post/top-10-dropshipping-niches-for-2026'],
  ['Dropified - 50 trending products 2026', 'Margin ranges 30-65%', 'https://www.dropified.com/blog/top-50-trending-dropshipping-products-to-sell-in-2026-with-profit-margins/'],
  ['Payoneer - using Payoneer in Serbia', 'Receiving and withdrawing in Serbia', 'https://www.payoneer.com/sr/resources/business/how-to-use-payoneer-in-serbia'],
];

// Forecast inputs (shared by Excel & PDF chart)
exports.forecast = {
  months: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'],
  adSpend: [600, 900, 1200, 1800, 2500, 3200],
  cpa: [24, 21, 19, 17, 16, 15],
  aov: [34, 35, 36, 37, 38, 38],
  cogsPct: 0.32,      // product + shipping as % of revenue
  feesPct: 0.085,     // payment fees 3.5% + refunds/returns 5%
  fixed: [['Shopify Basic plan', 39], ['Apps (reviews, email, upsell)', 60], ['Domain, email, tools', 20], ['Accountant', 100], ['Samples & content props', 80]],
  startup: [['Accountant consult + company registration', 400], ['Product samples (2 per product, 5 products)', 250], ['Brand assets & domain', 100], ['Content gear (light, tripod, props)', 150], ['Cash buffer for refunds/chargebacks', 500]],
};
