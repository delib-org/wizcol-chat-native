# Web-side changes for the native shell

## Done (delib-org/discussion, `apps/chat`)

- `src/lib/native/`: app detection, native FCM token, notification taps, icon badge,
  native Google sign-in. Plugins are loaded only inside the app.
- `src/lib/push.ts`: uses the native token in the app; every `/api/push` call sends `platform`.
- `/api/push` + `pushActions.ts`: store `platform: 'web' | 'ios' | 'android'` on `pushNotifications/{token}`.
- `signin` and `invite/[token]`: `signInWithGoogle()` (popup on the web, native sheet in the app).
- `AppShellSync.svelte`: icon badge follows the unread count; push taps navigate; token refresh re-registers.
- Sign-out also ends the native Google session.

## Still open

1. **Badge while the app is closed.** The sender (`functions/src/fn_notifications.ts` in Freedi-app)
   should add the recipient's unread count:
   `apns.payload.aps.badge` and `android.notification.notificationCount`.
   Until then the badge updates when the app is opened.
2. **App links.** Serve `well-known/apple-app-site-association` and `well-known/assetlinks.json`
   from the chat site at `/.well-known/` once the Apple Team ID and the Play signing SHA-256 exist.
3. **Google Play requirements:** privacy policy page, in-app account deletion + a public page
   explaining it, report / block for user content.
4. `PushPlatform` type should move to `@freedi/shared-types`.
