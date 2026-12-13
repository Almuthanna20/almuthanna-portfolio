# Almuthanna Bahareth — Creative Portfolio Platform

A bilingual (English LTR / Arabic RTL), modular React + TypeScript + Vite + Firebase creative portfolio platform built for **Almuthanna Bahareth** (*Graphic Designer | Visual Content Creator | Creative Designer*), preserving the original visual identity (`#111822` dark canvas, `#123b19` → `#135213` rounded hero, `#ffa500` CTA & diamond accents, `#006400` arched video frame, `#cecdcd` archive cards, and frosted glass navigation).

---

## 1. Required Software

- **Node.js** `20.x` or later
- **npm** `10.x` or later
- **Firebase CLI** (`npm install -g firebase-tools`) for deploying rules, indexes, and Cloud Functions

---

## 2. Install Dependencies

Install frontend dependencies from the project root:

```bash
npm install
```

Install Cloud Functions dependencies when preparing Firebase backend deployment:

```bash
cd functions
npm install
cd ..
```

---

## 3. Firebase Configuration (`.env`)

Copy `.env.example` to `.env` in the repository root and populate your Firebase Web App credentials from the Firebase Console (**Project Settings → Your Apps → Web App**):

```env
VITE_FIREBASE_API_KEY="your-api-key"
VITE_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="your-project-id"
VITE_FIREBASE_STORAGE_BUCKET="your-project.appspot.com"
VITE_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
VITE_FIREBASE_APP_ID="your-app-id"
VITE_FIREBASE_MEASUREMENT_ID="G-XXXXXXXXXX"

# Optional: Firebase App Check (reCAPTCHA v3 site key)
VITE_FIREBASE_RECAPTCHA_SITE_KEY=""

# Set to "true" only when running local Firebase Emulators
VITE_USE_EMULATORS="false"
```

> **Local Demo Preview Mode**: If `VITE_FIREBASE_API_KEY` or `VITE_FIREBASE_PROJECT_ID` is blank, the app automatically runs in a clearly labeled **Local Demo Preview Mode** using browser `localStorage` so you can inspect the public site, theme engine, bilingual RTL/LTR switching, and admin dashboard without live credentials.

---

## 4. Firebase Authentication & Admin Custom Claims

1. In Firebase Console → **Authentication → Sign-in method**, enable **Email/Password**.
2. Create an administrator account under **Authentication → Users** (or use an existing UID).
3. Grant the `{ "admin": true }` custom claim and register the user in the `admins` collection using the included Admin SDK script:

```bash
# Download a Firebase Service Account JSON key (keep it private; never commit it)
export GOOGLE_APPLICATION_CREDENTIALS="/path/to/serviceAccountKey.json"

node scripts/set-admin.mjs <ADMIN_USER_UID>
```

Without `{ admin: true }` custom claims (or an entry in `admins/{uid}`), `/admin` and `/studio-portal` reject sign-in attempts.

---

## 5. Firestore Database, Rules & Composite Indexes

1. Create a **Cloud Firestore** database in your Firebase project.
2. Review the schema blueprint in `firebase-blueprint.json`, security rules in `firestore.rules`, and composite indexes in `firestore.indexes.json`.
3. Deploy rules and indexes when ready:

```bash
firebase login
firebase use <your-project-id>
firebase deploy --only firestore:rules,firestore:indexes
```

---

## 6. Firebase Storage Rules

1. Enable **Firebase Storage** in the Firebase Console.
2. Storage rules in `storage.rules` restrict writes to authenticated administrators (`admin == true`), enforce allowed MIME types (`image/*` and `video/*`), and limit uploads (`10 MB` images, `150 MB` videos).
3. Deploy Storage rules:

```bash
firebase deploy --only storage
```

---

## 7. Cloud Functions Deployment

Public rating submissions (`submitProjectRating`), rating moderation (`moderateProjectRating`), validated contact form submissions (`submitContactMessage`), and view/analytics tracking (`recordAnalyticsEvent`) run as server-side Firebase v2 Callable Functions in `functions/src/index.ts`.

This ensures:
- Visitors cannot directly write to `ratings`, `messages`, or `analytics` collections in Firestore.
- Duplicate ratings per visitor hash and burst spam on contact inquiries are rate-limited server-side.
- Project `ratingSummary` averages and distributions stay synchronized atomically.

Build and deploy functions:

```bash
cd functions
npm run build
cd ..
firebase deploy --only functions
```

---

## 8. Running Locally

Start the Vite development server on port `3000`:

```bash
npm run dev
```

To test against the local **Firebase Emulator Suite** instead of production Firebase:

1. Set `VITE_USE_EMULATORS="true"` in `.env`.
2. Start emulators:

```bash
firebase emulators:start
```

3. Run `npm run dev` in a separate terminal.

---

## 9. Verification & Testing Checklist

- **Public Pages**: Verify `/`, `/about`, `/portfolio`, `/portfolio/category/:slug`, `/portfolio/:slug`, and `/contact`.
- **Bilingual & RTL**: Toggle `EN / AR` in the navbar to confirm `dir="rtl"` and Arabic translations.
- **Media & Lightbox**: Test image gallery lightbox zoom/keyboard navigation and arched/project video playback.
- **Admin Dashboard (`/admin` or `/studio-portal`)**:
  - Update profile, skills, experience timeline, and social links.
  - Create/edit/reorder categories (`IMAGE`, `VIDEO`, `MIXED`) and projects (including aspect ratio and fit).
  - Customize CSS variables and save/apply theme presets in the Appearance tab.
  - Moderate ratings, manage contact messages, and inspect analytics.
- **Type-check & Build**:

```bash
npm run lint
npm run build
```

---

## 10. Future Production Deployment

Deployment is intentionally manual (never triggered automatically). When ready to host on Firebase Hosting:

```bash
npm run build
firebase deploy --only hosting,firestore:rules,firestore:indexes,storage,functions
```
