# Nexus Prime - Indie Forge Store

A storefront for indie games: browse and filter the catalog, add to cart, check out with UPI, sign in, manage your dashboard, offer editing gigs and build a gamer profile.

## Features

- Game store with stories and detail views
- Cart drawer and UPI payment flow with a success screen
- Authentication (Supabase) and a personal dashboard
- Editing gigs and a gamer profile form
- Light/dark theme and a shadcn/ui component system
- Country code picker and responsive layouts

## Stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · shadcn/ui (Radix) · Supabase · Framer Motion · Recharts · Zod

## Run it

```bash
npm install
cp .env.example .env    # then fill in your Supabase values
npm run dev
```

Environment variables:

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon (public) key |

Other scripts:

```bash
npm run build
npm run typecheck
npm run preview
```

## Layout

```
src/
  components/          store, cart, dashboard, auth, profile, gigs, ui/
  App.tsx  main.tsx  index.css
supabase/              database schema and project files
public/                static assets (UPI QR, etc.)
```
