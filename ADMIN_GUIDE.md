# Admin panel (`/admin`)

Manage everything on the portfolio from one place: projects and videos, categories, uploads, hero, services, about, career timeline, reviews, contact details, and your admin login.

Open it at https://ranveerkaushal.netlify.app/admin (live site) or http://localhost:3000/admin (on your computer, after `pnpm dev`).

## Set up the login (once)

The first sign-in uses environment variables. Never commit them.

| Variable | What it is |
| --- | --- |
| `ADMIN_USERNAME` | Admin username, for example `ranveer.admin` |
| `ADMIN_PASSWORD` | First password. Change it in **Admin → Account** after signing in. |
| `ADMIN_SESSION_SECRET` | A long random string used to sign the login cookie |

- **On your computer:** put them in `.env.local` in this folder (git-ignored).
- **On Netlify:** Site configuration → Environment variables → add the three variables (scope: Functions, or All), then trigger a new deploy.

## Change your password

Admin → **Account**. Enter your current password and a new one (at least 10 characters, letters plus numbers or symbols). You can change the username there too. Saving signs out every other device.

The new login is stored as a salted PBKDF2 hash:

- Live site: in Netlify Blobs (store `portfolio-admin`).
- Your computer: in `.admin/credentials.json` (git-ignored).

The live site and your computer keep separate logins.

**Forgot the password?** Set `ADMIN_RESET_CREDENTIALS=true` (Netlify env var or `.env.local`) and redeploy/restart. The login from the environment variables works again. Sign in, set a new password, then remove `ADMIN_RESET_CREDENTIALS` and redeploy.

## Where things are stored

| | Live site (Netlify) | Your computer (`pnpm dev`) |
| --- | --- | --- |
| Text, lists, categories | Netlify Blobs, store `portfolio-content` | `content/portfolio.json` |
| Uploaded images/videos | Netlify Blobs, store `portfolio-media`, served at `/media/<file>` | `public/uploads/` |

- On the live site, **Save publishes straight away** — no deploy needed.
- Until the first save on Netlify, the live site shows `content/portfolio.json` from the repository.
- After that, the live site uses what's saved in Netlify Blobs. Edits made on your computer to `content/portfolio.json` don't reach the live site any more; make live changes in the live admin.
- To start again from the file, delete the `content` entry of the `portfolio-content` store in the Netlify UI (Project → Blobs).

## Upload limits

- Live site: up to about 5 MB per file (a Netlify Functions limit). Fine for thumbnails and photos.
- Your computer: images up to 15 MB, videos up to 500 MB.

For videos, use a YouTube link, a Google Drive `/preview` link or an Instagram reel link. Leave the video empty to show "Coming soon".
