# CaterPro — Client (Frontend)

Frontend web application for **CaterPro**, a modern Catering Service Management Platform featuring transparent fixed-price menus, real-time event status tracking, and **Pay After Service Completion**.

## Live URL
- Website: `https://YOUR_CLIENT_VERCEL_URL`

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

## Demo Credentials
- **Admin:** `admin@caterpro.com` / `Admin@1234`
- **Manager:** `royal@caterpro.com` / `Manager@1234`
- **Customer:** `customer@caterpro.com` / `Customer@1234`

## Run Locally
1. `npm install --legacy-peer-deps`
2. Set `NEXT_PUBLIC_API_URL` in `.env.local`
3. `npm run dev`