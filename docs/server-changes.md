# Changes needed in the chat web app and the push sender

The shell works only after these small changes land in the chat web app (today `apps/chat` in
Freedi-app; later its own repo). None of them change behaviour on the web.

## 1. Install the bridge

```bash
npm i @capacitor/core @capacitor-firebase/messaging @capacitor-firebase/authentication \
      @capawesome/capacitor-badge ../wizcol-chat-native/bridge   # or the published package
```

Capacitor plugins injected by the native shell are reached through these JS packages, so the
web app must import them (dynamic import keeps them out of the web first-paint bundle).

## 2. Push token (`src/lib/push.ts`)

```ts
import { isNativeApp, getNativePushToken } from '@wizcol/chat-native-bridge';

export async function ensurePushToken(): Promise<TokenResult> {
	if (isNativeApp()) {
		const r = await getNativePushToken();
		return r.ok ? { ok: true, token: r.token } : r;
	}
	// ...existing web flow unchanged
}
```

`getPushSupport()` must return `{ supported: true }` inside the app (today it says
`ios-needs-install` / `no-service-worker`).

Send the platform with the token: `postPush({ action: 'register', token, platform })`, and store
it on `pushNotifications/{token}` (`platform: 'web' | 'ios' | 'android'`). Useful for analytics and
for cleaning tokens; FCM itself routes all three. **The type belongs in `@freedi/shared-types`.**

## 3. Notification tap + token refresh (root `+layout.svelte`, on mount)

```ts
onNotificationTap((url) => goto(new URL(url, location.origin).pathname));
onNativeTokenRefresh((token) => postPush({ action: 'register', token }));
ensureAndroidChannel();
```

## 4. Google sign-in (`routes/signin`, `routes/invite/[token]`)

```ts
const cred = isNativeApp()
	? await signInWithGoogleNative(auth)
	: await signInWithPopup(auth, new GoogleAuthProvider());
// rest unchanged: getIdToken → /api/session
```

On sign-out also call `signOutNative()` and `deleteNativePushToken()`.

## 5. Icon badge

Client: wherever `unreadCount` changes (`stores/notifications.ts`), call `setAppBadge($unreadCount)`.

Sender (`functions/src/fn_notifications.ts`, the `fcmMessages` map): the unread count per user
already exists for the bell. Add it to the payload:

```ts
apns: {
	headers: { 'apns-priority': '10' },
	payload: { aps: { 'mutable-content': 1, sound: 'default', badge: unreadCount } },
},
android: {
	priority: 'high',
	notification: { channelId: 'freedi_replies', tag, clickAction: 'OPEN_DISCUSSION', notificationCount: unreadCount },
},
```

Note: `clickAction: 'OPEN_DISCUSSION'` needs a matching intent filter, or should be removed for
native Android so a tap opens the main activity (and `notificationActionPerformed` fires).

## 6. App links

Serve `well-known/apple-app-site-association` (no extension, `Content-Type: application/json`) and
`well-known/assetlinks.json` from the chat site at `/.well-known/`. Fill in the Apple Team ID and
the Play app-signing SHA-256.
