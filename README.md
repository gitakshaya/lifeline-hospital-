# Lifeline Hospital — Expo React Native + Web App (v2)

## What's New in v2
- **Subtle Animations & Polished Theme (`src/animations.js`, `src/theme.js`)**: Fade-in transitions, staggered list cards, spring-scale buttons, pulsing 24x7 emergency CTA, and animated e-ID card reveal. All brand colors are centralized in `src/theme.js` (`BRAND` and `THEMES`).
- **Free / Zero-Cost Payment Options (`src/phonepe.js`, `src/screens/PaymentScreen.js`)**:
  1. **Direct PhonePe / UPI Intent + Dynamic QR (₹0 fee)** — opens PhonePe/GPay/Paytm directly on mobile or shows a scannable QR code on web, then logs the 12-digit UTR to Google Sheets (`Payments` + `Bills`).
  2. **PhonePe Business Payment Gateway** — server-side SHA-256 `X-VERIFY` checkout in `backend/Code.gs` (supports PhonePe's 0% promotional fee plan, Sandbox & Prod).
  3. **Razorpay** — retained as an optional fallback.
- **Hospital Manager Models (`src/screens/BillingScreen.js` + `backend/Code.gs`)**:
  - **Invoices & Printable Receipts** (`Bills` tab) with Total / Collected / Pending KPIs
  - **IRDAI / PM-JAY / Mediclaim TPA Pre-Auth Tracker** (`PreAuths` tab)
  - **Audit Trail** (`AuditLog` tab)
  - Optional LAN multi-PC SQLite sync server (`backend/hospital_db_server.py`)

## 1. Upgrade Your Google Sheet Backend
1. Open your Google Sheet > **Extensions > Apps Script**.
2. Replace `Code.gs` with the updated `backend/Code.gs`. Save.
3. Select **setupSheet** from the dropdown and click **Run** (safe on existing sheets — only adds `Bills`, `PreAuths`, `AuditLog` tabs and PhonePe properties).
4. Click **Deploy > Manage deployments > Edit (pencil) > New version > Deploy**.
5. In `src/config.js`, set `HOSPITAL.upiId` to your hospital's real UPI ID (e.g. `lifelinehospital@ybl`) for immediate ₹0-fee payments.
6. *(Optional)* If using PhonePe Business PG, add `PHONEPE_MERCHANT_ID`, `PHONEPE_SALT_KEY`, `PHONEPE_SALT_INDEX`, and `PHONEPE_ENV` (`SANDBOX` or `PROD`) in Apps Script **Project Settings > Script properties**.

## 2. Run & Deploy to GitHub Pages
```bash
npm install
npm run web         # local preview
npm run build:web   # generates dist/ for GitHub Pages
```
Push to `main` — `.github/workflows/static.yml` deploys `dist/` automatically.
## Custom Domain (`lifelinehospitalakola.in`) on GitHub Pages
- `app.json` has `experiments.baseUrl` removed for root-domain hosting.
- `public/CNAME` is set to `lifelinehospitalakola.in` (automatically copied into `dist/CNAME` on `npm run build:web`).
- In GoDaddy **DNS**, delete any parked `A` (`@`) and `CNAME` (`www`) records, then add:
  - `A` | `@` | `185.199.108.153`
  - `A` | `@` | `185.199.109.153`
  - `A` | `@` | `185.199.110.153`
  - `A` | `@` | `185.199.111.153`
  - `CNAME` | `www` | `akashagrawal9993-dot.github.io`
- In GitHub **Settings > Pages**, set Custom domain to `lifelinehospitalakola.in` and check **Enforce HTTPS** once DNS verifies.
