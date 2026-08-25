# FitConnect

A mobile-first fitness trainer marketplace connecting clients with trusted
personal trainers — discovery, profiles, certifications, reviews, availability,
chat, booking, and payments.

## Stack

- [Next.js](https://nextjs.org) (App Router) · React · TypeScript
- Tailwind CSS v4 (CSS-first design tokens in `app/globals.css`)
- Neon PostgreSQL (+ Drizzle ORM, added in a later phase)
- Vercel deployment target

## Getting Started

```bash
npm install
cp .env.example .env.local   # fill in real values (never commit this file)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |

## Project Rules

Development is governed by `.clinerules` (master rules) and `AGENTS.md`
(agent context). Read them before making changes.
