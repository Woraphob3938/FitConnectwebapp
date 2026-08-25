# FitConnect — PRODUCT.md

> Captured by Impeccable init. Source of truth: developer-approved facts
> recorded here; derive product decisions from this file.

## Overview

FitConnect is a mobile-first fitness trainer marketplace. It connects clients
with trusted personal trainers and supports the full journey: discover →
profile → verify credentials → compare → pricing → availability → chat →
book → pay → confirmation → review.

## Primary user

A client looking for a personal trainer: wants to find someone trustworthy,
compare options with confidence, understand pricing clearly, and book and pay
without friction. Mobile is the dominant context of use.

## Roles

- **Client / User** — browse, search, filter, favorite, chat, book, pay, review.
- **Trainer** — manage profile, certifications, specialties, availability,
  bookings, trainer content; chat with clients.
- **Admin** — manage users, verify trainers and certifications, manage reports
  and platform-level data.

## Differentiators

- Verified trainer credentials/certifications as a first-class trust signal.
- Integrated journey: discovery through payment in one product, not stitched flows.
- Thai-first UX: marketplace-grade information density inspired by the
  usability of Thai e-commerce platforms such as Advice — inspiration only,
  never a clone; FitConnect keeps its own branding.
- Brand feel: trustworthy, modern, clean, premium, friendly, fitness-oriented,
  fast. Green-and-white identity.

## Platform

Web. Responsive, mobile-first (360–430px primary targets); desktop and tablet
layouts intentionally designed, not scaled-down afterthoughts.

## Stack

- Next.js 16.x (App Router), React, TypeScript
- Tailwind CSS v4, shadcn/ui where appropriate
- Neon PostgreSQL, Neon Auth, Drizzle ORM where ORM functionality is needed
- Zod + React Hook Form for validation and forms
- Vercel deployment target

Recorded as approved by the developer during init.

## Durable constraints

- No SDG concepts, sustainability sections, or SDG branding unless explicitly requested.
- No fake functionality behind polished UI (no fake payments, bookings, reviews,
  certifications, availability, or chat messages).
- Authorization is enforced server-side; roles are never trusted from the client.
- Secrets never reach the client bundle or committed source.
- Thai language is first-class (Sarabun typography, readable at all sizes).
