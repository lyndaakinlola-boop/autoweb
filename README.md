# AutoWeb — Website Development, Business Automation & Digital Solutions

Full-stack consultancy portfolio, consultation booking system, service request intake, and protected Admin Dashboard built with **React**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

## Local Development

```bash
npm install
npm run dev
```

When `.env` is not yet configured, the site runs in **Local Preview Mode** (`localStorage` persistence).

## Connecting Live Supabase Backend

1. Create a project at [supabase.com](https://supabase.com).
2. Run `supabase/migrations/001_autoweb_schema.sql` and `supabase/migrations/002_autoweb_seed.sql` in the SQL Editor.
3. Copy `.env.example` to `.env` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Create an admin user in Supabase Auth and promote in SQL:
   ```sql
   update public.profiles set role = 'admin' where email = 'your-admin@domain.com';
   ```
5. Optional booking notifications: deploy `supabase/functions/notify-booking/index.ts` and configure `OWNER_WEBHOOK_URL` or `RESEND_API_KEY` + `OWNER_NOTIFICATION_EMAIL`.
