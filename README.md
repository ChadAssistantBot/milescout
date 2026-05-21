# MileScout — Smart Mileage & Expense Tracker

<div align="center">
  <img src="/public/logo.svg" alt="MileScout Logo" width="200"/>
  <h3>Track your miles. Maximize your deductions.</h3>
  <p>
    <img src="https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js" alt="Next.js"/>
    <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"/>
    <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind"/>
    <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase"/>
    <img src="https://img.shields.io/badge/Stripe-635BFF?style=for-the-badge&logo=stripe&logoColor=white" alt="Stripe"/>
  </p>
</div>

## 🚀 Features

- **GPS Mileage Tracking** — Automatic trip detection and distance calculation
- **Receipt Scanning** — OCR-powered receipt processing with merchant detection
- **Tax-Ready Reports** — Export CSV and PDF reports for your accountant
- **Subscription Model** — $4.99/month Pro plan with unlimited features
- **Mobile-First** — Responsive PWA that works great on phones

## 🛠️ Tech Stack

- **Frontend:** Next.js 14 (App Router) + TypeScript
- **Styling:** Tailwind CSS + shadcn/ui
- **Backend:** Supabase (PostgreSQL, Auth, Storage)
- **Payments:** Stripe Subscription
- **OCR:** Google Cloud Vision API
- **Hosting:** Vercel

## 📋 Prerequisites

- Node.js 18+ 
- pnpm
- Supabase account
- Stripe account
- Google Cloud account (for OCR)

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd milescout
pnpm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Copy your project URL and anon key from Settings → API
3. Run the SQL schema:

```bash
# Copy credentials to .env.local
cp .env.example .env.local

# Edit .env.local with your Supabase credentials
# NEXT_PUBLIC_SUPABASE_URL=your_project_url
# NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# Run schema
cat supabase-schema.sql | psql your_database_url
```

### 3. Set Up Stripe

1. Create a Stripe account at [stripe.com](https://stripe.com)
2. Get your API keys from Dashboard → Developers → API keys
3. Create a product with pricing:
   - Product: MileScout Pro
   - Price: $4.99/month
   - Copy the Price ID to `.env.local`

```bash
# Add Stripe credentials to .env.local
# STRIPE_SECRET_KEY=sk_test_...
# STRIPE_WEBHOOK_SECRET=whsec_...
# NEXT_PUBLIC_STRIPE_PRICE_ID=price_xxx
```

### 4. Set Up Google Cloud Vision (Optional)

1. Create a Google Cloud project
2. Enable Cloud Vision API
3. Create service account credentials
4. Add API key to `.env.local`

### 5. Run Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## 📱 Features Overview

### Dashboard
- Summary cards showing total miles, expenses, and tax deductions
- Recent activity feed
- Quick actions for starting trips and scanning receipts

### Trips
- Start/end trip with GPS auto-capture
- Automatic distance calculation
- Trip categories (business, medical, charity, moving)
- Trip history with filtering

### Receipts
- Photo capture for receipts
- OCR extraction of merchant, amount, date
- Manual entry fallback
- Expense categorization
- Receipt history and filtering

### Settings
- Profile management
- Tax rate configuration
- Subscription management
- Export data (CSV/PDF)
- Notification preferences

## 💰 Pricing

- **Free Plan:** 5 trips/month, 3 receipts/month
- **Pro Plan ($4.99/mo):** Unlimited everything + PDF exports + priority support

## 🔒 Security

- End-to-end encryption for all data
- GDPR compliant
- Secure authentication via Supabase Auth
- Stripe for secure payment processing

## 📦 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables from `.env.local`
4. Deploy!

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

## 🧪 Testing

```bash
# Run tests
pnpm test

# Run linting
pnpm lint

# Type check
pnpm type-check
```

## 📝 License

MIT

## 🤝 Contributing

Contributions welcome! Please feel free to submit a Pull Request.

## 📧 Support

For support, email support@milescout.app or open an issue on GitHub.

---

<div align="center">
  Made with ❤️ by the MileScout team
</div>
