# FitConnect — Agent Context

## Product

FitConnect is a mobile-first fitness trainer marketplace.

## Primary Goal

Connect clients with trusted personal trainers and support:

- trainer discovery
- trainer profiles
- certifications
- reviews
- availability
- chat
- booking
- payment
- notifications

## Stack

- Next.js 16.x
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Neon PostgreSQL
- Neon Auth
- Drizzle ORM
- Zod
- React Hook Form
- TanStack Query where appropriate
- Zustand where appropriate
- Playwright
- Vitest
- Vercel

## AI Development

- OX Alpha
- Cline
- Neon MCP
- Impeccable Skill
- Playwright MCP when available

## Design

FitConnect uses a green-and-white visual identity.

Primary:
#15803D

Secondary:
#16A34A

Light:
#F0FDF4

The UX is inspired by the usability and information architecture
of Thai e-commerce marketplaces such as Advice.

It must NOT clone Advice.

FitConnect must maintain its own branding.

## Responsive Strategy

Mobile-first.

Desktop and tablet layouts must be intentionally designed,
not merely scaled versions of desktop.

## Important Principle

Inspect the repository before making changes.

Use current official documentation for rapidly changing technologies.

Never invent APIs or use deprecated patterns from memory.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->