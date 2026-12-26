# 2027 Tombalası

## Run locally
    npm install
    cp .env.example .env.local   # fill in URL and publishable key
    npm run dev

## Database (once)
Supabase > SQL Editor, in this order: `supabase/kurulum.sql`, `supabase/guncelleme.sql`,
`supabase/saat.sql`, `src/onay/onay.sql`, `supabase/kart.sql`.
Authentication > Sign In / Providers: allow anonymous sign-ins.

## Demo group
1. Create a group on the site. The presenter creates it, three more people join by link.
2. Put the group code in `supabase/demo.sql` and run it in the SQL Editor.

The presenter's card gets 8 of 9 confirmed, so the last approval makes tombala live.
Run it again to reset after a rehearsal. Do not run `saat.sql` afterwards: it unlocks every group.

## For the team
- Each person works on a branch: gorev-2-kart, gorev-3-agac, gorev-4-onay.
- Task 2: `src/components/Kart.jsx`. The 9 rows already exist, so only update `metin`.
  Add: `grant update (metin) on public.tahminler to authenticated;` plus an update
  policy (owner only, before `kilit_zamani`).
- Task 3: `src/components/Agac.jsx`. Gets your own `tahminler`; live updates are on.
- Task 4: add `kanit_gonder`, `kanit_iptal`, `sahit_ol`, and `grant execute` on each
  to `authenticated` (revoke from `public, anon`).
- Never commit the secret key or `.env.local`.
