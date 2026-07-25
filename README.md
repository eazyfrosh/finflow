# FinFlow Studio

A premium, production-quality **fintech document generator** built purely for
**UI/UX demonstrations, software testing, and education**.

> ⚠️ **Everything in FinFlow Studio is fictional.** All brands, logos,
> institutions, and transaction data are made up. The app does not imitate or
> recreate any real financial service. Every generated document carries a
> visible "fictional document" notice.

![FinFlow Studio](public/icon.svg)

## ✨ Features

- **Stunning landing page** — sticky nav, animated hero, features, interactive
  live preview, template gallery, animated stats, testimonials, pricing, FAQ
  accordion, contact form, and a professional footer.
- **Authentication** — email/password login & registration, Google sign-in,
  forgot-password, and email verification (Firebase Auth, with a graceful
  local **demo mode** when Firebase isn't configured).
- **Modern dashboard** — overview, projects, templates, analytics, storage,
  profile, settings, notifications, a ⌘K command palette, global search, and
  dark/light mode.
- **Document generator** — six document types (Payment Confirmation, Crypto
  Transfer, Wallet Receipt, Invoice, Deposit & Withdrawal Confirmation) with a
  **real-time preview** and fully editable fields: sender, recipient, amount,
  currency, date, time, reference, description, notes, QR code, logo upload,
  theme selector, custom colors, and typography.
- **Export** — one-click **PNG** and **PDF** export (rendered entirely in the
  browser).
- **Project management** — save, duplicate, rename, delete, favorite, search,
  and organize into color-coded folders.
- **AI Template Import** — upload a PNG/JPG/JPEG/PDF of a fictional document and
  reconstruct it into a fully editable template using in-browser OCR
  (tesseract.js) and computer vision: detects layout, text fields, logos,
  colors, background gradients, dividers and QR placeholders, and preserves
  their positions. Gracefully falls back to editable placeholder fields when
  the OCR engine can't load.
- **Visual editor** — a Canva/Figma-style canvas with drag-and-drop, resize
  handles, a layers panel, alignment guides, snap-to-grid, zoom controls,
  undo/redo, keyboard shortcuts, auto-save, and mobile + desktop support.
- **Admin panel** — user management, platform analytics, storage monitoring,
  and template management (gated to admin emails).
- **Design** — glassmorphism, smooth Framer Motion animations, fully
  responsive, accessible, SEO-optimized, and fast.

## 🧱 Tech Stack

- [Next.js 15](https://nextjs.org) (App Router) + [React 19](https://react.dev)
- [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS](https://tailwindcss.com) + custom shadcn-style UI components
- [Firebase](https://firebase.google.com) — Auth, Firestore, Storage
- [Framer Motion](https://www.framer.com/motion/) for animations
- [Lucide](https://lucide.dev) icons
- `html-to-image` + `jsPDF` for exports, `qrcode.react` for QR codes
- `tesseract.js` (OCR) + `pdfjs-dist` (PDF rendering) for AI Template Import

## 🚀 Getting Started

```bash
# 1. Install dependencies
npm install

# 2. (Optional) configure Firebase — see below
cp .env.example .env.local

# 3. Run the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo mode

If no Firebase credentials are present, the app runs in **demo mode**:

- Sign in with **any** email and password.
- Projects are stored locally in your browser.
- Email verification and password reset are simulated.

This makes the entire UI explorable with zero backend setup.

### Firebase (optional)

To enable real authentication and cloud persistence, fill in `.env.local`:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
# Comma-separated admin emails that can access /dashboard/admin
NEXT_PUBLIC_ADMIN_EMAILS=you@example.com
```

Enable **Email/Password** and **Google** providers in the Firebase console, and
create a Firestore database.

## 📜 Scripts

| Command             | Description                        |
| ------------------- | ---------------------------------- |
| `npm run dev`       | Start the development server       |
| `npm run build`     | Create a production build          |
| `npm run start`     | Run the production server          |
| `npm run lint`      | Lint the codebase                  |
| `npm run typecheck` | Type-check without emitting        |

## 🗂 Project Structure

```
src/
├── app/                  # Next.js App Router routes
│   ├── (auth)/           # login, register, forgot-password, verify-email
│   ├── dashboard/        # overview, projects, generator, admin, etc.
│   ├── layout.tsx        # root layout, fonts, providers, metadata
│   └── page.tsx          # marketing landing page
├── components/
│   ├── ui/               # reusable primitives (button, card, dialog, …)
│   ├── marketing/        # landing page sections
│   ├── dashboard/        # sidebar, topbar, charts, stat cards
│   ├── document/         # document preview + editor
│   ├── auth/             # auth shell & helpers
│   └── providers/        # theme, auth, projects contexts
├── hooks/                # custom React hooks
└── lib/                  # utils, firebase, types, constants, export
```

## ⚖️ Ethical Use

FinFlow Studio is intended **only** for design mockups, prototyping, automated
testing, and teaching. Do not use it to create documents intended to deceive,
impersonate real organizations, or misrepresent real transactions.

## 📄 License

For demonstration and educational purposes.
