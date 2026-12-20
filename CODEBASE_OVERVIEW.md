# Niki's Analytics: how it works

A read-only revenue dashboard for **Luxarna Hotel & Spa**. It holds no data of its own: every number comes from one JSON endpoint on the hotel website's server. There are two codebases:

| | Path | Role |
|---|---|---|
| **Dashboard** (this repo) | `Desktop\NIKI'S ANALYTICS` | React 19 + TypeScript + Vite SPA. Logs in, fetches analytics, draws charts (Recharts). |
| **Hotel website + API** | `Desktop\LuxarnaHotel\LuxarnaHotelSpa` | Express server + React client, deployed at `https://www.luxarnahotel.com` (Render). Owns the data, stored in **Supabase** (Postgres). |

## 1. How data gets into the system (hotel website side)

Everything lives in two Supabase tables, read and written by `server/storage.ts` through the Supabase service key (env `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`).

**`bookings`**: room stays (`roomId`, `guestName`, `checkIn`, `checkOut`, `nightlyRate`). Created three ways:
1. **Online guest booking**: the guest pays on the website through **Paystack**. Then `POST /api/verify-payment` checks the transaction with Paystack's API on the server (`server/payments.ts`) and creates the booking.
2. **Manual entry by an admin**: `POST /api/bookings` from the admin page (`client/src/pages/Admin.tsx`).
3. **Spreadsheet import**: an admin uploads an `.xlsx` in `Admin.tsx`, which is parsed in the browser with the `xlsx` library and sent to `POST /api/bookings/import` (max 5,000 rows, duplicates skipped).

**`department_sales`**: restaurant and bar sales (`department` = `"kitchen"` or `"bar"`, plus `saleDate`, `description` (the menu item or drink), `quantity`, `unitAmount`, `total`, `paymentMethod`, `staffName`, `roomReference`). They are entered by staff, never collected automatically:
- one at a time: `POST /api/department-sales`
- spreadsheet import: `client/src/pages/RestaurantReports.tsx` and `BarReports.tsx` parse `.xlsx` files and send them to `POST /api/department-sales/import`.
- "restaurant" is normalized to `"kitchen"`.

All of these write routes require an admin **session cookie** (`requireAdmin`, from logging in at `POST /api/admin/login` on the website itself).

**Spa:** there is no data source yet. `spaRevenue` is always `0`.

**Rooms:** 9 rooms in total, defined in code in `server/routes.ts`: King Suite ×1 (₦50,000/night), Queen Suite ×1 (₦40,000), Deluxe Room ×6 (₦30,000), Standard Room ×1 (₦25,000). Occupancy is calculated against `TOTAL_ROOMS = 9` in `server/analytics/occupancy.ts`.

## 2. How the numbers are calculated (server side)

`GET /api/analytics?start=YYYY-MM-DD&end=YYYY-MM-DD` (`server/routes.ts`, about line 482) does all the analytics work. On each request it:
1. loads **all** bookings and department sales from Supabase,
2. filters them to the date range (the default is the current calendar month),
3. calculates:
   - **Lodging revenue** = Σ nights × nightlyRate (`server/analytics/revenue.ts`; nights are at least 1)
   - **Occupancy %** = occupied room-nights ÷ (9 × days in the period) × 100
   - **ADR** (average daily rate), **RevPAR** (revenue per available room-night), total bookings, unique guests, room-nights
   - **Kitchen and bar revenue** = Σ `total` of each department's sales; menu items and drinks are grouped case-insensitively by `description`
   - per-room-type stats (monthly and yearly bookings, revenue, occupancy) and leaders (most booked, highest revenue, and so on)
4. returns JSON shaped like this:

```jsonc
{
  "period": { "start": "...", "end": "..." },
  "totalRevenue": 0, "lodgingRevenue": 0, "kitchenRevenue": 0, "barRevenue": 0, "spaRevenue": 0,
  "totalBookings": 0, "uniqueGuests": 0, "totalRoomNights": 0,
  "occupancyRate": 0, "averageDailyRate": 0, "revPAR": 0,
  "revenueSources": { "lodging", "kitchen", "bar", "spa", "total" },
  "roomStats": [ /* per room type */ ],
  "roomStatsSummary": { "mostBookedRoom", "highestRevenueRoom", "highestOccupancyRoom", "leastBookedRoom" },
  "kitchenAnalytics": { /* totals, menuItemStats, topSellingItems, topRevenueItems, dailyPerformance, leaders */ },
  "barAnalytics":     { /* totals, drinkStats, topSellingDrinks, topRevenueDrinks, dailyPerformance, leaders */ }
}
```
The TypeScript types for this response are in the dashboard at `src/context/AnalyticsContext.tsx` (`AnalyticsData`, `KitchenAnalytics`, `BarAnalytics`, `RoomStat`).

