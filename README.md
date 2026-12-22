# CaterPro — Client (Frontend)

Frontend web application for **CaterPro**, a modern Catering Service Management Platform featuring transparent fixed-price menus, real-time event status tracking, and **Pay After Service Completion**.

## Live URL
- Website: `https://YOUR_CLIENT_VERCEL_URL` (not verified; replace only after confirming deployment)

## Key Features
- Responsive Light & Dark theme (Forest Green `#173F35` & Champagne Gold `#C49A55`)
- Public package catalog with backend-driven search, filter, sort, and pagination
- Dedicated Role Dashboards for **Customer**, **Catering Manager**, and **Admin**
- Embedded Menu Item Builder inside Manager Package Creation/Edit
- Interactive analytics charts powered by Recharts
- Integrated **CaterPro Assistant** AI chat widget
- Smooth animations with Framer Motion and toast notifications with Sonner

## Tech Stack & Core Packages
- Next.js (App Router), TypeScript, Tailwind CSS v4
- ShadCN UI, Lucide React
- BetterAuth Client
- Recharts, Framer Motion (`motion`), Sonner

## Run Locally
1. `npm install --legacy-peer-deps`
2. Set `NEXT_PUBLIC_API_URL` in `.env.local`
3. `npm run dev`
## Environment Variables

Set `NEXT_PUBLIC_API_URL` to the confirmed CaterPro server URL for local and production client builds. The optional `NEXT_PUBLIC_IMGBB_API_KEY` is sent to the browser and must be treated as a public, quota-limited upload key, not as a secret. Better Auth, Stripe, SMTP and Gemini credentials belong only in the server environment.

The newsletter form is currently unavailable and does not submit or store email addresses. The customer dashboard includes Payment History backed by the authenticated server endpoint.