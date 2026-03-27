# Device Management SaaS — Implementation Plan

## Overview

Build a full-stack device management SaaS on the existing Next.js 16 + shadcn/ui scaffold. The app allows an admin to manage companies, users, and devices, with a dashboard for analytics. Backend uses Next.js API Routes (Node.js), PostgreSQL on Neon via Drizzle ORM, and simple JWT auth.

## User Review Required

> [!IMPORTANT]
> **Neon Database Credentials Needed**: I'll need your Neon PostgreSQL connection string (e.g. `postgresql://user:pass@host/db?sslmode=require`). Please provide this so I can configure the `.env` file. I'll create a `.env.example` with placeholders for now.

> [!IMPORTANT]
> **JWT Secret**: I'll generate a random JWT secret for local development. You can change it in `.env` before deploying.

> [!WARNING]
> **Admin Seed User**: I'll create a database seed script that inserts a default admin user (`admin@auttom.com` / `admin123`). You should change these credentials after first login.

## Architecture

```mermaid
graph TD
    subgraph Frontend ["Frontend (React + Next.js App Router)"]
        Login["Login Page"]
        Dashboard["Dashboard Page"]
        Companies["Companies Page"]
        Users["Users Page"]
        Devices["Devices Page"]
    end

    subgraph API ["API Routes (Next.js Route Handlers)"]
        AuthAPI["/api/auth/login"]
        CompanyAPI["/api/companies"]
        UserAPI["/api/users"]
        DeviceAPI["/api/devices"]
        DashAPI["/api/dashboard"]
    end

    subgraph DB ["PostgreSQL (Neon)"]
        AdminTable["admins"]
        CompanyTable["companies"]
        UserTable["users"]
        DeviceTable["devices"]
    end

    Frontend --> API
    API --> DB
```

## Database Schema

```mermaid
erDiagram
    admins {
        uuid id PK
        string email UK
        string password_hash
        string name
        timestamp created_at
    }
    companies {
        uuid id PK
        string name
        string industry
        timestamp created_at
    }
    users {
        uuid id PK
        string name
        string email UK
        uuid company_id FK
        timestamp created_at
    }
    devices {
        uuid id PK
        string name
        string serial_number UK
        string type
        boolean is_authorized
        uuid company_id FK
        timestamp created_at
    }

    companies ||--o{ users : "has many"
    companies ||--o{ devices : "has many"
```

## Proposed Changes

### 1. Dependencies Installation

Install required packages:
- **Backend/ORM**: `drizzle-orm`, `@neondatabase/serverless`, `drizzle-kit`
- **Auth**: `jsonwebtoken`, `bcryptjs`, `@types/jsonwebtoken`, `@types/bcryptjs`
- **Forms**: `react-hook-form`, `@hookform/resolvers`, `zod`
- **UI Components**: Additional shadcn components (`table`, `badge`, `dialog`, `select`, `tabs`, `chart`, `pagination`, `sonner`)
- **Charts**: `recharts` (comes with shadcn chart component)

---

### 2. Database Layer (`db/`)

#### [NEW] [db/schema.ts](file:///c:/Users/geral/Downloads/Internship/device-management-saas/db/schema.ts)
Drizzle ORM schema defining 4 tables: `admins`, `companies`, `users`, `devices` with proper relations, UUIDs, and timestamps.

#### [NEW] [db/index.ts](file:///c:/Users/geral/Downloads/Internship/device-management-saas/db/index.ts)
Database connection using `@neondatabase/serverless` with Drizzle adapter.

#### [NEW] [db/seed.ts](file:///c:/Users/geral/Downloads/Internship/device-management-saas/db/seed.ts)
Seed script that creates a default admin user and sample data (3 companies, users, devices).

#### [NEW] [drizzle.config.ts](file:///c:/Users/geral/Downloads/Internship/device-management-saas/drizzle.config.ts)
Drizzle Kit config for migrations.

#### [NEW] [.env.example](file:///c:/Users/geral/Downloads/Internship/device-management-saas/.env.example)
Environment variable template with `DATABASE_URL` and `JWT_SECRET`.

---

### 3. Auth & Middleware (`lib/`)

#### [NEW] [lib/auth.ts](file:///c:/Users/geral/Downloads/Internship/device-management-saas/lib/auth.ts)
JWT utilities: `signToken(payload)`, `verifyToken(token)`, `hashPassword(pw)`, `comparePassword(pw, hash)`.

#### [NEW] [middleware.ts](file:///c:/Users/geral/Downloads/Internship/device-management-saas/middleware.ts)
Next.js middleware that protects all routes except `/login` and `/api/auth/*`. Redirects unauthenticated users to login.

