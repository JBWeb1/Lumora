# Installable Lumora apps

Lumora is one web app, installable three ways. All of them work fully offline, and your data
never leaves your device.

| Where | What you get | How it's built |
| --- | --- | --- |
| Any modern browser | "Install app" in Lumora's footer (or the browser's install icon) | The web app itself (PWA), once it's hosted (see the main README) |
| Android phones and tablets | `Lumora-<version>-android.apk` | `apps/android` (Capacitor) |
| Windows | `Lumora-<version>-win-x64.exe` installer | `apps/desktop` (Electron) |
| Mac | `Lumora-<version>-mac-universal.dmg` | `apps/desktop` |
| Linux | `.AppImage` (runs anywhere) and `.deb` | `apps/desktop` |

## Getting the files

GitHub builds everything automatically (`.github/workflows/apps.yml`):

- **Every push**: open the repository's **Actions** tab, then the latest **Apps** run. The APK
  and installers are under **Artifacts** at the bottom of the page (you need to be signed in to
  GitHub).
- **Public download links**: tag a release and push the tag:
  ```sh
  git tag v0.6.0
  git push origin v0.6.0
  ```
  The files then appear on the repository's **Releases** page.

## Installing

- **Android**: open the `.apk` on the phone. Android asks once to allow installs from that
  source (your browser or Files app). Exports open the share sheet, so you can save them to
  Files, Drive or email.
- **Windows**: run the `.exe`. The app isn't code-signed yet, so SmartScreen may say "Windows
  protected your PC": choose **More info → Run anyway**.
- **Mac**: open the `.dmg` and drag Lumora to Applications. Because it isn't notarized yet, the
  first time **right-click the app → Open → Open**.
- **Linux**: `chmod +x Lumora-*.AppImage` and run it, or `sudo apt install ./Lumora-*.deb`.

The installed apps update when you install a newer file. The browser-installed version updates
itself.

## Building on your own computer

The packages copy the web app from the repository root (`node apps/copy-web.mjs`), so there is
nothing to keep in sync by hand. Version numbers come from the root `package.json`.

```sh
# Desktop: runs Lumora in a window, then builds an installer for your current system into apps/desktop/dist
cd apps/desktop && npm install && npm start
npm run dist

# Android: needs Android Studio (or the Android SDK) and Java 21
cd apps/android && npm install && npm run sync
cd android && ./gradlew assembleDebug   # → app/build/outputs/apk/debug/app-debug.apk
```

Changed the logo? Run `python3 apps/android/make-icons.py` (needs Pillow) and replace
`apps/desktop/build/icon.png` (1024×1024).

## Signing the Android app (recommended before sharing widely)

Without a key, GitHub builds a *debug-signed* APK. It installs fine, but each build is signed
with a different throwaway key, so a newer APK can't install over an older one (uninstall first).
To fix that, create your own key once and give it to GitHub as secrets:

```sh
keytool -genkey -v -keystore lumora.jks -alias lumora -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 lumora.jks   # copy the output
```

In the repository: **Settings → Secrets and variables → Actions → New repository secret**:
`ANDROID_KEYSTORE_BASE64` (the base64 text), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`
(`lumora`) and `ANDROID_KEY_PASSWORD`. Keep `lumora.jks` safe and private: every future version
must be signed with it. The same key is needed to publish on Google Play.

Once the secrets are set, every build also makes **`Lumora-<version>-android.aab`**, the bundle
Google Play asks for (in the `lumora-android` download on the run's page, and on the Releases page
for version tags).

## Publishing on Google Play

Everything for the store listing is in [`android/play-store/`](android/play-store/):

| File | Where it goes in Play Console |
| --- | --- |
| `listing.json` → `title`, `shortDescription` | Grow → Store presence → Main store listing |
| `full-description.txt` | Main store listing → Full description |
| `icon-512.png` | App icon (512×512) |
| `feature-graphic.png` | Feature graphic (1024×500) |
| `screenshots/*.png` | Phone screenshots (1080×1920; Play needs 2 to 8) |
| `listing.json` → `privacyPolicy` | App content → Privacy policy (the page is `privacy.html`, published with the website) |
| `listing.json` → `dataSafety` | App content → Data safety: answer **No** to collecting and to sharing data |

Steps:

1. Create a developer account at [play.google.com/console](https://play.google.com/console) (one-off fee).
   New personal accounts must run a closed test with at least 12 testers for 14 days before
   publishing to everyone; Play Console walks you through it.
2. **Create app**: name *Lumora*, type *App*, *Free*.
3. Fill in the store listing and App content from the table above. Content rating: answer the
   questionnaire (no violence, no user-to-user chat, no ads) and Lumora rates *Everyone*.
   Target audience: 18 and over keeps the Families policy out of scope.
4. Turn on GitHub Pages (so the privacy policy link works), add the four signing secrets, push,
   and download the `.aab` from the Apps run.
5. **Testing → Closed testing → Create release**, upload the `.aab`, and keep **Play App Signing**
   switched on (Google holds the final key; yours becomes the *upload key*).
6. After the test period, **Production → Create release** with the same `.aab`, then send it for review.

Each new version: bump the version (the Android `versionCode` follows it automatically), push a
`v*` tag, and upload the new `.aab`.

Remake the graphics after design changes with `npm start` and
`node scripts/play-assets.mjs` (needs Playwright).
