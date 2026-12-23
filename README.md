# Fintrex Venture — development starter

This is the first application scaffold for the Fintrex Venture IPO research platform.

## Included
- Responsive homepage and brand styling
- Mainboard and SME IPO discovery section (clearly marked illustrative demo records)
- Seven-grade rating scale: AA+, AA, A, BB+, BB, B, C
- Six-factor research methodology section
- Free and proposed premium membership presentation (₹99/month, ₹899/year)
- Initial Supabase database schema for profiles, IPOs, research factors and subscriptions
- Environment variable template

## Run locally
1. Install Node.js 20.9 or later.
2. In this folder run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Run `npm run dev` and open http://localhost:3000.

The homepage works as a frontend demo without credentials. Supabase and Razorpay are not connected yet.

## Next implementation milestones
1. Create a Supabase project and configure authentication.
2. Apply and review `supabase/schema.sql`, then add admin-only write policies and secure role management.
3. Build admin screens and server-side APIs for IPOs, ratings and report uploads.
4. Add Razorpay order creation, signature verification and webhook processing on the server.
5. Restrict premium reports to active subscribers.
6. Complete regulatory, privacy, terms, risk-disclosure and security review before public launch.

## Important
- The IPO cards currently contain fictional demo records, not live IPO data.
- The Razorpay buttons are not live payment controls.
- No user login, admin access or paid report authorization is active yet.
- Never commit `.env.local`, API secrets or Supabase service-role keys.
- Domain and production hosting can be purchased and configured near launch, after testing.

## Authentication and admin scaffold (new)
- Added Supabase SSR server client and session-refresh proxy.
- Added `/login` email/password sign-in page.
- Added `/admin` route with authenticated user and staff-role checks.
- Updated SQL with safer role-based RLS policies and automatic basic profile creation.
- Admin/analyst access must be granted by a trusted project owner in Supabase; users cannot self-assign staff roles.
- Supabase credentials are still required before login can work.
