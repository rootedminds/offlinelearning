# Playable Learning Activities

30,000 playable learning activities for ages 3 to 12 — 3,000 per age, in 10 themed
age worlds (Sunny Farm at age 3 through Design Studio at age 12), matching the
illustrated PDF activity books.

One codebase, three deliverables:

| Deliverable | How |
|---|---|
| Static website | `www/` — a dependency-free static site. Deploy free on GitHub Pages. |
| Offline web app (PWA) | Same site + `manifest.webmanifest` + service worker (`www/sw.js`). Installable, works offline after first load. |
| Android / iOS app | Capacitor projects in `android/` and `ios/`, built by GitHub Actions. Fully offline. |

No accounts, no ads, no tracking. Progress, stars and saved creations stay on the device.

## Quick start

```bash
npm ci
npm run validate        # checks app, PWA and offline requirements
npm run serve           # local preview at http://localhost:8080
npm run build:website   # builds dist/ and artifacts/playable-learning-activities-website.zip
```

## GitHub Pages (free hosting)

Yes — this repo is ready for GitHub Pages. The app uses only relative paths, so it
works from a project sub-path such as `https://<username>.github.io/<repo>/`.

1. Push this repo to GitHub (default branch `main`).
2. In the repo, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. The **Deploy to GitHub Pages** workflow runs on every push to `main` and publishes the site.
   The live URL appears in the workflow run and in Settings → Pages.

See [docs/GITHUB_PAGES.md](docs/GITHUB_PAGES.md) for details and troubleshooting.

## GitHub Actions workflows

| Workflow | Trigger | Result |
|---|---|---|
| `ci.yml` | push / pull request | Validates the app, builds the website zip as a downloadable artifact |
| `pages.yml` | push to `main` | Deploys the static website to GitHub Pages |
| `android.yml` | manual run or `v*` tag | Builds a debug APK (installable for testing) and a release AAB |
| `ios.yml` | manual run or `v*` tag | Builds the iOS app for the Simulator (unsigned) on a macOS runner |

Run the mobile workflows from the repo's **Actions** tab, then download the build
from the run's **Artifacts** section.

## Mobile release notes

- The app ID is `com.rootedminds.offlinelearning`. Do not change it after
  first store submission.
- Android: the debug APK installs directly on a phone for testing. The release AAB
  must be signed with your upload keystore before Google Play upload.
- iOS: the workflow build runs in the Simulator. A device/App Store build needs an
  Apple Developer account, signing certificate and provisioning profile as Actions secrets.

See [docs/MOBILE_RELEASE.md](docs/MOBILE_RELEASE.md).

## Project structure

```
www/                  The app itself (single-page static app + PWA files + icons)
android/              Capacitor Android project
ios/                  Capacitor iOS project (Swift Package Manager)
scripts/              validate / build-website / serve helpers
.github/workflows/    CI, GitHub Pages, Android and iOS builds
docs/                 GitHub Pages and mobile release guides
capacitor.config.json App name / ID / web directory
```

## Artwork licence

Picture artwork is Twemoji graphics (© Twitter, Inc and other contributors),
licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Attribution is shown in the app's Parents corner. Scenes, tasks and code are original.
