# Merge Walkthrough — Admin Dashboard

## Overview

The standalone admin dashboard from `mon-site-admin` has been merged into the root Next.js project, exposing the admin interface at `/admin`.

## What Changed

### New Routes

| Route | Description |
|-------|-------------|
| `/admin/login` | Admin login page (email/password via Supabase Auth) |
| `/admin` | Dashboard with stats from Supabase |
| `/admin/rooms` | CRUD for hotel rooms |
| `/admin/bungalows` | CRUD for bungalows |
| `/admin/restaurant` | CRUD for menu items |
| `/admin/gallery` | CRUD for gallery photos |
| `/admin/news` | CRUD for news articles |
| `/admin/contact` | Edit contact info |

### File Structure Added

```
src/
├── app/admin/
│   ├── admin.css           # Admin-specific styles
│   ├── layout.tsx          # Admin shell (sidebar + header)
│   ├── page.tsx            # Dashboard
│   ├── loading.tsx         # Loading skeleton
│   ├── error.tsx           # Error boundary
│   ├── login/page.tsx      # Login page
│   ├── bungalows/page.tsx
│   ├── contact/page.tsx
│   ├── gallery/page.tsx
│   ├── news/page.tsx
│   ├── restaurant/page.tsx
│   └── rooms/page.tsx
├── components/ui/
│   ├── EmptyState.tsx
│   ├── ImageUpload.tsx
│   ├── PageHeader.tsx
│   ├── Spinner.tsx
│   └── Toast.tsx
├── hooks/
│   └── useUser.ts
├── lib/
│   ├── types.ts
│   ├── utils.ts
│   └── supabase/
│       ├── client.ts       # Browser Supabase client (SSR)
│       └── server.ts       # Server Supabase client (SSR)
└── middleware.ts            # Auth middleware
```

### Dependencies Added

- `@supabase/ssr` — Supabase SSR auth
- `typescript`, `@types/node`, `@types/react`, `@types/react-dom` — TypeScript support
- `eslint`, `eslint-config-next` — Linting

### Config Files Created/Modified

- `next.config.mjs` — Added `images.remotePatterns` for Supabase storage
- `tsconfig.json` — TypeScript config with `@/*` path alias
- `eslint.config.mjs` — ESLint with Next.js web vitals + TypeScript rules
- `.gitignore` — Standard Next.js ignores
- `.env.example` — Env vars template
- `schema.sql` — Database schema reference

### Key Redirect Changes

- Login page moved from `/` to `/admin/login`
- Admin layout redirects unauthenticated users to `/admin/login`
- Auth middleware protects all `/admin/*` routes except `/admin/login`
- Logout redirects to `/admin/login`

## Verification

1. Run `npm run dev` and visit `/admin/login`
2. Log in with Supabase credentials
3. Test each CRUD page at `/admin/rooms`, `/admin/bungalows`, etc.
4. Verify public site at `/` is unchanged
5. Run `npm run build` to confirm production build