#### [NEW] [lib/api-auth.ts](file:///c:/Users/geral/Downloads/Internship/device-management-saas/lib/api-auth.ts)
Server-side helper to verify JWT from cookies in API Route Handlers.

#### [NEW] [lib/validations.ts](file:///c:/Users/geral/Downloads/Internship/device-management-saas/lib/validations.ts)
Zod schemas for all form inputs (login, company, user, device).

---

### 4. API Routes (`app/api/`)

#### [NEW] [app/api/auth/login/route.ts](file:///c:/Users/geral/Downloads/Internship/device-management-saas/app/api/auth/login/route.ts)
`POST` — Validates credentials, returns JWT in httpOnly cookie.

#### [NEW] [app/api/auth/logout/route.ts](file:///c:/Users/geral/Downloads/Internship/device-management-saas/app/api/auth/logout/route.ts)
`POST` — Clears auth cookie.

#### [NEW] [app/api/auth/me/route.ts](file:///c:/Users/geral/Downloads/Internship/device-management-saas/app/api/auth/me/route.ts)
`GET` — Returns current admin user info (for sidebar/nav display).

#### [NEW] [app/api/companies/route.ts](file:///c:/Users/geral/Downloads/Internship/device-management-saas/app/api/companies/route.ts)
`GET` — List all companies (with pagination, search). `POST` — Create company.

#### [NEW] [app/api/companies/[id]/route.ts](file:///c:/Users/geral/Downloads/Internship/device-management-saas/app/api/companies/[id]/route.ts)
`GET` — Single company. `PUT` — Update. `DELETE` — Delete company.

#### [NEW] [app/api/users/route.ts](file:///c:/Users/geral/Downloads/Internship/device-management-saas/app/api/users/route.ts)
`GET` — List users (filterable by company, paginated). `POST` — Create user.

#### [NEW] [app/api/users/[id]/route.ts](file:///c:/Users/geral/Downloads/Internship/device-management-saas/app/api/users/[id]/route.ts)
`GET`, `PUT`, `DELETE` for single user.

#### [NEW] [app/api/devices/route.ts](file:///c:/Users/geral/Downloads/Internship/device-management-saas/app/api/devices/route.ts)
`GET` — List devices (filterable by company, authorization status, search by serial number, paginated). `POST` — Create device.

#### [NEW] [app/api/devices/[id]/route.ts](file:///c:/Users/geral/Downloads/Internship/device-management-saas/app/api/devices/[id]/route.ts)
`GET`, `PUT`, `DELETE` for single device. `PUT` also handles toggling `is_authorized`.

#### [NEW] [app/api/dashboard/route.ts](file:///c:/Users/geral/Downloads/Internship/device-management-saas/app/api/dashboard/route.ts)
`GET` — Returns aggregated stats: total devices, unauthorized count, devices per company, recent activity.

---

### 5. Frontend Pages

#### [MODIFY] [app/page.tsx](file:///c:/Users/geral/Downloads/Internship/device-management-saas/app/page.tsx)
Redirect `/` to `/dashboard`.

#### [NEW] [app/(dashboard)/layout.tsx](file:///c:/Users/geral/Downloads/Internship/device-management-saas/app/(dashboard)/layout.tsx)
Dashboard layout with sidebar + header (reuses existing sidebar structure, but rewired for real nav).

#### [NEW] [app/(dashboard)/dashboard/page.tsx](file:///c:/Users/geral/Downloads/Internship/device-management-saas/app/(dashboard)/dashboard/page.tsx)
**Dashboard page** with:
- 4 stat cards (Total Devices, Unauthorized, Total Companies, Total Users)
- Bar chart: Devices per Company
- Pie chart: Authorized vs Unauthorized
- Recent activity table

#### [NEW] [app/(dashboard)/companies/page.tsx](file:///c:/Users/geral/Downloads/Internship/device-management-saas/app/(dashboard)/companies/page.tsx)
**Companies management page** with:
- Data table with search, pagination
- "Add Company" dialog with form (React Hook Form + Zod)
- Edit / Delete actions per row

#### [NEW] [app/(dashboard)/users/page.tsx](file:///c:/Users/geral/Downloads/Internship/device-management-saas/app/(dashboard)/users/page.tsx)
**Users management page** with:
- Data table with company filter, search, pagination
- "Add User" dialog with company selector
- Edit / Delete actions

