# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 16.1.1 application built with React 19, TypeScript, and Tailwind CSS v4. The project uses the Next.js App Router architecture.

## Coding Standards Documentation

**Important:** Before generating any code, refer to the relevant documentation files in `src/docs/` for coding standards and best practices:

| Document | Description |
|----------|-------------|
| [`src/docs/auth.md`](src/docs/auth.md) | Authentication standards using Clerk |
| [`src/docs/datamutations.md`](src/docs/datamutations.md) | Data mutation patterns and standards |
| [`src/docs/routing.md`](src/docs/routing.md) | Route protection and dashboard structure |

Always follow the patterns and guidelines defined in these documents when writing code related to their respective topics.

## Development Commands

```bash
# Start development server (runs on http://localhost:3000)
npm run dev

# Build production bundle
npm run build

# Start production server (must run build first)
npm start

# Run ESLint
npm run lint
```

## Tech Stack

- **Framework**: Next.js 16.1.1 (App Router)
- **React**: 19.2.3
- **TypeScript**: 5.x with strict mode enabled
- **Styling**: Tailwind CSS v4 with PostCSS
- **Fonts**: Geist Sans and Geist Mono via `next/font/google`
- **Linting**: ESLint 9 with Next.js TypeScript configuration
- **Authentication**: Clerk (`@clerk/nextjs`)

## Project Structure

```
app/
├── layout.tsx       # Root layout with font configuration and metadata
├── page.tsx         # Home page component
├── globals.css      # Global Tailwind styles
└── favicon.ico      # Site favicon

public/              # Static assets served from root
```

## Architecture Notes

### App Router (Next.js 13+)

- Uses the `app/` directory structure (not `pages/`)
- Server Components by default - add `'use client'` directive for client components
- File-based routing: `app/page.tsx` maps to `/`
- Layout nesting: `layout.tsx` wraps all child routes

### TypeScript Configuration

- Path alias `@/*` maps to project root (e.g., `@/app/components`)
- Strict mode enabled
- Target: ES2017
- Module resolution: bundler

### Styling

- Tailwind CSS v4 (latest major version with different plugin architecture)
- PostCSS configuration uses `@tailwindcss/postcss` plugin
- Dark mode supported via `dark:` prefix (class-based)
- Global styles in `app/globals.css`
- CSS variables for Geist fonts: `--font-geist-sans`, `--font-geist-mono`

### ESLint Setup

- Uses Next.js recommended configurations for TypeScript and Core Web Vitals
- ESLint 9 with new flat config format (`eslint.config.mjs`)
- Ignores: `.next/`, `out/`, `build/`, `next-env.d.ts`

## Key Patterns

### Font Loading

Fonts are configured in `layout.tsx` using `next/font/google`:
- Loaded at build time for optimal performance
- Exposed as CSS variables via `variable` property
- Applied to body element via className

### Image Optimization

Use Next.js `Image` component from `next/image` for automatic optimization, lazy loading, and responsive images.

### Metadata

Export a `metadata` object from page/layout files for SEO and document head configuration (see `app/layout.tsx`).

## Authentication with Clerk

This application uses Clerk for authentication and user management.

### Environment Variables

Store Clerk keys in `.env.local` (already gitignored):
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` - Client-side publishable key
- `CLERK_SECRET_KEY` - Server-side secret key

Get these from [Clerk Dashboard > API Keys](https://dashboard.clerk.com/last-active?path=api-keys).

### Middleware

`middleware.ts` at project root uses `clerkMiddleware()` from `@clerk/nextjs/server` to protect routes. The matcher configuration excludes static files and Next.js internals while running on all API routes.

### Components

- **ClerkProvider**: Wraps the entire app in `app/layout.tsx`
- **SignInButton / SignUpButton**: Pre-built buttons for authentication (shown when signed out)
- **UserButton**: User profile dropdown with account management (shown when signed in)
- **SignedIn / SignedOut**: Conditional rendering based on auth state

### Server-Side Auth

For server components and API routes, use:
```typescript
import { auth } from "@clerk/nextjs/server";

// In an async server component or API route
const { userId } = await auth();
```

### Important Notes

- Always import from `@clerk/nextjs` for client components
- Always import from `@clerk/nextjs/server` for server components and middleware
- Use `clerkMiddleware()` (not the deprecated `authMiddleware()`)
- Never commit real API keys to version control
