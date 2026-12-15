# Infinite Golf Winter Tour 2027

Mobile-first leaderboard and scorecard agent for the Winter Tour (Jan 16 to Apr 30, 2027).
Plan: "Winter Tour leaderboard: build plan" (Claude Doc).

- Next.js app router, Tailwind, brand tokens in `src/app/globals.css`
- Tour rules and board ranking: `src/lib/tour.ts`
- Data: `src/lib/data.ts` serves sample data until `NEXT_PUBLIC_SUPABASE_URL` is set
- Database schema and security rules: `supabase/migrations/0001_init.sql`

Routes: `/` home, `/boards/[tour|iron-man|night-owl|members-cup]`, `/join`, `/login`, `/post`, `/tv`.

Before launch: self-host the TangoSans files (they load from the Framer site for now).
