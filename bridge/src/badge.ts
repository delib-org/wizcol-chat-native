import { Badge } from '@capawesome/capacitor-badge';
import { isNativeApp } from './platform';

/**
 * Set the app-icon badge to the unread count. Outside the shell this falls back
 * to the Badging API (installed PWAs on desktop / iOS 16.4+), and otherwise does nothing.
 */
export async function setAppBadge(count: number): Promise<void> {
	const safeCount = Math.max(0, Math.floor(count));

	if (isNativeApp()) {
		const { isSupported } = await Badge.isSupported();
		if (!isSupported) return;
		if (safeCount === 0) await Badge.clear();
		else await Badge.set({ count: safeCount });

		return;
	}

	const nav = typeof navigator === 'undefined' ? null : (navigator as Navigator & {
		setAppBadge?: (n?: number) => Promise<void>;
		clearAppBadge?: () => Promise<void>;
	});
	if (!nav?.setAppBadge) return;
	if (safeCount === 0) await nav.clearAppBadge?.();
	else await nav.setAppBadge(safeCount);
}
