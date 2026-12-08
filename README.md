# DP-Idea: dropshipping project (Serbia → EU)

Desk-setup brand on Shopify, selling to the EU with EU-warehouse suppliers.

| Folder / file | What |
|---|---|
| [IMPLEMENTATION.md](IMPLEMENTATION.md) | **Start here**: tracker of what's done, what's next and who does it |
| `DropS_Business_Plan.pdf` | Business plan for developer/investor + marketing |
| `DropS_Dropshipping_Plan.xlsx` | Working model: suppliers, products, unit economics, budget, 90-day plan |
| [products/](products/) | One folder per product: validation, creative scripts, page copy, sourcing |
| [suppliers/](suppliers/) | One folder per supplier: setup steps, scorecard |
| [brand/](brand/) | Brand name shortlist and brand basics |
| [store/theme](store/theme) | Shopify theme (Dawn 16.2.0 + DropS blocks) |
| [store/products](store/products) | Product import CSV + generator |
| [store/policies](store/policies) | Shipping and returns/withdrawal drafts |
| [tools/](tools/) | `kpi.js`: daily KPI report (orders, CPA, ROAS vs break-even) |
| [scripts/](scripts/) | Generators for the Excel, PDF and product/supplier folders |
| `text.txt` | Source: r/Dropshipping beginner's guide |

## Commands
```bash
cd scripts && npm install            # exceljs (+ hyperformula for the formula check)
node xlsx.js ../DropS_Dropshipping_Plan.xlsx
node folders.js ..                   # regenerates products/ and suppliers/ (overwrites them)
node ../store/products/build-csv.js  # BRAND=YourName to set the vendor name
node ../tools/kpi.js --demo          # KPI report on sample data
```
