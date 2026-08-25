---
name: FitConnect
description: Mobile-first fitness trainer marketplace — trustworthy, green-and-white, Thai-first
colors:
  brand: "#15803D"
  brand-bright: "#16A34A"
  brand-soft: "#22C55E"
  brand-tint: "#F0FDF4"
  brand-tint-soft: "#F7FDF9"
  background: "#FFFFFF"
  surface-muted: "#F8FAFC"
  line: "#E2E8F0"
  ink: "#111827"
  ink-muted: "#64748B"
  danger: "#DC2626"
  warning: "#D97706"
  success: "#16A34A"
typography:
  display:
    fontFamily: "Sarabun, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem / clamp up to 3rem on desktop"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Sarabun, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
rounded:
  md: "6px"
  lg: "8px"
  xl: "12px"
  pill: "9999px"
components:
  button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "#FFFFFF"
    rounded: "{rounded.lg}"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.brand-bright}"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    height: "44px"
  card:
    backgroundColor: "{colors.background}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    height: "44px"
---

## Overview

FitConnect's visual world is a clean commercial marketplace: white surfaces,
green reserved for meaning. The system lives as CSS-first Tailwind v4 tokens in
`app/globals.css`; components consume token utilities (`bg-brand`, `text-ink`)
and never raw hex values.

## Colors

**The Green-Means-Go Rule.** Green (#15803D family) marks primary CTAs, active
states, success, selected filters, and brand identity — nothing else. Most
surfaces stay white (#FFFFFF) or very light neutral (#F8FAFC).

- **Brand**: `brand` (#15803D) for primary actions and identity; `brand-bright`
  (#16A34A) for hover/success states; `brand-soft` (#22C55E) sparingly as accent.
- **Tints**: `brand-tint` (#F0FDF4) / `brand-tint-soft` (#F7FDF9) for selected
  states, highlights, and soft backgrounds — not for large content areas.
- **Neutrals**: text uses `ink` (#111827) primary and `ink-muted` (#64748B)
  secondary; borders use `line` (#E2E8F0).
- **States**: `danger` (#DC2626), `warning` (#D97706), `success` (#16A34A).

## Typography

Sarabun throughout (loaded via `next/font`, Thai + Latin subsets) — Thai is a
first-class language and must never render smaller than comfortably readable.
Hierarchy: confident large H1 (bold, tight tracking), strong H2 section
headings, H3 card headings (semibold), comfortable body, muted supporting
metadata. Never sacrifice readability to fit more content.

## Layout

Mobile-first reflow, not shrink-to-fit. Content sits in a max-width container
(1152px) with responsive gutters (16px mobile → 32px desktop). On mobile,
filters become bottom sheets/dialogs, sidebars become drawers, dense tables
become cards, and primary CTAs stay within easy thumb reach.

## Elevation & Depth

Flat by default. Cards carry a single subtle shadow (`shadow-sm`) plus a
1px neutral border; no layered shadows, glows, or glassmorphism.

## Shapes

Gently curved, consistent language: inputs and buttons 8px radius, cards 12px,
badges fully pill-shaped (9999px). Avoid excessive rounding.

## Components

Foundational primitives live in `components/ui/`: Button (primary/outline/
ghost/danger × sm/md/lg), Input, Label, Card (+Header/Title/Content/Footer),
Badge (brand/outline/tint), Avatar (image with initials fallback),
Skeleton, Container. Touch targets stay ≥36px tall; interactive elements show
visible green focus rings.

## Do's and Don'ts

- **The Real-Product Rule.** The interface must feel like a real commercial
  product — no generic AI-dashboard aesthetic, no decorative gradients, no
  dark cyberpunk styling, no visual noise.
- **The Token Rule.** Colors come from the token layer only; scattering raw
  hex values in components is a defect.
- **The Honest-State Rule.** Loading (Skeleton), empty, and error states are
  designed per surface; a polished fake state is worse than an honest one.
