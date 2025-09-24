# ODX Demo — Next.js + Odoo API Proxy

A small, focused demo that connects a Next.js App Router app to Odoo via **ODX Proxy** using `@terrakernel/odxproxy-client-js`. It showcases:

- **Partners**: list + detail
- **Products**: list + detail (images, stock, pricing)
- **POS**: cart with right drawer, OPEN/CLOSE store (session), add paid order, stock **opname** (on-hand adjustment) for `consu`, and quick **manufacturing** for products with BoMs
- **Event-driven RFQ**: when a product’s internal ref `default_code` starts with `CONS-`, an RFQ (draft `purchase.order`) is created for vendor `#7`

UI bits:
- Minimal **Navbar** (home/back/actions), **LoadingOverlay** (animated dots), **TailwindCSS** cards and grids

---

## Quick Start

```bash
# 1) Install deps
npm i

# 2) Configure environment
cp .env.local.example .env.local
# ...fill in your proxy + odoo creds, see "Environment" below

# 3) Run dev server
npm run dev
# open http://localhost:3000
