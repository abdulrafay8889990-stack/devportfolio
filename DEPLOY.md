# Deploy to Vercel — https://abdulrafay.runs-on.dev

The deployment package is built with:

```bash
npm run package      # → deploy/abdulrafay-portfolio-vercel.zip
```

It contains the frontend, the backend (contact form + dashboard API), content (`data/`), images and the resume. Security ke liye package mein koi `.env` file ya secret nahi hota — the script checks this and fails if one slips in.

> Vercel doesn't accept ZIP uploads directly. Unzip the package and deploy with the **Vercel CLI** (Option A), or push to GitHub and import it (Option B).

---

## What you need

- **Node.js 20+** — check with `node -v`.
- A Vercel account with access to the project **rafay-tech**.

---

## Option A — Deploy from the unzipped folder (fastest)

Unzip `abdulrafay-portfolio-vercel.zip` into an empty folder and open a terminal there:

```bash
# 1) Install dependencies and the Vercel CLI (one-time)
npm install
npm install -g vercel

# 2) Log in and link this folder to your "rafay-tech" project
vercel login
vercel link          # your account → "Link to existing project?" Yes → rafay-tech

# 3) Environment Variables Vercel dashboard mein set karein (table below)

# 4) Deploy to production
vercel --prod
```

The site goes live at **https://abdulrafay.runs-on.dev** and the dashboard at **https://abdulrafay.runs-on.dev/dashboard**.

---

## Option B — GitHub + Vercel (auto-deploy on every push)

1. Push the project to a **private** GitHub repo (no `.env` files are included).
2. In Vercel: **rafay-tech → Settings → Git** → connect the repo (new project: **Add New → Project → Import**).
3. **Settings → Environment Variables** → add the variables below with real values.
4. **Deployments → Redeploy**.

---

## Environment variables

| Variable | What it is | Required? |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://abdulrafay.runs-on.dev` — SEO, sitemap and social previews | ✅ |
| `ADMIN_PASSWORD` | Dashboard login password | ✅ |
| `ADMIN_SECRET` | Signs login sessions (a long random string) | ✅ |
| `SMTP_HOST` `SMTP_PORT` `SMTP_USER` `SMTP_PASS` `SMTP_FROM` | Contact-form email. For Gmail use an **App Password** (Google Account → Security → 2-Step Verification → App passwords) | To receive messages |
| `CONTACT_TO` | Where messages arrive | Optional |
| `GITHUB_TOKEN` `GITHUB_REPO` `GITHUB_BRANCH` | Lets the **live** dashboard save (projects, gallery uploads, stats…). Each save is a GitHub commit and Vercel redeploys in ~1–2 minutes | To edit on the live site |
| `GOOGLE_SITE_VERIFICATION` | Only for the HTML-tag verification method (see below) | Optional |

After adding or changing a variable, **redeploy** — running deployments don't pick up new values.

### Why GITHUB_TOKEN?

Vercel's server can't save files permanently. Without GitHub the live dashboard can **view** everything but not save.

1. Push the project to a private GitHub repo.
2. GitHub → Settings → Developer settings → **Fine-grained tokens** → repository access: only this repo, **Contents: Read and write**.
3. Set `GITHUB_TOKEN` to the token, `GITHUB_REPO` to `your-username/repo-name`, `GITHUB_BRANCH` to `main`.

**Without GitHub:** edit locally with `npm run dev` → http://localhost:3000/dashboard, then `npm run package` and deploy again.

---

## After deploy — check karo

- [ ] https://abdulrafay.runs-on.dev opens and every page works
- [ ] `/dashboard` → log in with `ADMIN_PASSWORD`, and you land on the dashboard (not back on the login page)
- [ ] Home → About shows the live project count (e.g. 43+)
- [ ] A project page (e.g. `/projects/eventsphere`) shows its case study and gallery
- [ ] Dashboard → Settings → **Send test email** works (after adding SMTP)
- [ ] The contact form sends a message
- [ ] A dashboard save works (after adding the GitHub variables)

## Notes

- Upload limit: **4 MB** per image or PDF (a Vercel limit).
- After changing the password in the dashboard, its hash is saved to `.admin/credentials.json` in the repo — keep the repo **private**.
- Project screenshots: `npm run assets:projects` refreshes desktop shots from the live sites; `node scripts/capture-projects.mjs --mobile` adds phone views.

---

## Google Search Console / SEO

The verification file `public/googlee428f0a93a9017ed.html` is included and is served at
`https://abdulrafay.runs-on.dev/googlee428f0a93a9017ed.html`.

1. In Search Console add the **URL-prefix** property `https://abdulrafay.runs-on.dev`.
2. Open the verification URL above and confirm it shows the `google-site-verification: …` line, then choose **HTML file** verification.
3. Keep the file in `public/` for as long as verification should last.
4. Submit `https://abdulrafay.runs-on.dev/sitemap.xml` under **Sitemaps**, and request indexing for `/`, `/about`, `/projects`, `/experience`, `/skills`, `/contact` and `/resume`.

HTML-tag method instead: set `GOOGLE_SITE_VERIFICATION` in Vercel to the `content` value of Google's meta tag, then redeploy.
