# d-doss.my: Dossaphorn Lee portfolio

A static, responsive personal portfolio for **Dossaphorn Lee**, built with plain HTML, CSS and JavaScript (no build step), ready for **Cloudflare Pages**.

- Sections: Home, About Me, Education, Technical Skills, Projects, Internship Experience, Contact Me
- Dark navy/black design with blue accents, smooth reveal animations, glass cards, responsive nav with mobile menu
- SEO: meta tags, Open Graph, Twitter cards, JSON-LD (Person), canonical URL, `sitemap.xml`, `robots.txt`
- Favicons: SVG, 32px PNG, ICO, Apple touch icon, web manifest icons
- Contact form via **Formspree** (free tier), with client-side validation and a honeypot spam trap
- Security headers and caching in `_headers` (Content-Security-Policy included)

---

## 1. Project structure

```
d-doss-portfolio/
├── index.html              # The whole one-page site (all 7 sections)
├── 404.html                # Not-found page (Cloudflare Pages serves it automatically)
├── assets/
│   ├── css/styles.css      # Design system, layout, responsive rules, animations
│   ├── js/main.js          # Nav, scroll effects, animations, typing effect, contact form
│   └── img/                # Favicons, Apple icon, icon-192/512, og-image.png (social preview)
├── favicon.ico             # Legacy favicon location used by some browsers
├── site.webmanifest        # App metadata and icons
├── robots.txt
├── sitemap.xml
├── _headers                # Cloudflare Pages security headers and caching rules
├── tests/static-check.js   # Dependency-free checks (run with Node.js)
├── PLAN.md                 # Site plan and placeholder list
└── README.md
```

---

## 2. Replace the placeholders

Nothing personal was invented. Every missing detail is marked as a placeholder, shown in **gold text** and tagged *Placeholder* on the page. Find them all with:

```bash
grep -n -i "placeholder\|YOUR_FORM_ID\|your-email\|your-profile\|your-username" index.html
```

| What | Where in `index.html` | Replace with |
|------|----------------------|--------------|
| Email address | Contact section (`mailto:` link) | Your real email |
| Phone number | Contact section | Your phone number (or delete the row) |
| LinkedIn URL | Contact section | Your LinkedIn profile URL |
| GitHub URL | Contact section | Your GitHub profile URL |
| Availability | About → Quick Facts | e.g. "Open to internships from June 2026" |
| Personal paragraph | About Me | A short paragraph in your own words |
| Education years and extras | Education card | Start year, expected graduation year, CGPA or modules (optional) |
| Projects (3 cards) | Projects section | Title, description, tech tags, demo and source links. Delete unused cards. |
| Internship | Internship section | Dates, job title, company, responsibilities. Copy the `<li class="timeline-item">` block for more roles. |
| Formspree form ID | Contact form (`action` and `data-endpoint`) | See section 3 |

After you fill in a placeholder, remove its `placeholder` class and the gold colour will go away. For example, change `<p class="placeholder">` to `<p>`.

Also check the domain in these files (already set to `https://d-doss.my/`):
- `index.html`: canonical URL, Open Graph URLs, JSON-LD
- `sitemap.xml`
- `robots.txt`

---

## 3. Set up the contact form (Formspree, free)

