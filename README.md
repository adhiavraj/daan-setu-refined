# 🌉 Daan Setu (Refined)

### *Helping Kindness Find the Right Place*

Daan Setu is a complete, production-grade, highly optimized Web Application built using **Next.js 16 (App Router)** and **React 19** to connect generous donors with verified Non-Governmental Organizations (NGOs). Featuring a premium, sleek dark-themed glassmorphic interface, Daan Setu facilitates frictionless donations of both capital (via an integrated simulated digital wallet) and physical items (food, clothes, and essentials) with simulated logistics carrier assignments, tracking IDs, transaction timelines, and a printable Certificate of Kindness.

---

## 🚀 Key Features

### 🛡️ 1. Verified NGO Directory
- Vetted repository of active charities, rendered as a responsive directory sorted by categories (e.g. Hunger, Education, Women, Children, Environment).
- Displays key impact metrics on NGO cards (e.g. *"1.8M+ children fed daily"*, *"15L+ lives transformed"*).
- Smart DB checking: automatically seeds the database with verified NGOs (e.g. *Akshaya Patra Foundation*, *Smile Foundation*, *Goonj*) if the collection is empty.

### 💼 2. Simulated Digital Wallet System
- Upon account creation, each user is provisioned with a simulated starting wallet balance of **$999,999,999** for sandbox testing.
- Secure monetary checkout checks the user's current wallet balance and performs atomic updates (`deductUserWallet`) to prevent concurrency errors.
- Dispatches a custom global window event (`wallet-updated`) to instantly refresh the header wallet display.

### 📦 3. Physical Item Donations & Courier Logistics
- Supports physical goods donations: **Food**, **Clothes**, and **Essentials**.
- Collects quantities, description details, collection points (pickup addresses), and preferred dates.
- Generates simulated courier logistics: creates tracking codes (e.g. `DS-820491`) and assigns mock shipping partners (*Daan Setu Express*, *Kindness Logistics*, *NGO Direct Courier*).

### 🖥️ 4. Interactive Simulation Checkout Gateway
- An immersive multi-stage secure checkout simulation:
  1. **Idle / Confirmation**: Summarizes the donation variables and provides an optional simulated payment QR code.
  2. **Verifying**: Simulates credential verification.
  3. **Processing**: Simulates secure server communication.
  4. **Finalizing**: Deducts mock funds and logs transaction entries to the database via Server Actions.
  5. **Success / Error Screen**: Renders transaction receipts, shipment tracking labels, or database validation error alerts.

### 📊 5. Donor Impact Dashboard
- Aggregates donor metrics: Total Cash Donated, Items Contributed (in units), and unique NGO partners supported.
- Scrollable interactive timeline logs historical transactions with custom status badges (`COMPLETED` or `PICKUP SCHEDULED`), courier partners, and tracking codes.

### 📜 6. Printable Certificate of Kindness
- Awarded to donors immediately after making their first contribution.
- Built-in browser-based print trigger utilizing specialized CSS `@media print` rules. 
- Automatically optimizes the layout for physical paper printing: hides site headers, buttons, dashboards, and scroll-bars, while rendering a clean, dark-accented certificate border on white background.

---

## 🛠️ Architecture & Tech Stack

