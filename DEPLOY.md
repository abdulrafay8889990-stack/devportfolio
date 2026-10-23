# Deploy to Vercel — https://abdulrafay.runs-on.dev

Yeh folder deploy ke liye ready hai. The frontend, backend (contact form + dashboard API), content (`data/`), images and resume are all included. Security ke liye is package mein koi `.env` file ya secret included nahi hai.

> Vercel doesn't accept ZIP uploads directly. Unzip this folder and deploy it with the **Vercel CLI** (Option A), or push it to GitHub and import it (Option B).

---

## What you need

- **Node.js 20+** installed. Check with `node -v`.
- A Vercel account logged in to the project **rafay-tech**.

---

## Option A — Deploy directly from this folder (fastest)

Open a terminal in this folder (PowerShell, CMD or Git Bash):

```bash
# 1) Install dependencies and the Vercel CLI (one-time)
npm install
npm install -g vercel

# 2) Log in and link this folder to your "rafay-tech" project
vercel login
vercel link          # choose your account → "Link to existing project?" Yes → rafay-tech

# 3) Vercel dashboard mein Environment Variables add karein
#    .env.example ko reference ke liye use karein.

# 4) Deploy to production
vercel --prod
```

When it is done, the main site is live at **https://abdulrafay.runs-on.dev** and the dashboard at **https://abdulrafay.runs-on.dev/dashboard**. Vercel's project URL remains the deployment origin behind this custom domain.

---

## Option B — GitHub + Vercel (auto-deploy on every push)

1. Create a **private** GitHub repo and push this folder to it. No `.env` file is included in this package.
2. In Vercel, open **rafay-tech → Settings → Git** and connect the repo. For a new project, use **Add New → Project → Import**.
3. In **Settings → Environment Variables**, `.env.example` mein listed variables ko apni real values ke saath add karein. Placeholder values ko production mein use na karein.
4. Go to **Deployments → Redeploy**.

---

## Environment variables (`.env.example`)

| Variable | Kya hai | Zaroori? |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://abdulrafay.runs-on.dev`, used for SEO, the sitemap and social previews | ✅ (already set) |
| `ADMIN_PASSWORD` | Dashboard login password | ✅ (already set) |
| `ADMIN_SECRET` | Signs login sessions | ✅ (already set) |
| `SMTP_HOST` `SMTP_PORT` `SMTP_USER` `SMTP_PASS` `SMTP_FROM` | Contact-form email. For Gmail, use an **App Password** (Google Account → Security → 2-Step Verification → App passwords) | For receiving messages |
| `CONTACT_TO` | Where messages arrive | ✅ (already set) |
| `GITHUB_TOKEN` `GITHUB_REPO` `GITHUB_BRANCH` | Lets the **live** dashboard save. Each save is committed to GitHub and Vercel redeploys in about 1–2 minutes | For editing on the live site |

Values Vercel dashboard mein set karein, phir redeploy karein. ZIP mein secrets, passwords, SMTP credentials, ya GitHub tokens intentionally included nahi hain.

### Why GITHUB_TOKEN?

Vercel's server can't save files permanently. Without GitHub, the live dashboard can **view** everything but not save.

To set it up:

1. Push the project to a private GitHub repo.
2. Create a fine-grained token at GitHub → Settings → Developer settings → **Fine-grained tokens**, with Repository access set to only this repo and **Contents: Read and write**.
3. Set `GITHUB_TOKEN` to that token, `GITHUB_REPO` to `your-username/repo-name`, and `GITHUB_BRANCH` to `main`.

**Alternative without GitHub:** edit locally with `npm run dev` → http://localhost:3000/dashboard, then deploy again with `vercel --prod`.

---

## After deploy — check karo

- [ ] https://abdulrafay.runs-on.dev opens and every page works
- [ ] `/dashboard` → you can log in with `ADMIN_PASSWORD`
- [ ] Dashboard → Settings → **Send test email** works (after adding SMTP)
- [ ] The contact form sends a message
- [ ] Dashboard save works (after adding the GitHub variables)

## Notes

- Upload limit: **4 MB** per image or PDF, a Vercel limit.
- After changing the password in the dashboard, the new hash is saved to `.admin/credentials.json` in your repo, so keep the repo **private**.
- This ZIP has no secrets, but dashboard and contact-form credentials must remain private in Vercel Environment Variables.

---

## Google Search Console / SEO launch

1. Add `https://abdulrafay.runs-on.dev` as a property in Google Search Console.
2. Copy the HTML-tag verification value and set it in Vercel as `GOOGLE_SITE_VERIFICATION` (value only, not the whole meta tag).
3. Redeploy, then complete verification in Search Console.
4. Submit `https://abdulrafay.runs-on.dev/sitemap.xml` under **Sitemaps**.
5. Use **URL inspection** to request indexing for `/`, `/about`, `/projects`, `/experience`, `/skills`, `/contact`, and `/resume`.

The site already outputs canonical URLs, robots directives, a sitemap, social preview tags, and Person / WebSite / ProfilePage / Breadcrumb / CreativeWork structured data.
