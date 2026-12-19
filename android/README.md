# Conceptify Android shell

This module packages the existing Vite application into a native Android APK using Android WebView and AndroidX WebKit's local asset loader. It does not load the application from a public website: the production Vite bundle is copied into the APK under `assets/www`.

## Build

From the repository root:

```sh
cd vidyadost-web
npm install
npm run build
cd ..
mkdir -p android/app/src/main/assets/www
cp -R vidyadost-web/dist/. android/app/src/main/assets/www/
cd android
gradle :app:lintDebug :app:testDebugUnitTest :app:assembleDebug
```

The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`. GitHub Actions runs the same pipeline and uploads that APK as the `Conceptify-Android-debug-APK` artifact.

## Notes

- The APK is an installable debug build signed with the Android debug key. It is suitable for device testing, not Play Store release.
- Web content is served from the HTTPS-style local origin `appassets.androidplatform.net`; app data stays in the WebView's local storage/IndexedDB on the device.
- External HTTP(S), telephone and email links are handed to Android. Local JSON backup selection uses the Android document picker.
- No remote AI endpoint, authentication backend or cloud sync is added by this wrapper. Features remain limited to those implemented in the web app.