The form posts to Formspree, which emails you each submission. The free plan includes **50 submissions per month** (check [Formspree's current plans](https://formspree.io/plans) for changes).

1. Create a free account at <https://formspree.io>.
2. Click **New Form**, name it (for example "d-doss.my contact"), and confirm the email address that receives messages.
3. Copy the endpoint. It looks like `https://formspree.io/f/xabcdefg`. The last part (`xabcdefg`) is your form ID.
4. In `index.html`, replace **`YOUR_FORM_ID`** in **both** places on the `<form id="contact-form">` tag (the `action` and `data-endpoint` attributes). Use your own ID in both.
5. If your Formspree form has an *allowed domains* setting, add `d-doss.my` and `localhost` (for local tests).

Until the ID is replaced, the form shows a friendly "not connected yet" message instead of sending anything. Bots that fill the hidden honeypot field get a fake success message and nothing is sent.

---

## 4. Test it locally

Use any static server. Python is the simplest:

```bash
cd d-doss-portfolio
python3 -m http.server 8080
```

Open <http://localhost:8080>. Then run the static checks (Node.js 18 or newer):

```bash
node tests/static-check.js
```

The checks cover balanced HTML tags, that every `#anchor` and local asset exists, JavaScript syntax, CSS, JSON files, and the required sections.

I also ran the site in headless Chrome at desktop (1440px), tablet (820px) and mobile (390px) widths. The checks covered navigation, the mobile menu, scroll-spy highlighting, animations, form validation, the honeypot, success and error paths, and horizontal overflow. All 48 browser checks passed.

---

## 5. Deploy to Cloudflare Pages

Cloudflare Pages' free plan includes unlimited static requests and 500 builds per month. This site needs no build, so builds are not needed. Check [Cloudflare's current limits](https://developers.cloudflare.com/pages/platform/limits/) before you rely on them.

### Option A (recommended): Deploy from a Git repository

1. Put this folder in a Git repository on GitHub, GitLab or Bitbucket. Push it, for example:
   ```bash
   cd d-doss-portfolio
   git init && git add . && git commit -m "Initial portfolio"
   git branch -M main
   git remote add origin https://github.com/<your-username>/d-doss-portfolio.git
   git push -u origin main
   ```
   The `.gitignore` file already excludes common junk files.
2. Sign in at <https://dash.cloudflare.com>. Go to **Workers & Pages → Create → Pages → Connect to Git**.
3. Choose the repository and the `main` branch.
4. Set the build settings:
   - **Framework preset:** None
   - **Build command:** *(leave empty)*
   - **Build output directory:** `/` (or `.`)
5. Click **Save and Deploy**. Cloudflare gives you a free address such as `d-doss-portfolio.pages.dev`. Check that it works there first.
6. Every `git push` to `main` redeploys automatically.

### Option B: Deploy from your computer with Wrangler (no Git)

```bash
npm install -g wrangler          # or: npx wrangler@latest
wrangler login                   # opens a browser to sign in to Cloudflare
cd d-doss-portfolio
wrangler pages project create d-doss-portfolio --production-branch main
wrangler pages deploy . --project-name d-doss-portfolio --branch main
```

Run `wrangler pages deploy` again after each change.

---

## 6. Connect your domain `d-doss.my`

The domain must be managed by Cloudflare DNS for the simplest setup. Check with your domain registrar first. **Do not buy or renew the domain through this project.** Registration and renewal are your own costs.

1. In the Cloudflare dashboard, open **Workers & Pages → d-doss-portfolio → Custom domains → Set up a custom domain**.
2. Enter `d-doss.my`. Also add `www.d-doss.my` if you want it, and redirect it to the apex domain.
3. **If the domain is not on Cloudflare yet:** in the Cloudflare dashboard, choose **Websites → Add a site** and enter `d-doss.my`. Cloudflare then gives you two nameservers. In your registrar's control panel, replace the existing nameservers with them. Propagation can take up to 24 hours.
4. Once the zone is active on Cloudflare, Pages creates the DNS records for you. Wait for the SSL certificate to become active (usually a few minutes).
5. Check the site at `https://d-doss.my`.

If you prefer to keep DNS at your registrar, you can only point a subdomain (for example `www`) at `d-doss-portfolio.pages.dev` with a CNAME record. The bare domain `d-doss.my` needs Cloudflare DNS.

### After it is live

- Open <https://search.google.com/search-console>, add the property `https://d-doss.my/`, and submit `https://d-doss.my/sitemap.xml`.
- Test the social preview with a link preview tool. The image is at `/assets/img/og-image.png`.
- Test the contact form by sending yourself a message.

---

## 7. Maintenance

- **Change content:** edit `index.html` and redeploy.
- **Change colours:** edit the CSS variables at the top of `assets/css/styles.css`.
- **Change the social preview image:** replace `assets/img/og-image.png` (1200×630).
- **Change the favicon:** edit `assets/img/favicon.svg`, then regenerate the PNG and ICO versions (the PNGs and `favicon.ico` are the fallbacks).
- **Update the sitemap:** change `<lastmod>` in `sitemap.xml` when you make significant changes.
