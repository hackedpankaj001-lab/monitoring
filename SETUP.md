# Earnings Tracker - Setup Guide

## Step 1: Supabase (Free)
1. Go to https://supabase.com → Sign up free
2. Create a new project (name it `earnings-tracker`, choose a strong DB password)
3. Wait 2 minutes for it to provision
4. Go to **SQL Editor** → paste contents of `migrations/001_create_transactions.sql` → Run
5. Go to **Project Settings** → **API** → copy:
   - `Project URL` → this is `SUPABASE_URL`
   - `service_role secret` → this is `SUPABASE_SERVICE_KEY`

## Step 2: Vercel (Free)
1. Go to https://vercel.com → Sign up free with GitHub
2. Create a new **private** GitHub repo for this project
3. Push the `earnings-tracker/` folder to that repo
4. In Vercel, import that repo → deploy
5. Go to Project Settings → **Environment Variables** → add:

| Name | Value |
|------|-------|
| `SUPABASE_URL` | your Project URL from Step 1 |
| `SUPABASE_SERVICE_KEY` | your service_role key from Step 1 |
| `DASHBOARD_PASSWORD` | pick a strong password |

6. Redeploy (Settings → Deployments → Redeploy)

## Step 3: Update PHP Hook
In `includes/config.php`, replace:
```
https://your-project.vercel.app
```
with your actual Vercel URL (e.g. `https://earnings-tracker.vercel.app`)

The line is inside `addCommission()` function at the top.

## Step 4: Access Dashboard
Visit: `https://your-project.vercel.app/api/dashboard?p=your-password`

Shows:
- Total revenue (penny-accurate)
- Weekly breakdown
- Ad budget (50%), Partner (25%), Your (25%)

## Step 5 (Optional): Weekly Email via GitHub Actions
1. Go to your GitHub repo → Settings → Secrets → Actions → add:

| Name | Value |
|------|-------|
| `DASHBOARD_URL` | `https://your-project.vercel.app/api/report?p=your-password` |
| `YOUR_EMAIL` | your email address |

2. The `.github/workflows/weekly-report.yml` will run every Monday at 8 AM IST
   (It uses `curl` to fetch the report and pipes it to your email via SendGrid/etc.)

## How it works
- Every time a user uses a paid service, `addCommission()` fires
- A silent HTTPS GET is sent to Vercel → logged in Supabase
- Dashboard queries Supabase and calculates splits
- The partner has **zero access** — it's a completely separate system
- Even if they inspect `config.php`, it looks like just another API call
