# ZYPRUX Interactive — Official Website (MVP)

A minimal, production-ready frontend (**React + Vite + Tailwind CSS**) paired with **Supabase** for auth, database, RLS permissions, and image storage. Deployable directly to **GitHub Pages**.

## What's Included
- **Obsidian Minimal & Premium UI** (light/dark toggle, Inter font, responsive sidebar + mobile drawer).
- **Empty Initial State**: zero dummy projects, categories, accounts, or fake links.
- **Public Homepage**: Hero + dynamic category filter + Featured & Recently Published projects + shareable `/explore/:slug` modal URLs.
- **Join Us & Support Us**: configurable links with subtle "Coming Soon" empty states.
- **One-Time Admin Setup**: `/members` lets you create the very first admin account; permanently switches to Sign-In only right after.
- **Admin Dashboard** (`/dashboard`): Overview, Projects (separate Dev Status & Publication Status + image upload), Categories (with lock/unlock & delete protection), Content & Settings, External Links, and Members.
- **GitHub Pages SPA Routing**: `public/404.html` + `index.html` redirect + `.github/workflows/deploy.yml`.

## Setup Steps (5 Minutes)

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a free project.
2. Open **SQL Editor** → paste the contents of `supabase_schema.sql` → click **Run**.
3. Copy your **Project URL** and **anon public key** from *Project Settings → API*.
4. *(Recommended for instant 1-step first admin setup)*: under *Authentication → Providers → Email*, temporarily disable "Confirm email", create your first admin via `/members`, then re-enable it.

### 2. Run Locally (optional)
```bash
npm install
cp .env.example .env   # Paste your Supabase URL and anon key
npm run dev
```

### 3. Deploy to GitHub Pages
1. Push this repository to GitHub (`main` branch).
2. Go to *Settings → Secrets and variables → Actions* and add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Go to *Settings → Pages* → set Source to **GitHub Actions**.
4. *(Important if not using a custom domain)*: If your site URL is `https://username.github.io/repo-name/`, update `VITE_BASE_PATH` in `.github/workflows/deploy.yml` to `"/repo-name/"` and `pathSegmentsToKeep = 1` in `public/404.html`.
5. Push to `main` — your site deploys automatically. Visit `/members` to create your admin account!
