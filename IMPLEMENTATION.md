# Implementation tracker: desk-setup brand

Decisions (8 Dec 2026): **desk-setup brand** · **build locally first**, Shopify account later · brand name from [brand/names.md](brand/names.md).

Legend: ✅ done · 🔜 next · 👤 needs you (accounts, ID checks, money, legal, filming) · 🤖 Claude can do it

## Phase 0: Foundation (week 1-2)
| Status | Task | Owner | Where |
|---|---|---|---|
| 👤 | Accountant meeting: entity (DOO / entrepreneur with books / foreign LLC), EU VAT, foreign income | Developer | [PDF §02](DropS_Business_Plan.pdf) |
| 👤 | Pick the brand name together; check trademark, domain and handles | Both | [brand/names.md](brand/names.md) |
| 👤 | Register company, PayPal Business, Payoneer; Stripe only if foreign entity | Developer | |
| 👤 | Supplier accounts: CJdropshipping (+ Spocket trial) | Developer | [suppliers/](suppliers/) |
| 👤 | Order samples: light bar, laptop stand, desk mat, cable kit (2 suppliers each) | Developer | `products/*/sourcing.md` |
| 👤 | Competitor swipe file: 50 desk-setup ads from Meta Ad Library / TikTok | Marketing | `products/03-led-monitor-light-bar/creative.md` |

## Phase 1: Store build (week 3-4)
| Status | Task | Owner | Where |
|---|---|---|---|
| ✅ | Theme: Dawn 16.2.0 + DropS blocks (delivery estimate, free-shipping bar, EU 30-day price note, bundle builder, return-policy schema). Theme Check: 0 errors | 🤖 | [store/theme](store/theme) |
| ✅ | Product import CSV (4 desk products, draft status) | 🤖 | [store/products](store/products) |
| ✅ | Shipping + returns/withdrawal policy drafts | 🤖 | [store/policies](store/policies) |
| ✅ | KPI report tool (Shopify orders + ad spend → CPA/ROAS vs break-even) | 🤖 | [tools/kpi.js](tools/kpi.js) |
| 👤 | Create the Shopify account (Basic plan), connect domain | Developer | |
| 🔜 🤖 | Upload theme (`shopify theme push`), import CSV, configure DropS theme settings | Developer + Claude | see "Go-live steps" |
| 👤 | Product photos/videos from samples | Marketing | |
| 🔜 🤖 | Brand kit: colours, fonts, logo brief → apply to theme settings | Claude + Marketing | |
| 🔜 🤖 | Homepage + "About / founder story" + FAQ page content | Claude | |
| 👤 | Legal pages reviewed; legal notice with company details | Developer | |
| 🔜 | Pixels: Meta Pixel + Conversions API, TikTok Pixel, Google & YouTube channel (Shopify apps) | Developer | |
| 🔜 | Email: Shopify Email or Klaviyo welcome + abandoned-cart flows | Developer + Marketing | |

## Phase 2: Launch & test (week 5-8)
| Status | Task | Owner |
|---|---|---|
| 👤 | Meta Business Manager + ad account, TikTok Ads account | Marketing |
| 👤 | 15 creatives (3 hooks × 5 angles) | Marketing |
| 🔜 🤖 | Ad copy variants (EN/DE) for every creative | Claude |
| 👤 | Paid test: €20-30/day, kill rules from the Excel "Unit Economics" sheet | Both |
| 🤖 | Daily KPI report (`node tools/kpi.js --days 7`) | Developer |

## Go-live steps (once the Shopify account exists)
1. Install Shopify CLI: `npm install -g @shopify/cli`.
2. `cd store/theme && shopify theme push --unpublished --store <yourstore>.myshopify.com`. Preview, then publish.
3. Theme editor → Theme settings → **DropS store**: free-shipping threshold, delivery days, countries, returns.
4. Admin → Products → Import → `store/products/desk-setup-products.csv` (all drafts) → add images → set to Active.
5. Admin → Settings → Custom data → Products → add metafield `custom.lowest_price_30d` (Money). Only needed when showing sale prices.
6. Admin → Discounts → automatic bundle discount (e.g. 15% off when 3+ desk-setup items) → match the bundle section's label.
7. Paste the policy drafts into Settings → Policies after review.
8. For the KPI tool, create an app with `read_orders` Admin API access and set `SHOPIFY_STORE` + `SHOPIFY_ADMIN_TOKEN`.
