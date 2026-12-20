# Mobile builds and store release

The Android and iOS apps are Capacitor wrappers around the same `www/` web app,
so they work fully offline and share all content and fixes with the website.

## Before first release

1. Change `appId` in `capacitor.config.json` from `com.rootedminds.offlinelearning`
   to your own reverse-domain ID (for example `com.yourname.learningactivities`).
   This ID cannot be changed after store submission.
2. Run `npm ci && npx cap sync` and commit the result.
3. Bump the version in `package.json`, `android/app/build.gradle`
   (`versionCode` / `versionName`) and the iOS project (`MARKETING_VERSION`).

## Android (GitHub Actions)

Run **Actions → Build Android app**. It produces:

- `app-debug.apk` — installable directly on an Android phone for testing.
- `app-release.aab` — the Play Store bundle format. It must be **signed** with
  your upload keystore before Google Play accepts it.

To sign in CI, add these repository secrets
(**Settings → Secrets and variables → Actions**) and extend the workflow's
release step with your signing configuration:

- `ANDROID_KEYSTORE_BASE64` — your `.jks` keystore, base64-encoded
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Never commit the keystore or passwords to the repo (`.gitignore` already blocks them).

## iOS (GitHub Actions)

Run **Actions → Build iOS app**. It builds on a macOS runner for the iOS Simulator
(unsigned) and uploads a zipped `App.app` you can run in Xcode's Simulator.

A build for real devices / the App Store additionally requires:

- An Apple Developer Program membership
- A distribution signing certificate (`.p12`) and provisioning profile,
  stored as Actions secrets (for example `IOS_CERTIFICATE_BASE64`,
  `IOS_CERTIFICATE_PASSWORD`, `IOS_PROVISIONING_PROFILE_BASE64`)
- An archive/export step (`xcodebuild archive` + `-exportArchive`) with your
  team ID and bundle ID

## Kids-category notes

The app has no accounts, ads, analytics or external links in the child experience,
and all data stays on-device — which keeps store kids-category and privacy reviews
straightforward. Keep the Twemoji CC BY 4.0 attribution in the Parents corner.
