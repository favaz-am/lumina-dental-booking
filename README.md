# Lumina Dental Care — Local Service Booking & Appointment Platform

A full-stack, SEO-ready appointment booking platform and clinic management dashboard built for local service businesses (demo niche: Dental Clinic).

## Key Features

### Patient Experience (Zero Login)
- **SEO-First Architecture:** Dynamic `/services/[slug]` treatment pages, `Dentist` + `MedicalProcedure` + `BreadcrumbList` JSON-LD structured data, auto-generated OpenGraph preview image, `robots.txt`, and MongoDB-backed `/sitemap.xml`.
- **Smart Slot-Availability Engine:** Calculates real-time open slots in `Asia/Kolkata` timezone based on variable treatment durations, clinic lunch breaks, blocked holiday dates, and active bookings.
- **Double-Booking Guard:** Server-side overlap validation (`409 Conflict`) prevents race-condition double bookings and auto-refreshes slots.
- **Instant WhatsApp Confirmation:** Generates a unique Booking ID (`LUM-XXXXX`) and a pre-filled `wa.me` confirmation link with zero monthly API fees.

### Clinic Admin Dashboard (Protected)
- **JWT HTTP-Only Cookie Auth:** Secured with `jose`, `bcryptjs`, and Next.js 16 `proxy.ts` route protection, plus a **1-Click Demo Admin Login** button for instant previews.
- **Appointments Console:** Filter by status (`PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`), search by Booking ID/patient/phone, update statuses in one click, and launch pre-filled patient WhatsApp updates.
- **Treatment CRUD:** Create, edit, hide/show, and delete treatments with automatic SEO slug generation.
- **Clinic Hours & Holidays:** Manage weekly open/close hours, lunch breaks, slot intervals, WhatsApp number, and blocked dates with immediate effect on live booking slots.

## Tech Stack
- **Framework:** Next.js 16 (App Router) + TypeScript + Tailwind CSS
- **Database:** MongoDB Atlas + Mongoose
- **Validation:** Zod
- **Authentication:** `jose` (HS256 JWT in HTTP-only cookies) + `bcryptjs`
- **Deployment:** Vercel

## Local Setup

1. Install dependencies:
   ```bash
   npm install