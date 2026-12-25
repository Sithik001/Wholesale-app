# CalifnCo — B2B + B2C Product Catalog & Order App

A clean, production-ready **React Native (Expo + TypeScript)** mobile app supporting **Customer**, **Dealer (Wholesale + MOQ)**, and **Admin** portals with offline AsyncStorage persistence and INR (`₹`) pricing.

---

## Demo Login Accounts

Tap any role card on the Login screen for instant sign-in (no password required):

| Role | Demo Email | Key Capabilities |
| :--- | :--- | :--- |
| **Customer** | `customer@demo.com` | Retail INR pricing, single-unit checkout, personal order history |
| **Dealer** | `dealer@demo.com` | Wholesale INR pricing, crossed-out retail price, "Wholesale Savings" badge, MOQ enforcement |
| **Admin** | `admin@demo.com` | Summary KPIs, add/edit products & prices, toggle stock status, manage all Customer & Dealer orders |

You can switch roles anytime using the **Switch** button next to the active role badge in the header.

---

## Local Setup & Run

```bash
cd califnco-round1/mobile-app
npm install
npx expo start
```

Then press:
- **`a`** to open in an Android emulator
- **`w`** to open in a web browser
- Or scan the QR code with **Expo Go** on a physical device

### Type Check

```bash
npx tsc --noEmit
```

---

## Build Standalone Android APK (EAS Build)

`eas.json` is pre-configured with a `preview` profile that outputs a standalone installable `.apk`.

1. Install EAS CLI (if not installed) and sign in:
   ```bash
   npm install -g eas-cli
   eas login
   ```
2. Build the Android APK:
   ```bash
   eas build -p android --profile preview
   ```

---

## Project Structure

```text
mobile-app/
├── App.tsx
├── app.json
├── eas.json
├── package.json
├── tsconfig.json
└── src/
    ├── components/     # RoleHeader, ProductVisual, StatusBadge, QuantityStepper, ToastBanner, ProductFormModal, StateViews
    ├── context/        # Centralized AppContext store (state, cart/MOQ rules, order placement, admin CRUD, toasts)
    ├── data/           # Seed data (10 INR products, demo users, 2 sample orders)
    ├── navigation/     # React Navigation (Root Stack + Bottom Tabs + Catalog Stack)
    ├── screens/        # Login, Catalog, ProductDetails, Cart, Orders, AdminDashboard
    ├── services/       # dataService.ts (AsyncStorage offline persistence layer)
    ├── theme/          # Design tokens, role & status colors, spacing, shadows
    ├── types/          # Shared TypeScript types & navigation param lists
    └── utils/          # INR currency formatting, date formatting, IDs
```
