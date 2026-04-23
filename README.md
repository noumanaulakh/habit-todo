# Habit Builder

A production-ready habit tracker built with **React + Vite + Supabase**.

## Tech Stack
- React 18 + TypeScript, Vite 5
- Supabase (Auth + Postgres)
- Tailwind CSS + shadcn/ui, React Router v6, TanStack Query v5

## Local Development
```bash
npm install
cp .env.example .env   # fill in your Supabase keys
npm run dev
```

## Environment Variables
| Variable | Where to find it |
|---|---|
| `VITE_SUPABASE_URL` | Supabase Dashboard → Project Settings → API |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Same page, anon/public key |

## Deploy to Vercel
1. Push repo to GitHub
2. Import at vercel.com/new
3. Add the two env vars above in Vercel project settings
4. Deploy — `vercel.json` handles SPA routing automatically

## Build
```bash
npm run build    # → /dist
npm run preview  # preview locally
```
