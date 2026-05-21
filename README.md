# vkhade10.github.io

Personal portfolio for Vinayak Khade — R&D engineer working at the intersection of manufacturing systems, applied ML, and knowledge-driven decision support.

Built as plain HTML/CSS/JavaScript. No build step. No Ruby. No Jekyll.

---

## Files

```
├── index.html           About / homepage
├── projects.html        Filterable project index (14 projects)
├── publications.html    Seven publication entries
├── sidebar.html         Shared sidebar HTML (loaded by app.js into every page)
├── styles.css           All styling
├── app.js               Sidebar injection + topnav active state + project filter
├── assets/
│   ├── profile.jpg      Headshot
│   ├── VKhade_CV.pdf    Canonical CV
│   └── VKhade_CV.docx   Editable CV source
└── README.md            This file
```

---

## Local preview

Because `sidebar.html` is loaded via JavaScript `fetch()`, you **cannot** preview this site by double-clicking `index.html` — browsers block `fetch()` on the `file://` protocol for security. You need a tiny local web server. Two easy options:

### Option 1 — Python (if you have it)

```
cd vkhade10.github.io
python -m http.server 8000
```

Open `http://localhost:8000` in your browser. Done.

To check Python is installed: open Command Prompt and run `python --version`. If you see a version number, you're set. If not, install Python from https://python.org (Windows installer, ~30 MB).

### Option 2 — Node.js (if you have it)

```
cd vkhade10.github.io
npx serve
```

Open the URL it prints (usually `http://localhost:3000`).

### Option 3 — VS Code Live Server extension

If you use VS Code, install the **Live Server** extension (search the marketplace). Right-click `index.html` → "Open with Live Server". Auto-refreshes on save.

### Option 4 — Just push to GitHub and view there

You can also skip local preview entirely and just push to GitHub Pages. Every edit takes ~30 seconds to appear live, but no local server needed.

---

## Deploy to GitHub Pages

```
git init
git add .
git commit -m "Initial portfolio site"
git branch -M main
git remote add origin git@github.com:vkhade10/vkhade10.github.io.git
git push -u origin main
```

In your GitHub repo settings:
1. **Settings** → **Pages**
2. Source: **Deploy from a branch**
3. Branch: **main** / **/** (root)
4. Save

The site will be live at `https://vkhade10.github.io` within ~1–2 minutes.

---

## Customization quick-reference

| What you want to change | File to edit |
|---|---|
| Sidebar content (photo caption, contact list) | `sidebar.html` — change once, all pages update |
| About page copy | `index.html` |
| Project list, descriptions, tags | `app.js` (the `projects` array) |
| Add/remove a publication | `publications.html` (copy an existing `<li class="pub">` block) |
| Top nav items | All three HTML files — search for `<nav class="topnav">` |
| Colors, fonts, spacing | `styles.css` (CSS variables at the top: `:root`) |
| Headshot | replace `assets/profile.jpg` |
| CV PDF | replace `assets/VKhade_CV.pdf` |

---

## Color palette

| Token | Value | Use |
|---|---|---|
| `--paper` | `#fafaf5` | Body background |
| `--cream` | `#f0ebe0` | Tag chips, secondary surfaces |
| `--line` | `#ddd5c8` | Borders |
| `--ink` | `#1a1814` | Body text |
| `--ink-mid` | `#4a463e` | Sidebar text, secondary copy |
| `--accent` | `#b85c38` | Headers, links, accents (terracotta) |
| `--accent-d` | `#8f4326` | Hover state |

Defined as CSS variables in `styles.css` (top of file). Change `--accent` to recolor the whole site.

---

## Adding a new project

In `app.js`, find the `projects` array and append a new entry following the pattern:

```javascript
{
  id: 'short-slug',
  icon: icons.network,    // pick one from the icons object above
  title: 'Project Name',
  desc: 'One- to three-sentence description.',
  domains: ['manuf', 'ml'],    // any of: manuf, ml, auto, sw
  functions: ['am', 'inference']    // any function tag
}
```

Save. Refresh the projects page. New project appears with its tags.

---

## Adding a new publication

In `publications.html`, find the `<ul class="pub-list">` and copy an existing `<li class="pub">` block. Edit the fields. Save.

For "under review" status, add `<span class="pub-status">Under review</span>` inside the title h3.

For a paper link, add `<a class="pub-link" href="..." target="_blank">Read the paper →</a>` after the summary.

---

## Custom domain (optional)

To point a custom domain like `vinayakkhade.com`:

1. Buy the domain (Namecheap / Cloudflare / Google Domains, ~$12/year).
2. Add a file named `CNAME` (no extension) at the site root containing just your domain — e.g.:
   ```
   vinayakkhade.com
   ```
3. In your DNS provider, add A records pointing to GitHub's IPs:
   - 185.199.108.153
   - 185.199.109.153
   - 185.199.110.153
   - 185.199.111.153
4. In repo Settings → Pages, enter the custom domain and enforce HTTPS.

---

## Architecture notes

The site uses a tiny include pattern: `app.js` fetches `sidebar.html` and injects it into every page that has `<div id="sidebar-slot"></div>` in its markup. This gives a single source of truth for the sidebar (change it once, propagates everywhere) without requiring a build step.

The project filter runs entirely in the browser. All 14 project records live as a JavaScript array in `app.js`. Filtering is set-based: within a category (domain or function), selected tags are OR'd; across categories, AND'd.

The topnav highlights the current page via a small URL-matching function in `app.js`. No per-page configuration needed.

No external dependencies, no CDN scripts, no analytics. Just three HTML files, one CSS file, one JS file, and one shared partial.
