# Authentication Coding Standards

This document outlines the authentication coding standards for the Lifting Diary application.

## Overview

This application uses [Clerk](https://clerk.com) for authentication and user management. Clerk provides a complete authentication solution including sign-up, sign-in, user profiles, and session management.

## Environment Variables

Store Clerk keys in `.env.local` (gitignored):

```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

Get these from [Clerk Dashboard > API Keys](https://dashboard.clerk.com/last-active?path=api-keys).

**Never commit real API keys to version control.**

## Import Guidelines

### Client Components

```typescript
import {
  ClerkProvider,
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";
```

### Server Components & Server Actions

```typescript
import { auth } from "@clerk/nextjs/server";
```

### Middleware

```typescript
import { clerkMiddleware } from "@clerk/nextjs/server";
```

## Middleware Configuration

The middleware is configured in `src/middleware.ts` and uses `clerkMiddleware()`:

```typescript
import { clerkMiddleware } from "@clerk/nextjs/server";

export default clerkMiddleware();

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
```

**Important:** Use `clerkMiddleware()`, not the deprecated `authMiddleware()`.

## ClerkProvider Setup

The `ClerkProvider` must wrap the entire application in the root layout (`src/app/layout.tsx`):

```typescript
import { ClerkProvider } from "@clerk/nextjs";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  );
}
```

## Conditional Rendering Based on Auth State

Use `SignedIn` and `SignedOut` components for conditional rendering:

```typescript
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";

function Header() {
  return (
    <header>
      <SignedOut>
        <SignInButton mode="modal" />
      </SignedOut>
      <SignedIn>
        <UserButton />
      </SignedIn>
    </header>
  );
}
```

### Available Components

| Component | Purpose |
|-----------|---------|
| `SignedIn` | Renders children only when user is signed in |
| `SignedOut` | Renders children only when user is signed out |
| `SignInButton` | Button that triggers sign-in flow |
| `SignUpButton` | Button that triggers sign-up flow |
| `UserButton` | User avatar with profile dropdown |

### Button Modes

Both `SignInButton` and `SignUpButton` support a `mode` prop:
- `mode="modal"` - Opens auth flow in a modal (recommended for better UX)
- `mode="redirect"` - Redirects to Clerk-hosted pages

## Server-Side Authentication

### In Server Actions

Always authenticate users in server actions before accessing user-specific data:

```typescript
"use server";

import { auth } from "@clerk/nextjs/server";

export async function getUserData() {
  const { userId } = await auth();

  if (!userId) {
    // Handle unauthenticated user
    return [];
  }

  // Proceed with authenticated logic using userId
  const data = await db.query.users.findFirst({
    where: eq(users.id, userId),
  });

  return data;
}
```

### In Server Components

```typescript
import { auth } from "@clerk/nextjs/server";

export default async function ProtectedPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  return <div>Protected content for user {userId}</div>;
}
```

### In API Routes

```typescript
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Handle authenticated request
}
```

## Best Practices

### 1. Always Validate Authentication Server-Side

Never trust client-side auth state for sensitive operations. Always verify authentication in server actions, API routes, and server components that access protected data.

### 2. Return Early for Unauthenticated Users

```typescript
const { userId } = await auth();

if (!userId) {
  return []; // or throw, redirect, etc.
}
```

### 3. Use userId for Database Queries

The `userId` from Clerk is a stable identifier. Use it to associate user data in your database:

```typescript
const userWorkouts = await db
  .select()
  .from(workouts)
  .where(eq(workouts.userId, userId));
```

### 4. Keep Auth UI Consistent

Place auth-related UI (sign-in/sign-up buttons, user button) in a consistent location, typically the header/navbar in the root layout.

### 5. Handle Loading States

Clerk components handle their own loading states, but for custom auth-dependent UI, consider using Clerk's `useAuth()` hook:

```typescript
"use client";

import { useAuth } from "@clerk/nextjs";

function CustomComponent() {
  const { isLoaded, userId } = useAuth();

  if (!isLoaded) {
    return <LoadingSpinner />;
  }

  // Render based on auth state
}
```

## File Locations

| File | Purpose |
|------|---------|
| `src/middleware.ts` | Route protection configuration |
| `src/app/layout.tsx` | ClerkProvider and global auth UI |
| `src/app/*/actions.ts` | Server actions with auth checks |

## Resources

- [Clerk Documentation](https://clerk.com/docs)
- [Clerk Next.js Quickstart](https://clerk.com/docs/quickstarts/nextjs)
- [Clerk Components Reference](https://clerk.com/docs/components/overview)
