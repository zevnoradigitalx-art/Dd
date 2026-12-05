# Stock Master Pro

Production-oriented Inventory & Daily Stock Management Progressive Web App (PWA) built with React, TypeScript, Tailwind CSS, Firebase Authentication, Cloud Firestore, ExcelJS, SheetJS, Chart.js, and `html5-qrcode`.

## Core Capabilities
- **Google Account Authentication & Isolation**: Real Google Sign-In via Firebase Auth with per-UID Cloud Firestore isolation across devices.
- **10 Complete Modules**: Dashboard, Product Management, Stock Overview, Stock In, Stock Out, Physical Stock Count, Daily Closing, Stock History, Reports, and Settings.
- **Automated Rolling Daily Opening & Closing**: `Closing Stock = Opening Stock + Stock In - Stock Out + Adjustments`, carrying forward automatically into the next day's opening register even across missed days.
- **Authorized Historical Corrections**: Reverses or adjusts historical balances while automatically recalculating subsequent opening/closing balances and preserving an immutable `auditLogs` trail.
- **Excel Import & Multi-Sheet Export**: Import `.xlsx`, `.xls`, and `.csv` with inline conflict resolution and duplicate detection; export formatted `.xlsx` reports with unit-isolated grand totals.
- **Live Camera Barcode Scanning**: Rear-camera EAN-13, EAN-8, UPC-A/E, Code 128, and QR scanning with manual fallback.
- **A4 Print & PDF Support**: Dedicated `@media print` stylesheet with repeating table headers and clean A4 report headings.
- **Installable PWA**: Service worker precaching, offline Firestore persistence, iOS Safari & Chromium install flows.

## Firebase Setup & Security Rules
- Configuration is stored in `firebase-applet-config.json` (provisioned for Cloud Firestore and Google Auth).
- Security rules live in `firestore.rules` (enforcing verified email ownership, schema validation, immutable audit logs, and path ID hardening).
- Lint rules with:
  ```bash
  npx eslint firestore.rules
  ```
- Review and harden `firestore.rules` before sharing broadly.

## Development & Production Build
```bash
npm install
npm run dev      # Starts Vite dev server on port 3000 with PWA service worker active
npm run lint     # TypeScript validation (tsc --noEmit)
npm run build    # Production bundle in dist/
```
