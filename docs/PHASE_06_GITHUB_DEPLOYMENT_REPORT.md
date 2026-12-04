# PHASE 06 — GITHUB PAGES DEPLOYMENT REPORT

**Date:** 2026-12-05  
**Project:** ATLAS OF CULTURAL CONNECTIONS  
**Target:** GitHub Pages, project site  
**Public data:** 264 entities / 376 relations / 0 collections · schema 1.2.0 · atlas 0.5.0  
**Deployment directory:** `E:\26秋\数字人文导论\ATLAS-OF-CULTURAL-CONNECTIONS\dist`

---

## 1. Repository and branch information

| Item | Finding |
|---|---|
| `.git` directory | **absent** — this workspace is not a Git repository |
| `git` executable | **not available on PATH** |
| Remote URL | **none available** |
| Default branch | **cannot be determined** |
| Repository name | **cannot be determined from a remote** |
| `package.json` | present; `atlas-of-cultural-connections`, version 0.7.0 |
| `package-lock.json` | present; reproducible `npm ci` is possible |
| `.gitignore` | present; excludes `dist/`, `node_modules/`, caches, raw/staging data |
| Existing workflows | none before this phase |
| GitHub environment | no `GITHUB_REPOSITORY` / `GITHUB_ACTIONS` variables in this shell |

No remote was invented. No authentication was attempted. Nothing was pushed.

---

## 2. Vite base configuration

`vite.config.ts` now derives the base at build time:

- **Local development and ordinary local builds:** `/`
- **GitHub Actions:** `/${repositoryName}/`, where the workflow sets
  `VITE_BASE_PATH=/${{ github.event.repository.name }}/`
- `vite.config.ts` also has a `GITHUB_REPOSITORY` fallback if the environment
  variable is not explicit.
- `VITE_BASE_PATH=/` is the override for a user/organisation root site or a custom domain.

No username or repository name is hard-coded.

Verified with a subpath build using the placeholder test repository
`atlas-of-cultural-connections`:

```text
<script src="/atlas-of-cultural-connections/assets/index-DfORYSsz.js">
<link rel="stylesheet" href="/atlas-of-cultural-connections/assets/index-TEloahm4.css">
<link rel="icon" href="/atlas-of-cultural-connections/icons/favicon.svg">
DATA_BASE = "/atlas-of-cultural-connections/data"
```

The world-map mask now receives its URL from `import.meta.env.BASE_URL`, so it is
also base-aware. JSON data already used `import.meta.env.BASE_URL` in
`src/data/loadDataset.ts`.

---

## 3. Router and GitHub Pages 404 fallback

- `createBrowserRouter` now receives:
  `basename: import.meta.env.BASE_URL.replace(/\/$/, '') || undefined`.
- Locally the basename is `/`; on a project Pages site it is
  `/REPOSITORY`.
- GitHub Pages has no Netlify-style rewrite, so `npm run build` now runs
  `scripts/deploy/github-pages-404.mjs`, which copies the built `index.html` to
  `dist/404.html`.
- The copied 404 shell contains the same base-prefixed JS/CSS URLs as the index.
- `public/_redirects` remains for Netlify compatibility but GitHub Pages does
  **not** rely on it.

### Direct-route test

A local server mounted the subpath build at
`/atlas-of-cultural-connections/`, served `404.html` for missing paths, and
loaded `/atlas-of-cultural-connections/museum` directly in headless Chrome.
The Museum page rendered with its object cards and the base-prefixed navigation.
The same shell is used for `/explore`, `/database`, `/connections`, `/museum`,
`/timeline`, `/research`.

### Important local artifact note

The current `dist/` was rebuilt **for local base `/`** after the subpath test, so
`npm run preview` works normally. GitHub Actions rebuilds it with the repository
base. If you upload `dist/` manually instead of using Actions, rebuild first:

```powershell
$env:VITE_BASE_PATH='/REPOSITORY/'
npm run build
```

---

## 4. GitHub Actions workflow

Created `.github/workflows/deploy.yml`:

- Trigger: push to **main** + `workflow_dispatch`
- Permissions: `contents: read`, `pages: write`, `id-token: write`
- Concurrency group `github-pages`, no cancellation of an in-flight deployment
- `actions/checkout@v4`
- `actions/setup-node@v4` with Node 20 and npm cache
- `npm ci`
- `actions/configure-pages@v5`
- `npm run build` with `VITE_BASE_PATH` derived from
  `github.event.repository.name`
- `actions/upload-pages-artifact@v3` with `path: dist`
- `actions/deploy-pages@v4`
- No secrets, no PAT, no Netlify action

### Branch assumption

Because there is no Git repository or remote, the default branch cannot be
detected. The workflow uses **main**. If your new repository uses `master` or
another default, change:

```yaml
on:
  push:
    branches: [main]
```

to the actual default branch before pushing.

---

## 5. Build and test results

