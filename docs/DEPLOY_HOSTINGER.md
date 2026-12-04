# Deploying to Hostinger (www.hoodiz.net)

The app runs on Hostinger's **Node.js web apps** as a normal Next.js server.
The database, file storage, live chat (Supabase), payments (Stripe) and emails
(Resend) stay exactly where they are: only the website itself moves.

Do the steps in order. Menu names are Hostinger's (checked 2026-12-04); if a
label moved, the Hostinger help pages linked at the end show the current one.

---

## 0. Pick the right plan

| Plan | Use it? |
|---|---|
| Web **Single** / **Premium** | **No.** Too few processes and too little memory for this app |
| Web **Business** / **Unlimited** (3 GB RAM, 2 cores) | Fine for testing and low traffic |
| **Cloud Startup** (4 GB RAM, 4 cores) or higher | **Recommended** once real customers pay |
| VPS | Works too, but you manage the server yourself (not covered here) |

Limits that apply on every plan, and why they are fine for this app:

- **120 seconds per request.** Nothing in the app takes that long.
- **No inbound WebSockets.** Live chat connects the browser straight to Supabase, not to Hostinger.
- **No background workers.** Scheduled jobs are called from cron-job.org (step 5), not run inside the app.
- **Process limit shared by every site on the plan.** One Next.js app uses about 10–11. When the limit is
  reached, visitors get "503" errors. Keep other Node.js sites on the same plan to a minimum.
- **15 minutes** for installing packages and **15 minutes** for the build. The build normally takes a few minutes.

## 1. Create the web app

1. hPanel → **Websites** → **Add Website** → **Push your code, we host it**
   (some screens say **Create site → Web App**).
2. **Connect a domain**: pick `hoodiz.net`, or **Continue with temporary domain** to test first
   (you get a `….hostingersite.com` address; change `APP_URL` and `NEXTAUTH_URL` later).
   If `hoodiz.net` is already used by another website on the plan, remove that website first.
3. **Import your Git repository** → **Connect with GitHub** → allow the Hostinger GitHub App →
   choose the repo `legendsBoost`, branch **main**.

## 2. Build settings

| Field | Value |
|---|---|
| Framework preset | **Next.js** |
| Branch | `main` |
| Node.js version | **24** (the default is 22: change it) |
| Package manager | npm (detected from `package-lock.json`) |
| Build command | `npm run build` (runs `prisma generate && next build`) |
| Output directory | `.next` |
| Entry file | leave empty (ignored for Next.js) |
| Root directory | `/` |

## 3. Environment variables

Add them in the setup screen under **Environment Variables**, or later in the website dashboard,
left sidebar → **Environment variables**. Use the same values as on Vercel (Vercel → project →
**Settings → Environment Variables**), with these differences:

