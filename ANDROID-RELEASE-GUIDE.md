# AI Study Dost — GitHub build and release setup

Repository: `akaswising-ui/AI-Dost-Android` (currently private).

## First source upload

Upload the attached source archive `AI-Study-Dost-v1.4.2-source.zip` to the repository root. The workflow validates its SHA-256 before unpacking it. The pipeline intentionally skips build jobs until this archive exists in the repository.

## Automated build

After the source archive is committed, GitHub Actions builds the Android app on a hosted Ubuntu runner with JDK 17, Android SDK Platform 37 and Gradle 9.6.0. It runs Android unit tests, lint, backend unit tests, and produces a debug APK artifact for device testing.

## Add repository secrets

Go to **Settings → Secrets and variables → Actions → New repository secret**. Do not paste secrets into chat or commit them.

### Android upload signing (required for signed APK/AAB)

- `ANDROID_KEYSTORE_BASE64`: base64-encoded `.jks` upload keystore.
- `ANDROID_KEYSTORE_PASSWORD`: keystore password.
- `ANDROID_KEY_ALIAS`: key alias.
- `ANDROID_KEY_PASSWORD`: key password.

For a new app, generate a new upload key in a secure computer and back up the keystore offline. If the app already has a Play App Signing upload key, use that existing key; do not replace it casually.

Linux/macOS base64 example: `base64 -w 0 upload-key.jks` (macOS: `base64 < upload-key.jks | tr -d '\n'`).

### Firebase (optional)

- `GOOGLE_SERVICES_JSON_BASE64`: base64-encoded `google-services.json` matching application ID `com.aidstudydost.app`.

Store Firebase Admin/FCM credentials in the backend hosting provider's secret manager, never in source code or Android assets.

### Google Play (required for automatic Play upload)

- `PLAY_STORE_SERVICE_ACCOUNT_JSON`: service-account JSON key with the required Play Developer API permission for this app.

The app must first exist in Play Console and the service account must be granted release permissions.

## Run a test build

1. Open **Actions → AI Study Dost Android CI and Release**.
2. Select **Run workflow**, keep Play track at `none`.
3. Download `ai-study-dost-1.4.2-builds` from the finished run.
4. Install the debug APK on a test phone. This APK is for testing, not public distribution.

## Signed GitHub Release

After configuring all four Android signing secrets, push a tag such as `v1.4.2`. The workflow creates a GitHub Release with the signed APK and AAB only after the Android and backend jobs pass.

The repository remains private. GitHub Releases from a private repo are not publicly downloadable. Do not change repository visibility without explicitly deciding to expose the source code as well.

## Google Play publishing

Use **Run workflow** and select `internal`, `alpha`, `beta`, or `production`. Production uses a 10% staged rollout. A real public launch also requires the Play Console listing, privacy policy, Data safety form, content rating, app-access declarations, target API compliance, and review approval.

## Backend production deployment

The workflow tests the FastAPI backend; it does not provision a public server. Deploy `backend/` to an HTTPS host with PostgreSQL, SMTP, a strong `JWT_SECRET`, AI provider credentials, monitoring, backups and rate limiting. Configure the app's backend URL from **Profile → AI Server Settings**. AI chat, cloud sync, account services and server OCR are not production-connected until this HTTPS endpoint is deployed and configured.
