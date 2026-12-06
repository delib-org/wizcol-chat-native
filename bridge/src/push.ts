import { FirebaseMessaging } from '@capacitor-firebase/messaging';
import type { PluginListenerHandle } from '@capacitor/core';
import { getClientPlatform, isNativeApp, type NativePlatform } from './platform';

export type NativeTokenResult =
	| { ok: true; token: string; platform: NativePlatform }
	| { ok: false; reason: string };

/**
 * Ask for notification permission and mint a native FCM token.
 * The token is the same kind the web app already stores in
 * `pushNotifications/{token}` via `/api/push`, so the existing sender reaches it.
 * Call from a user gesture (same as the web flow).
 */
export async function getNativePushToken(): Promise<NativeTokenResult> {
	if (!isNativeApp()) return { ok: false, reason: 'not-native' };

	try {
		const permission = await FirebaseMessaging.requestPermissions();
		if (permission.receive !== 'granted') return { ok: false, reason: 'permission-denied' };

		const { token } = await FirebaseMessaging.getToken();
		if (!token) return { ok: false, reason: 'no-token' };

		return { ok: true, token, platform: getClientPlatform() as NativePlatform };
	} catch (error) {
		return { ok: false, reason: error instanceof Error ? error.message : 'unknown-error' };
	}
}

/** FCM can rotate the token; re-register it with the server when that happens. */
export async function onNativeTokenRefresh(
	callback: (token: string) => void,
): Promise<PluginListenerHandle | null> {
	if (!isNativeApp()) return null;

	return FirebaseMessaging.addListener('tokenReceived', (event) => callback(event.token));
}

function readUrl(data: unknown): string | null {
	if (typeof data !== 'object' || data === null) return null;
	const url = (data as Record<string, unknown>).url;

	return typeof url === 'string' && url.length > 0 ? url : null;
}

/**
 * Called when the user taps a notification. The sender already puts the target
 * page in `data.url`; the web app should navigate there (e.g. SvelteKit `goto`).
 */
export async function onNotificationTap(
	callback: (url: string) => void,
): Promise<PluginListenerHandle | null> {
	if (!isNativeApp()) return null;

	return FirebaseMessaging.addListener('notificationActionPerformed', (event) => {
		const url = readUrl(event.notification.data);
		if (url) callback(url);
	});
}

/** Clear delivered notifications from the tray (e.g. when the notification center is opened). */
export async function clearDeliveredNotifications(): Promise<void> {
	if (!isNativeApp()) return;
	await FirebaseMessaging.removeAllDeliveredNotifications();
}

/** Stop push on this device (sign-out). */
export async function deleteNativePushToken(): Promise<void> {
	if (!isNativeApp()) return;
	await FirebaseMessaging.deleteToken();
}

/**
 * Android 8+ only shows a notification if its channel exists. The current sender
 * uses `channelId: 'freedi_replies'`; create it once at app start.
 */
export async function ensureAndroidChannel(): Promise<void> {
	if (!isNativeApp() || getClientPlatform() !== 'android') return;
	await FirebaseMessaging.createChannel({
		id: 'freedi_replies',
		name: 'Replies',
		description: 'New replies in discussions you follow',
		importance: 4,
		visibility: 1,
	});
}