## 3. Authentication between dashboard and server

The dashboard runs on a different origin from the hotel site, so it **cannot** use the admin cookie. Instead it uses a short-lived Bearer token:

1. The user types the admin password on the dashboard's login screen (`src/pages/Login.tsx`).
2. `src/api/auth.ts` sends `POST https://www.luxarnahotel.com/api/admin/token` with `{ password }`.
3. The server (`server/auth.ts`) checks the password against env `ADMIN_PASSWORD`. Failed attempts are rate-limited to 5 per 15 minutes per IP (the server answers 429 after that). On success it returns `{ token, tokenType: "Bearer", expiresAt (Unix seconds), scope: "analytics:read" }`. The token is HMAC-signed with `SESSION_SECRET` and **valid for 15 minutes**, for reading analytics only.
4. The dashboard keeps the token **in React memory only** (`src/context/AuthContext.tsx`), never in localStorage or cookies. When it expires, or when any request returns 401, the user is sent back to login with "Session expired".
5. Every analytics call sends `Authorization: Bearer <token>`. The server's `requireAnalyticsAccess` accepts either that token or an admin cookie.
6. CORS: the server allows `localhost:5173`, the luxarnahotel.com origins, and anything in env `REVENUE_DASHBOARD_ORIGINS`.

> **Deployment status (Dec 2026):** `server/auth.ts` and the related changes in the server repo are **not yet committed or deployed**. Until they are, production answers `/api/admin/token` with the site's `index.html` (status 200), and dashboard login fails with "The server returned a web page instead of a login response."

## 4. The dashboard (this repo)

**Startup chain:** `main.tsx` → `AuthProvider` → `AuthGate.tsx`. With no token it shows `Login`. With a token it mounts `AnalyticsProvider` → `App`.

**Data loading: `src/context/AnalyticsContext.tsx`** (the core file). After login it calls `/api/analytics` many times, in parallel:
- **3 equal month-to-date periods** for comparisons (for example on Aug 6: Aug 1–6, Jul 1–6, Jun 1–6) → `currentPeriod`, `previousPeriod`, `olderPeriod`
- **every month of the current year**: full months for past months, month-to-date for the current one → `monthlyRevenue`, `monthlyLodgingRevenue` (charts) and `reportPeriods` (the Reports dropdown, newest first)
- it **refreshes every 60 seconds**.

Components read this through `useAnalytics()`. No component calls the API directly.

**Endpoint configuration:** `src/config.ts`. `VITE_ANALYTICS_API_URL` sets the API address (see `.env.example`); the token URL is derived from the same host.

**Navigation:** `App.tsx` switches pages with local state (no URL routing), driven by `components/Sidebar.tsx`:

| Page | File | Shows |
|---|---|---|
| Overview | `pages/Dashboard.tsx` | `HeroOverview`, `ExecutiveSummary`, `BusinessHealth`, `BusinessInsights`, `RevenueSources`, `RevenueChart`, `BusinessTimeline`, `Opportunities`, `TomorrowsOutlook` |
| Lodging | `pages/Lodging.tsx` | `components/lodging/*`: occupancy, room performance, booking trends, revenue trend |
| Kitchen | `pages/Kitchen.tsx` | `kitchenAnalytics`: top items, daily performance, menu-item search |
| Bar | `pages/Bar.tsx` | `barAnalytics`: top drinks, daily performance |
| Reports | `pages/Reports.tsx` | month picker over `reportPeriods`, all departments |
| Settings | placeholder | "still being developed" |

Most "insight" components (`ExecutiveSummary`, `BusinessHealth`, `Opportunities`, and so on) work out their text and comparisons **in the browser** from `currentPeriod` and `previousPeriod`. `TomorrowsOutlook` does not use API data.

## 5. Things to know before changing code

- **The dashboard is read-only.** To change a number's definition, edit `server/routes.ts` or `server/analytics/*` in the hotel repo, not the dashboard.
- Adding a metric means updating **both** sides: the `res.json({...})` in `/api/analytics` and the `AnalyticsData` type in `AnalyticsContext.tsx`.
- `/api/analytics` loads the full tables on every call, and the dashboard makes about 15 calls per load, repeated every minute. That is fine at this size but won't scale far.
- Dates are handled in the server's local time; sales use `saleDate` (`YYYY-MM-DD`).
- Unused dependencies in `package.json`: `@supabase/supabase-js`, `react-router-dom`, `wouter`, `xlsx`, `date-fns`. The dashboard does **not** talk to Supabase directly.
- Commands: `npm run dev` (Vite on :5173), `npm run build`, `npm run lint`.
- Never log or store the password or token. Server request logs deliberately leave out response bodies.
