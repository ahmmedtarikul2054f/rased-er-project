# Bangladesh Top Work — Next.js + MongoDB + Better Auth + Gravity UI

Complete production-ready rebuild of the **Bangladesh Top Work** platform using **Next.js 15 (App Router)**, **TypeScript**, **MongoDB**, **Better Auth**, and **Gravity UI**.

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   Copy `.env.example` to `.env.local` and set your `MONGODB_URI` and `BETTER_AUTH_SECRET`:
   ```bash
   cp .env.example .env.local
   ```

3. **Seed initial data (site settings, leaderboard, microjobs)**
   ```bash
   npm run seed
   ```

4. **Run development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Creating an Admin Account
Register a normal account via `/register`, then promote it in MongoDB:
```js
db.user.updateOne({ email: "your@email.com" }, { $set: { role: "admin", isActive: true } })
```
Then visit `/admin` to approve activations, submissions, microjobs, withdrawals, and update site settings (rates, project password, notice text, bKash number, support links).

## Blank / Locked Placeholder Pages (Ready for Future Logic)
As requested, the 5 activation-locked pages are scaffolded with the exact lock gate when inactive and a clean blank placeholder when active:
- `/ads-watch`
- `/gift-code`
- `/math-quiz`
- `/quiz-job`
- `/typing-job`
