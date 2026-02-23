<<<<<<< HEAD
# Finance Automation OS – India 🇮🇳

An AI-powered personal finance management platform for Indian professionals aged 22-35.

## Features
- 🤖 AI Financial Advisor (Google Gemini)
- ⚡ Smart Income Automation by Risk Profile
- 📈 SIP Investment Tracker with Projections
- 💳 EMI Tracker with Snowball/Avalanche Strategies
- 🎯 Goal-based Savings Tracking
- 💰 Stripe Subscription Payments
- 👤 JWT Auth + Google OAuth

## Tech Stack
| Layer | Tech |
|-------|------|
| Frontend | Next.js 16, TailwindCSS, Recharts |
| Backend | Node.js, Express 5, Prisma ORM |
| Database | PostgreSQL 15 |
| Auth | JWT (HTTP-only cookies) + Google OAuth |
| Payments | Stripe |
| AI | Google Gemini API |

## Local Development

### Prerequisites
- Node.js >= 20
- PostgreSQL 15

### Setup

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/finance-os-india.git
cd finance-os-india

# 2. Backend setup
cd backend
cp .env.example .env        # Fill in your values
npm install
npx prisma db push
npm run dev                 # Starts on :5000

# 3. Frontend setup (new terminal)
cd frontend
cp .env.example .env.local  # Fill in NEXT_PUBLIC_API_URL
npm install
npm run dev                 # Starts on :3000
```

Open http://localhost:3000

## Deployment

### Database → Neon (Free)
1. Create account at https://neon.tech
2. Create project → copy connection string
3. Add to backend env as `DATABASE_URL`

### Backend → Railway
1. Connect GitHub repo at https://railway.app
2. Set Root Directory to `/backend`
3. Add all env vars from `backend/.env.example`
4. Auto-deploys on every git push ✅

### Frontend → Vercel
1. Import repo at https://vercel.com
2. Set Root Directory to `/frontend`
3. Add `NEXT_PUBLIC_API_URL=https://your-backend.railway.app`
4. Auto-deploys on every git push ✅

## Environment Variables

See:
- `backend/.env.example` — all backend vars
- `frontend/.env.example` — frontend vars
=======
# Finance-OS-
>>>>>>> e1b27ba1103bcb1983f916c2510321b6da7bf90f