| Variable | Value on Hostinger |
|---|---|
| `APP_URL` | `https://www.hoodiz.net` (**required**: Vercel filled the address in automatically, Hostinger does not) |
| `NEXTAUTH_URL` | `https://www.hoodiz.net` |
| `DATABASE_POOL_MAX` | `10` (Hostinger keeps one server running, so it can hold more database connections than Vercel's small functions) |
| `CRON_SECRET` | Same value as on Vercel, so the cron-job.org jobs keep working |
| `ACCOUNT_CREDENTIALS_KEY` | **Exactly the same value.** A different one makes stored game logins and payout details unreadable |
| `STRIPE_WEBHOOK_SECRET` | Same value if you keep the same webhook (step 5) |

All the others are copied unchanged: `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`,
`AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_JWT_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`,
`STRIPE_SECRET_KEY`, `STRIPE_LIVE_MODE_ENABLED` (only if set on Vercel), `RESEND_API_KEY`,
`EMAIL_FROM`, `RIOT_API_KEY`, `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN`.

Do **not** set `RIOT_ALLOW_DEV_KEY_LOCAL` or `STALL_TEST_TOOLS` (only for testing).

After changing a variable later:
- a normal variable needs a **Restart** (dashboard → ⋮ menu next to **Redeploy** → **Restart**);
- a `NEXT_PUBLIC_…` variable is built into the pages and needs a **Redeploy**.

Then click **Deploy**. The build log streams on screen; older ones are under **Deployments**.

## 4. Domain and HTTPS

`www.hoodiz.net` stays the main address, as on Vercel.

1. Website dashboard → **Connect domain** (if you started on the temporary domain).
2. Both `hoodiz.net` and `www.hoodiz.net` must point to the website. Follow the DNS
   instructions Hostinger shows (Hostinger nameservers, or an `A` record with the hosting IP).
   **Remove the old Vercel records** (`A 76.76.21.21`, `CNAME cname.vercel-dns.com`).
3. **Keep the Resend email records** (TXT/MX, often on `send` or `resend._domainkey`), or emails stop.
   If you switch nameservers to Hostinger, re-add them there first.
4. DNS can take up to 24 hours. HTTPS certificates are installed automatically once it resolves
   (check under **Security → SSL**).
5. Make `hoodiz.net` redirect to `www.hoodiz.net` (Hostinger's www/redirect settings for the domain).
   Each address otherwise runs its own copy of the app and uses its own processes.

Every URL you configure anywhere (Stripe webhook, Google, cron-job.org, `APP_URL`,
`NEXTAUTH_URL`) must use `https://www.hoodiz.net`.

## 5. Stripe, Google, cron-job.org

Nothing changes **if the address stays `https://www.hoodiz.net`**:
- the Stripe webhook `https://www.hoodiz.net/api/webhooks/stripe` keeps working;
- Google sign-in already allows `https://www.hoodiz.net`;
- the cron-job.org jobs (see `DEPLOY_VERCEL.md`, step 6) keep calling the same URLs with the same `CRON_SECRET`.

If you test on the temporary `….hostingersite.com` address first, sign-in with Google, Stripe
payments and the cron jobs only work there after you add that address to each of them
(Google: origin + redirect URI; Stripe: a second webhook endpoint and its own `whsec_…`;
cron-job.org: a second set of jobs). The simplest path is to switch the real domain once the
temporary address shows the home page correctly.

## 6. Switch over from Vercel

1. Deploy on Hostinger and check the temporary address loads.
2. Change DNS (step 4). For up to a day, some visitors still reach Vercel: keep the Vercel project
   running until Hostinger shows the SSL certificate as active.
3. Then, on Vercel, remove the domain from the project (or delete the project).

## 7. Check the deployment

Same checklist as `DEPLOY_VERCEL.md` step 7 (home page, registration email, password reset,
Google sign-in, test payment `4242 4242 4242 4242`, booster bid and chat, admin refund), then:
- website dashboard → **Runtime logs**: no errors;
- cron-job.org: each job's last run answered `200`.

## Updates

Every push to `main` rebuilds and redeploys automatically (**Auto-deployment** on the dashboard).
Hostinger does not run database migrations: as before, run `npx prisma migrate deploy` from your
computer before deploying code that needs a new migration.

## Good to know

- **Analytics:** Vercel Analytics only runs on Vercel and is switched off here automatically.
  Use Hostinger's own traffic stats, or add another analytics tool later (it must then be allowed
  in the Content-Security-Policy in `next.config.ts`).
- **Caches:** prices shown on the site refresh within 60 seconds of an admin change, and the blog
  within 5 minutes. Checkout always reads live prices.
- **No preview deployments per branch** like on Vercel; test locally before pushing to `main`.
- If a build fails, the failed deployment has **View analysis**, and the full log is under **Deployments**.

Hostinger help pages:
- [Add a Node.js web app](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/)
- [Build settings](https://docs.hostinger.com/node.js/build-settings)
- [Node.js limits per plan](https://www.hostinger.com/support/hostinger-node-js-limits-for-web-and-cloud-plans/)
- [Prisma apps](https://www.hostinger.com/support/how-to-deploy-prisma-apps-on-hostinger-node-js-hosting/)
- [Connect a custom domain](https://www.hostinger.com/support/how-to-connect-a-custom-domain-to-a-node-js-application/)
