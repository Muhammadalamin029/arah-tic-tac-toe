# Publishing to Google Play

Everything the Play Console asks for is in this repo:

| What | Where |
|---|---|
| App icon (512×512) | `store/play-icon-512.png` |
| Feature graphic (1024×500) | `store/feature-graphic-1024x500.png` |
| Phone screenshots (1080×1920) | `store/screenshots/` |
| Title, short & full description | `store/listing.md` |
| Content rating, data safety, target audience answers | `store/play-console-answers.md` |
| Privacy policy page | `docs/privacy-policy.html` |
| Launcher / adaptive / splash icons | `assets/` (regenerate with `python3 scripts/make_icons.py assets`) |

## 1. Host the privacy policy
1. Replace `SUPPORT_EMAIL` in `docs/privacy-policy.html` and `docs/index.html` with your support email.
2. Push to GitHub → repo **Settings → Pages** → Source: *Deploy from a branch*, branch `main`, folder `/docs`.
3. Your URL will be `https://muhammadalamin029.github.io/arah-tic-tac-toe/` (the repo must be public for free GitHub Pages).

## 2. Build the release bundle (.aab)
```bash
npm install
npx eas build --platform android --profile production
```
- First run: let EAS link the project (`eas init`) and answer **Yes** to "Generate a new Android Keystore?". EAS stores the upload key for you — don't lose access to the Expo account `ameenumhusah`.
- `versionCode` is managed remotely by EAS and auto-incremented on every production build. For a new public version, also bump `expo.version` in `app.json` (e.g. 1.0.1).
- Download the `.aab` from the build page when it finishes.

## 3. Create the app in Play Console
1. https://play.google.com/console → **Create app** → name *Arah Tic Tac Toe*, language en-US, **Game**, **Free**.
2. Complete **Dashboard → Set up your app** using `store/play-console-answers.md`.
3. **Store presence → Main store listing**: paste text from `store/listing.md`, upload the icon, feature graphic and screenshots.
4. Keep **Play App Signing** enabled (default). The EAS keystore becomes your upload key.

## 4. Testing and release
New personal developer accounts must run a **closed test with at least 12 testers for 14 continuous days** before production access is granted.
1. **Testing → Internal testing** → create release → upload the `.aab` → roll out (quick sanity check on your own device).
2. **Testing → Closed testing** → add ≥12 tester emails/Google Group → upload the same `.aab` → roll out, wait 14 days.
3. **Production → Apply for production access**, then create the production release.

## Optional: upload from the CLI
After the app exists in Play Console and you've uploaded the first `.aab` manually once, you can submit later builds with:
```bash
npx eas submit --platform android --profile production
```
This needs a Google Cloud service-account JSON key saved as `google-service-account.json` in the project root (git-ignored) with access granted in Play Console → Users and permissions. It uploads as a draft to the internal track.