#### [NEW] [app/(dashboard)/devices/page.tsx](file:///c:/Users/geral/Downloads/Internship/device-management-saas/app/(dashboard)/devices/page.tsx)
**Devices management page** with:
- Data table with company filter, authorization status filter, **serial number search**, pagination
- "Add Device" dialog with company selector, serial number, type
- Toggle authorized/unauthorized (badge + switch)
- Edit / Delete actions

---

### 6. Shared Components

#### [MODIFY] [components/app-sidebar.tsx](file:///c:/Users/geral/Downloads/Internship/device-management-saas/components/app-sidebar.tsx)
Rewire with real navigation: Dashboard, Companies, Users, Devices. Show logged-in admin name.

#### [MODIFY] [components/login-form.tsx](file:///c:/Users/geral/Downloads/Internship/device-management-saas/components/login-form.tsx)
Wire up to `react-hook-form` + Zod + actual API call to `/api/auth/login`. Remove OAuth buttons (not needed). Add loading/error state.

#### [NEW] [components/data-table.tsx](file:///c:/Users/geral/Downloads/Internship/device-management-saas/components/data-table.tsx)
Reusable data table component with built-in pagination, search, and column definitions.

#### [NEW] [components/stat-card.tsx](file:///c:/Users/geral/Downloads/Internship/device-management-saas/components/stat-card.tsx)
Dashboard stat card with icon, label, value, and trend indicator.

#### [NEW] [components/company-form.tsx](file:///c:/Users/geral/Downloads/Internship/device-management-saas/components/company-form.tsx)
React Hook Form + Zod form for creating/editing companies.

#### [NEW] [components/user-form.tsx](file:///c:/Users/geral/Downloads/Internship/device-management-saas/components/user-form.tsx)
React Hook Form + Zod form for creating/editing users (with company select).

#### [NEW] [components/device-form.tsx](file:///c:/Users/geral/Downloads/Internship/device-management-saas/components/device-form.tsx)
React Hook Form + Zod form for creating/editing devices (with company select, serial number).

#### [NEW] [lib/api-client.ts](file:///c:/Users/geral/Downloads/Internship/device-management-saas/lib/api-client.ts)
Type-safe fetch wrapper for calling API routes from the frontend.

#### [NEW] [lib/types.ts](file:///c:/Users/geral/Downloads/Internship/device-management-saas/lib/types.ts)
Shared TypeScript types for Company, User, Device, DashboardStats, API responses.

---

### 7. Config Updates

#### [MODIFY] [app/layout.tsx](file:///c:/Users/geral/Downloads/Internship/device-management-saas/app/layout.tsx)
Add `<Toaster />` from sonner for toast notifications.

#### [MODIFY] [.gitignore](file:///c:/Users/geral/Downloads/Internship/device-management-saas/.gitignore)
Add `.env` and `drizzle/` output folder.

---

## Bonus Features Implementation

| Feature | Implementation |
|---------|---------------|
| **Filtering** | Company filter dropdown + authorization status filter on devices page; company filter on users page |
| **Pagination** | All list endpoints accept `page` + `limit` query params; frontend uses shadcn Pagination component |
| **Search by Serial Number** | Devices endpoint accepts `search` query param using `ILIKE` pattern matching; search input on devices page with debounce |

## Open Questions

> [!IMPORTANT]
> 1. **Neon Database URL**: Please provide your Neon PostgreSQL connection string so I can set up the `.env` file. The format is: `postgresql://username:password@host.neon.tech/dbname?sslmode=require`

> [!NOTE]
> 2. **Branding**: The sidebar currently shows "Auttom" as the brand name. Should I keep this, or use a different name?

> [!NOTE]
> 3. **Device Types**: Should I predefine device types (e.g., Sensor, Gateway, Controller, Camera) or allow free-text input?

## Verification Plan

### Automated Tests
1. Run `npx drizzle-kit push` to verify schema pushes cleanly to Neon
2. Run seed script to verify sample data inserts correctly
3. Run `npm run build` to verify no TypeScript errors
4. Run `npm run lint` to verify no lint issues

### Manual Verification
1. **Login flow**: Navigate to `/login`, enter admin credentials, verify redirect to dashboard
2. **Dashboard**: Verify stat cards show correct counts, charts render properly
3. **CRUD Companies**: Create, edit, delete a company
4. **CRUD Users**: Create user under a company, verify company filter works
5. **CRUD Devices**: Create device with serial number, toggle authorization, verify filters and search
6. **Pagination**: Add enough records to verify pagination works (seed script creates sample data)
7. **Auth protection**: Verify unauthenticated requests redirect to login