| Check | Result |
|---|---|
| `npm run build` (local base) | **passed**, 2.41 s |
| Subpath build `VITE_BASE_PATH=/atlas-of-cultural-connections/` | **passed**, 2.36 s |
| `tsc -b` | **passed** |
| Python tests | **76 / 76 passed** |
| Data validator | **264 / 376 / 0 · 0 errors · 16 warnings** (existing place-coordinate warnings) |
| `dist/index.html` | exists |
| `dist/404.html` | exists |
| `dist/_redirects` | present (Netlify fallback retained; not used by Pages) |
| Public/dist manifest | **same** |
| Public/dist entities | **same** |
| Public/dist relations | **same** |
| Direct nested route under subpath | rendered Museum page from 404 shell |
| Seven routes in local production | previously verified; no route code changed except basename |
| No public data modified | confirmed |

---

## 6. Files changed in Phase 06

- `vite.config.ts` — dynamic GitHub Pages base + local `/`
- `src/app/router.tsx` — basename from Vite `BASE_URL`
- `index.html` — favicon uses `%BASE_URL%`
- `src/components/maps/WorldMapBackdrop.tsx` + CSS — base-aware map mask
- `package.json` — build runs the 404 generator
- `scripts/deploy/github-pages-404.mjs` — new
- `.github/workflows/deploy.yml` — new
- `src/app/site-config.ts` — final phase/footer/nav hints (Phase 05 final delivery)
- `docs/PHASE_06_GITHUB_DEPLOYMENT_REPORT.md` — this report

**Not changed:** `public/data/**`, manifest, schema, candidate relations, review
status, or any public entity/relation record.

---

## 7. Manual steps still required

1. Install Git if needed (it is not on this machine’s PATH).
2. Create the GitHub repository yourself; do not use a guessed URL.
3. In the repository root:

```powershell
git init -b main
git add .
git commit -m "Prepare ATLAS for GitHub Pages"
git remote add origin https://github.com/USERNAME/REPOSITORY.git
git push -u origin main
```

4. If the default branch is not `main`, update the workflow branch.
5. GitHub → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
6. Run the **Deploy ATLAS to GitHub Pages** workflow (or push to the default
   branch). The first deployment will provide the Pages URL.
7. If using a custom domain or a `USERNAME.github.io` root site, set
   `VITE_BASE_PATH=/` in the workflow build environment.

No secrets or personal access tokens are required.

---

## 8. Exact GitHub Pages URL pattern

For a normal project repository:

```text
https://USERNAME.github.io/REPOSITORY/
```

Nested routes become:

```text
https://USERNAME.github.io/REPOSITORY/explore
https://USERNAME.github.io/REPOSITORY/database
https://USERNAME.github.io/REPOSITORY/connections
https://USERNAME.github.io/REPOSITORY/museum
https://USERNAME.github.io/REPOSITORY/timeline
https://USERNAME.github.io/REPOSITORY/research
```

Actual deployed site:

```text
https://tina0116hub.github.io/atlas-of-cultural-connections/
```

---

## 9. Actual deployment record

- GitHub repository: `https://github.com/tina0116hub/atlas-of-cultural-connections`
- Default branch: `main`
- Initial commit: `341271a` — Initial ATLAS of Cultural Connections deployment
- Deployment trigger commit: `58310f7` — Trigger GitHub Pages deployment
- Pages Source: **GitHub Actions**
- Workflow run 2: `47388880398`
- Build job: **success**
- Deploy job: **success**
- Live site: `https://tina0116hub.github.io/atlas-of-cultural-connections/`

Live verification on 2026-12-05:

| Route | Live result |
|---|---|
| `/` | rendered; title and homepage content present |
| `/explore` | h1 **Eight ways into the network**; 264 records |
| `/database` | h1 **The museum-derived pilot**; 264 entities |
| `/connections` | h1 **The shape of exchange**; 264 records / 376 connections |
| `/museum` | h1 **The museum of objects**; gallery rendered |
| `/timeline` | h1 **Time, held open.**; 240 dated / 24 undated |
| `/research` | h1 **Research, before the story.**; 13 candidates |

No console errors or failed asset requests were observed on the six tested
sub-routes; the homepage was inspected separately and rendered fully.

### GitHub Pages nested-route limitation

GitHub Pages serves `404.html` for a nested path such as `/museum` with HTTP
status 404. The 404 shell boots the React application and renders the correct
Museum page; this is the standard GitHub Pages SPA fallback. It does not leave
the user on GitHub’s default 404 page, but the HTTP status is still 404.

### Data check live

`https://tina0116hub.github.io/atlas-of-cultural-connections/data/manifest.json`
returns:

```json
{
  "schema_version": "1.2.0",
  "atlas_version": "0.5.0",
  "counts": { "entities": 264, "relations": 376, "collections": 0 }
}
```

No public data was modified by the deployment.