- **Framework**: [Next.js 16 (App Router)](https://nextjs.org/)
- **Core Library**: [React 19](https://react.dev/) (leveraging server-side component rendering and server action APIs)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) & [Lucide Icons](https://lucide.dev/) (custom dark theme palette `#07080a` with emerald highlights and high-fidelity ambient glows)
- **Database**: [MongoDB](https://www.mongodb.com/) (using native NodeJS driver client with global connection caching to prevent connection exhaustion during hot reloading)
- **Authentication**: [Auth.js v5 (NextAuth.js)](https://authjs.dev/)
  - **Credentials Provider**: Local login with password verification hashed using `bcryptjs`.
  - **Google Provider**: Integrated OAuth signup.
  - **Session Persistence**: JWT-based session tokens stored in secure cookies.
- **Validation**: [Zod](https://zod.dev/) schemas enforcing strict validation constraints.
- **Animations**: [Motion](https://motion.dev/) (motion/react) for smooth hover effects, micro-interactions, and page transitions.

---

## 📁 Project Directory Structure

```
daan-setu-refined/
├── actions/                  # Next.js Server Actions
│   ├── donate.ts             # Handles wallet deduction logic and shipment registration
│   ├── register.ts           # Hashing passwords and onboarding users to MongoDB
│   └── wallet.ts             # Fetches authenticated user wallet balances
├── app/                      # Next.js App Router (React 19)
│   ├── api/auth/             # Auth.js catch-all API route handler
│   ├── components/           # Page-level components
│   │   ├── CertificatePrintButton.tsx  # Triggers window print layout
│   │   ├── DonationForm.tsx            # Form interface handling money/goods configurations
│   │   ├── Hero.tsx                    # Landing hero banner with impact statistics
│   │   └── NGOList.tsx                 # Dynamic list of seeded NGOs from MongoDB
│   ├── impact/               # Protected donor metrics dashboard and certificate portal
│   ├── login/                # Sign-in page layout and form
│   ├── ngo/[slug]/           # Dynamic NGO profile details page
│   │   └── donate/           # Dynamic simulation checkout and receipt screen
│   ├── register/             # User signup page
│   ├── globals.css           # Global layout variables & Tailwind v4 configurations
│   ├── layout.tsx            # Global wrappers (SessionProvider, Header, Fonts)
│   └── page.tsx              # Main entry point (Forces dynamic database fetches)
├── components/               # Global / Library UI components
│   ├── ui/                   # Reusable Shadcn UI primitives (Card, Badge, Button, Input, Label, Separator)
│   └── Header.tsx            # Sticky navigation bar with live wallet balance indicators
├── lib/                      # Database & utility modules
│   ├── database.ts           # MongoClient pooling configuration (cached globally)
│   ├── db.ts                 # Database interfaces, seed data list, and query queries
│   └── utils.ts              # Tailored CSS class merger helper (clsx + tailwind-merge)
├── schemas/                  # Zod validation schemas
│   └── auth.ts               # Input validation schema for login and registration
├── auth.config.ts            # NextAuth providers configuration (OAuth providers and Credentials declarations)
├── auth.ts                   # NextAuth core setup (MongoDB adapter integration)
├── middleware.ts             # Route guard middleware intercepting unauthenticated requests
├── routes.ts                 # Declared arrays of public, auth, and API routes
├── tsconfig.json             # TypeScript configuration
├── package.json              # App dependencies and script commands
└── README.md                 # Project documentation
```

---

## ⚙️ Local Setup Guide

Follow these steps to run the project in a development environment:

### Prerequisites
- **Node.js**: `v18.x` or later (v20+ recommended)
- **npm**: `v10.x` or later
- **MongoDB**: A running MongoDB instance (local server or Atlas cluster)

### 1. Clone & Install Dependencies
Navigate to the project root directory and run:
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root of the project (`daan-setu-refined/`):
```env
# MongoDB Connection String
MONGODB_URI=mongodb://localhost:27017/daan-setu

# NextAuth Secret (random 32-character string used to encrypt session tokens)
# You can generate one via terminal: openssl rand -base64 32
AUTH_SECRET=your_auth_secret_key_here

# NextAuth base URL (use http://localhost:3000 in development)
NEXTAUTH_URL=http://localhost:3000

# Google OAuth Credentials (Optional - for Google OAuth registration)
AUTH_GOOGLE_ID=your_google_client_id
AUTH_GOOGLE_SECRET=your_google_client_secret
```

### 3. Run the Development Server
Start the local server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

### 4. Database Seeding (Automatic)
The platform will automatically detect if the database has no NGO documents and run the internal seeding routine (`SEED_NGOS` inside `lib/db.ts`) upon loading the homepage.

---

## 🔄 Core Workflows

### User Registration & Wallet Seeding
1. When a user submits the signup form, it passes client-side validation using Zod schemas.
2. The `registerUser` server action checks the email against existing records in MongoDB, hashes the password with `bcryptjs`, and inserts the user document.
3. Upon first login, `getUserWallet` checks for the `walletBalance` field. If not present (new user), it defaults it to **$999,999,999** inside MongoDB.

### Donation Checkout Flow
1. Donors select a category (Money, Food, Clothes, Essentials) inside `DonationForm`.
2. They choose a preset or input a custom amount (for capital) or detail item specifications and pickup dates (for goods).
3. The app routes the donor to the dynamic `/ngo/[slug]/donate` portal.
4. On user confirmation, the checkout component executes the `processDonation` Server Action:
   - **For Money**: Reads current wallet status, verifies liquidity, deducts the amount, and appends a `money` type record to the `donations` collection.
   - **For Items**: Generates a simulated carrier and tracking number, then writes a shipping record to the database.
5. The checkout screen shows interactive loading statuses before updating the global header state and routing users to the dashboard.

### Printable Certificate Generation
1. In the `impact/page.tsx`, when the user's donations list length is $> 0$, the `Certificate of Kindness` unlocks.
2. When the user clicks the **Print Certificate** button, it triggers the client-side `window.print()` layout handler.
3. Tailwind print-override properties display only the certificate layout card, resizing margins and formatting backgrounds to ensure a professional, physical paper certificate copy.

---

## ⚖️ License
Distributed under the MIT License. See `LICENSE` for more information.
