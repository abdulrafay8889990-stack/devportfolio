# Deploy to Vercel â€” https://abdulrafay.runs-on.dev

Yeh folder deploy ke liye ready hai. The frontend, backend (contact form + dashboard API), content (`data/`), images and resume are all included. Security ke liye is package mein koi `.env` file ya secret included nahi hai.

> Vercel doesn't accept ZIP uploads directly. Unzip this folder and deploy it with the **Vercel CLI** (Option A), or push it to GitHub and import it (Option B).

---

## What you need

- **Node.js 20+** installed. Check with `node -v`.
- A Vercel account logged in to the project **rafay-tech**.

---

## Option A â€” Deploy directly from this folder (fastest)

Open a terminal in this folder (PowerShell, CMD or Git Bash):

```bash
# 1) Install dependencies and the Vercel CLI (one-time)
npm install
npm install -g vercel

# 2) Log in and link this folder to your "rafay-tech" project
vercel login
vercel link          # choose your account â†’ "Link to existing project?" Yes â†’ rafay-tech

# 3) Vercel dashboard mein Environment Variables add karein
#    .env.example ko reference ke liye use karein.

# 4) Deploy to production
vercel --prod
```

When it is done, the main site is live at **https://abdulrafay.runs-on.dev** and the dashboard at **https://abdulrafay.runs-on.dev/dashboard**. Vercel's project URL remains the deployment origin behind this custom domain.

---

## Option B â€” GitHub + Vercel (auto-deploy on every push)

1. Create a **private** GitHub repo and push this folder to it. No `.env` file is included in this package.
2. In Vercel, open **rafay-tech â†’ Settings â†’ Git** and connect the repo. For a new project, use **Add New â†’ Project â†’ Import**.
3. In **Settings â†’ Environment Variables**, `.env.example` mein listed variables ko apni real values ke saath add karein. Placeholder values ko production mein use na karein.
4. Go to **Deployments â†’ Redeploy**.

---

## Environment variables (`.env.example`)

| Variable | Kya hai | Zaroori? |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://abdulrafay.runs-on.dev`, used for SEO, the sitemap and social previews | âœ… (already set) |
| `ADMIN_PASSWORD` | Dashboard login password | âœ… (already set) |
| `ADMIN_SECRET` | Signs login sessions | âœ… (already set) |
| `SMTP_HOST` `SMTP_PORT` `SMTP_USER` `SMTP_PASS` `SMTP_FROM` | Contact-form email. For Gmail, use an **App Password** (Google Account â†’ Security â†’ 2-Step Verification â†’ App passwords) | For receiving messages |
| `CONTACT_TO` | Where messages arrive | âœ… (already set) |
| `GITHUB_TOKEN` `GITHUB_REPO` `GITHUB_BRANCH` | Lets the **live** dashboard save. Each save is committed to GitHub and Vercel redeploys in about 1â€“2 minutes | For editing on the live site |

Values Vercel dashboard mein set karein, phir redeploy karein. ZIP mein secrets, passwords, SMTP credentials, ya GitHub tokens intentionally included nahi hain.

### Why GITHUB_TOKEN?

Vercel's server can't save files permanently. Without GitHub, the live dashboard can **view** everything but not save.

To set it up:

1. Push the project to a private GitHub repo.
2. Create a fine-grained token at GitHub â†’ Settings â†’ Developer settings â†’ **Fine-grained tokens**, with Repository access set to only this repo and **Contents: Read and write**.
3. Set `GITHUB_TOKEN` to that token, `GITHUB_REPO` to `your-username/repo-name`, and `GITHUB_BRANCH` to `main`.

**Alternative without GitHub:** edit locally with `npm run dev` â†’ http://localhost:3000/dashboard, then deploy again with `vercel --prod`.

---

## After deploy â€” check karo

- [ ] https://abdulrafay.runs-on.dev opens and every page works
- [ ] `/dashboard` â†’ you can log in with `ADMIN_PASSWORD`
- [ ] Dashboard â†’ Settings â†’ **Send test email** works (after adding SMTP)
- [ ] The contact form sends a message
- [ ] Dashboard save works (after adding the GitHub variables)

## Notes

- Upload limit: **4 MB** per image or PDF, a Vercel limit.
- After changing the password in the dashboard, the new hash is saved to `.admin/credentials.json` in your repo, so keep the repo **private**.
- This ZIP has no secrets, but dashboard and contact-form credentials must remain private in Vercel Environment Variables.

---

## Google Search Console / SEO launch

This project includes Google's HTML verification file at `public/googlee428f0a93a9017ed.html`. After deployment, it should be available at:

`https://abdulrafay.runs-on.dev/googlee428f0a93a9017ed.html`

1. In Google Search Console, add the **URL-prefix** property `https://abdulrafay.runs-on.dev`.
2. Deploy the latest project package. The verification file is copied from `public/` to the site root by Next.js.
3. Open the verification URL above and confirm it returns the exact `google-site-verification: ...` line, then choose **HTML file** verification in Search Console.
4. Keep the file in `public/` for as long as Search Console should retain verification.
5. Submit `https://abdulrafay.runs-on.dev/sitemap.xml` under **Sitemaps**. Use URL inspection to request indexing for `/`, `/about`, `/projects`, `/experience`, `/skills`, `/contact`, and `/resume`.

The HTML-tag method is also available: set `GOOGLE_SITE_VERIFICATION` in Vercel to the `content` value from Google's meta tag (not the full tag), then redeploy. Use a property whose hostname matches `NEXT_PUBLIC_SITE_URL`.

The site outputs canonical URLs, robots directives, a sitemap, social preview tags, and Person / WebSite / ProfilePage / Breadcrumb / CreativeWork structured data.
