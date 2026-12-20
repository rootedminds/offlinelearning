# Deploying on GitHub Pages

**Can this app deploy on GitHub Pages? Yes.** It is a fully static site
(`www/index.html` plus a manifest, service worker and icons), uses only relative
paths, and makes no external network requests — exactly what GitHub Pages serves.
It also works from a project sub-path, e.g.
`https://<username>.github.io/playable-learning-activities/`.

## One-time setup

1. Create a GitHub repository and push this code to the `main` branch.
2. Open **Settings → Pages** in the repository.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Push any commit to `main` (or run the workflow manually from the **Actions** tab:
   *Deploy to GitHub Pages → Run workflow*).
5. When the workflow finishes, the site URL is shown in the workflow run summary
   and under **Settings → Pages**.

Every later push to `main` redeploys automatically.

## Offline / installable

After the first visit, the service worker caches the whole app, so it keeps working
offline. On Android Chrome and desktop Chrome/Edge, visitors can install it as an
app from the browser menu. On iPhone/iPad Safari, use **Share → Add to Home Screen**.

When you update the app, bump `CACHE_VERSION` in `www/sw.js` so installed copies
pick up the new version.

## Troubleshooting

- **404 on the Pages URL:** confirm the Pages source is set to *GitHub Actions*
  (not *Deploy from a branch*) and that the deploy workflow completed successfully.
- **Old version after an update:** bump `CACHE_VERSION` in `www/sw.js` and redeploy;
  the service worker refreshes in the background on the next visit.
- **Private repository:** GitHub Pages from a private repo requires a paid GitHub
  plan; public repos can use Pages for free.
