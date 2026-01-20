# Routing Coding Standards

This document outlines the routing coding standards for the Lifting Diary application.

## Overview

This application uses Next.js App Router for routing. All application routes are organized under the `/dashboard` path, which serves as the authenticated area of the application.

## Route Structure

All user-facing routes must be nested under `/dashboard`:

```
src/app/
├── page.tsx                              # Landing page (public)
├── dashboard/
│   ├── page.tsx                          # Dashboard home
│   ├── workout/
│   │   ├── new/
│   │   │   └── page.tsx                  # Create new workout
│   │   └── [workoutId]/
│   │       └── page.tsx                  # View/edit workout
│   └── ...                               # Additional dashboard routes
```

### Route Patterns

| Route Pattern | Purpose |
|---------------|---------|
| `/` | Public landing page |
| `/dashboard` | Main dashboard (protected) |
| `/dashboard/workout/new` | Create new workout (protected) |
| `/dashboard/workout/[workoutId]` | View/edit specific workout (protected) |

## Route Protection

### Middleware-Based Protection

All `/dashboard` routes must be protected using Next.js middleware. Route protection is configured in `src/middleware.ts` using Clerk's `clerkMiddleware()` with route matchers.

```typescript
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isProtectedRoute = createRouteMatcher(["/dashboard(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
```

### Key Concepts

1. **`createRouteMatcher`**: Creates a function that checks if a request matches specified route patterns. Use glob patterns like `/dashboard(.*)` to match all sub-routes.

2. **`auth.protect()`**: Redirects unauthenticated users to the sign-in page. This is called within the middleware callback for protected routes.

3. **Matcher config**: The `config.matcher` ensures middleware runs on all routes except static files and Next.js internals.

## Adding New Routes

### Protected Routes (under /dashboard)

When adding new routes under `/dashboard`, they are automatically protected by the middleware. Simply create the route files:

```
src/app/dashboard/[new-feature]/page.tsx
```

No additional configuration needed - the middleware pattern `/dashboard(.*)` covers all sub-routes.

### Public Routes

Public routes should be placed outside the `/dashboard` directory:

```
src/app/about/page.tsx        # Public about page
src/app/pricing/page.tsx      # Public pricing page
```

If you need to protect additional routes outside `/dashboard`, update the `createRouteMatcher`:

```typescript
const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/settings(.*)",    // Additional protected area
  "/api/protected(.*)" // Protected API routes
]);
```

## Best Practices

### 1. Keep All Authenticated Features Under /dashboard

All features requiring authentication should be nested under `/dashboard`. This provides:
- Clear separation between public and private content
- Simplified middleware configuration
- Consistent URL structure for users

### 2. Use Dynamic Route Segments for Resources

```
/dashboard/workout/[workoutId]     # Single workout
/dashboard/exercise/[exerciseId]   # Single exercise
```

### 3. Use Nested Folders for Related Actions

```
/dashboard/workout/new             # Create
/dashboard/workout/[workoutId]     # View/Edit
/dashboard/workout/[workoutId]/log # Log workout
```

### 4. Never Duplicate Route Protection Logic

Route protection should only happen in middleware. Do not add redundant auth checks in page components for access control - the middleware handles this. Server components and actions should still validate `userId` for data access, but not for page-level protection.

### 5. Redirect After Authentication

Configure Clerk to redirect users to `/dashboard` after sign-in by setting environment variables:

```bash
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/dashboard
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/dashboard
```

## File Locations

| File | Purpose |
|------|---------|
| `src/middleware.ts` | Route protection configuration |
| `src/app/dashboard/` | All protected routes |
| `src/app/page.tsx` | Public landing page |

## Common Patterns

### Linking Between Dashboard Pages

```typescript
import Link from "next/link";

// Dashboard navigation
<Link href="/dashboard">Dashboard</Link>
<Link href="/dashboard/workout/new">New Workout</Link>
<Link href={`/dashboard/workout/${workoutId}`}>View Workout</Link>
```

### Programmatic Navigation

```typescript
import { useRouter } from "next/navigation";

const router = useRouter();
router.push("/dashboard");
router.push(`/dashboard/workout/${workoutId}`);
```

### Server-Side Redirects

```typescript
import { redirect } from "next/navigation";

// After creating a workout
redirect(`/dashboard/workout/${newWorkoutId}`);

// Return to dashboard
redirect("/dashboard");
```

## Resources

- [Next.js App Router Documentation](https://nextjs.org/docs/app)
- [Clerk Middleware Documentation](https://clerk.com/docs/references/nextjs/clerk-middleware)
- [Next.js Routing Patterns](https://nextjs.org/docs/app/building-your-application/routing)
