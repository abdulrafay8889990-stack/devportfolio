# Abdul Rafay — Portfolio

Animated full-stack developer portfolio built with Next.js 15 (App Router), TypeScript, Tailwind CSS v4, GSAP and ScrollTrigger, Lenis, Motion and React Three Fiber.

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000 (Turbopack — each page compiles once on first visit)
npm run build        # production build (lint + type-check + static generation)
npm start            # serve the production build
```

Quality checks:

```bash
npm run lint
npm run typecheck
npm run smoke -- http://localhost:3000 --browsers=chromium   # also: firefox, webkit; add --quick for 2 widths
NEXT_DIST_DIR=.next-verify npm run build                     # build without touching a running `next dev`
npm run perf:nav -- http://localhost:3000 3                  # time client-side page switches (REAL_GPU=1 to use the GPU)
```

The smoke test loads every route at 375–1920px and checks:

- no horizontal overflow and no console errors
- the 404 page
- internal links
- ScrollTrigger leaks across route changes
- project filters
- contact form states
- reduced motion

## Content & dashboard

All site content lives in **`data/*.json`** (`profile`, `projects`, `experience`, `skills`, `education`) and is validated by the zod schemas in `src/lib/schema.ts`.

Edit it through the dashboard at **`/dashboard`**:

1. Set `ADMIN_PASSWORD` in `.env.local`. A random one was generated for you; restart `npm run dev` after changing it.
2. Open `http://localhost:3000/dashboard` and sign in.
3. Edit your profile and social links, projects (including screenshot uploads), experience, skills and education. Press **Save** or Ctrl/Cmd+S.
4. Change the password under **Settings → Change password**. The new password is stored as a salted scrypt hash in `.admin/credentials.json` and takes priority over `ADMIN_PASSWORD`. Changing it signs out every other device. Locked out? Delete `.admin/credentials.json` to fall back to `ADMIN_PASSWORD`.

Saves are validated, then written using one of two modes:

| Mode | When | What happens |
| --- | --- | --- |
| Filesystem (default) | Running locally or on a Node host with a persistent disk | Writes `data/*.json` and `public/…` directly. Locally: commit & push to publish. |
| GitHub | `GITHUB_TOKEN` + `GITHUB_REPO` are set | Each save is a commit, and Netlify/Vercel redeploy the live site automatically. |

Screenshots and photos uploaded in the dashboard are converted to AVIF and WebP with sharp.

Optional project case-study fields (stack, role, year, problem, features, outcome, …) are hidden on the site until you fill them in.

CLI helpers:

```bash
npm run assets:projects                 # re-capture live sites (desktop + mobile)
npm run assets:profile -- photo.jpeg    # optimise a portrait into public/images/profile.*
```

## Contact form (SMTP)

`src/app/api/contact/route.ts` validates the message and applies a honeypot plus a per-IP rate limit. It then sends the message with nodemailer, with reply-to set to the visitor.

Configure these variables (see `.env.example`): `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` and `CONTACT_TO`.

- **Gmail:** use an App Password (requires 2-step verification).
- **Locally without SMTP:** messages are logged to the terminal and the form shows success.
- **In production without SMTP:** the form shows a clear error.
- **Testing:** use the dashboard's **Settings → Send test email** button.

## Deploying

### Vercel (recommended)

1. Push the repo to GitHub. Keep it **private** if you'll change the dashboard password on the live site, because the scrypt hash is committed to `.admin/credentials.json`.
2. In Vercel, choose **Add New → Project** and import the repo. No extra config is needed; Next.js is detected.
3. Under **Settings → Environment Variables**, add:
   - `ADMIN_PASSWORD` and `ADMIN_SECRET`
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` and `CONTACT_TO`
   - `GITHUB_TOKEN`: a fine-grained token with **Contents: Read & write** on the repo
   - `GITHUB_REPO`: `owner/name`, plus `GITHUB_BRANCH` (default `main`)
   - `NEXT_PUBLIC_SITE_URL`: optional, defaults to the Vercel production URL
4. Deploy.

How it behaves on Vercel:

- **Dashboard saves:** each save (including uploads and password changes) becomes a commit, and Vercel redeploys in about 1–2 minutes. Vercel's filesystem is read-only, so without the GitHub variables the dashboard can read but not save.
- **Upload limit:** uploads are capped at 4 MB per file. Vercel limits request bodies to 4.5 MB.
- **Rate limits:** the contact-form and login limits are kept in memory per serverless instance, so they're best-effort.

### Netlify

Netlify detects Next.js automatically (`netlify.toml` is included). In the site's environment settings, add:

- `NEXT_PUBLIC_SITE_URL`
- `ADMIN_PASSWORD` and `ADMIN_SECRET`
- the `SMTP_*` variables
- `GITHUB_TOKEN` and `GITHUB_REPO`, if you want the live dashboard to edit the site

## Architecture notes

- **Motion system:** in `src/lib/motion/`.
  - `gsap.ts` registers the plugins once and defines the `premium` ease, `cubic-bezier(0.22, 1, 0.36, 1)`.
  - `hooks.ts` provides `useGsapContext`, `useReveal`, `useParallax`, `useScrollProgress`, `useMagneticButton`, `useProjectReveal` and `useReducedMotion`.
  - Every animation runs inside a scoped `useGSAP` and `gsap.matchMedia()` context, so it is reverted on unmount.
- **Smooth scroll:** a single Lenis instance driven by GSAP's ticker (`components/layout/SmoothScroll.tsx`). It is disabled for `prefers-reduced-motion`.
- **Route transitions:**
  - `TransitionLink` plays the "out" tween before navigating.
  - `app/template.tsx` plays the "in" tween and clears transforms so pinned sections keep working.
- **Performance notes:**
  - Canvases skip R3F's synchronous `forceContextLoss()` on unmount (`components/three/webgl.ts`), which was stalling page changes for seconds.
  - WebGL stops rendering as soon as a navigation starts (`route-out` event).
  - The hero scene mounts after about 1s on the page, using MeshStandardMaterial and adaptive DPR.
  - The capabilities canvas renders on demand.
  - Navigation starts immediately; the fade runs in parallel, and links prefetch on hover.
- **WebGL:**
  - Hero: `components/three/HeroScene.tsx`. It is lazy-loaded after first paint, capped at DPR 1.75 (1.25 on phones), paused when offscreen, and has a static SVG fallback.
  - Capabilities: one shared canvas with drei `<View>`s, mounted only while the section is near the viewport, and replaced by icons on phones.
