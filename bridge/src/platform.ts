import { Capacitor } from '@capacitor/core';

export type NativePlatform = 'ios' | 'android';
export type ClientPlatform = NativePlatform | 'web';

/** True only inside the WizCol Chat native shell (iOS or Android). */
export function isNativeApp(): boolean {
	return Capacitor.isNativePlatform();
}

/** 'ios' | 'android' inside the shell, 'web' in any browser or PWA. */
export function getClientPlatform(): ClientPlatform {
	const platform = Capacitor.getPlatform();
	if (platform === 'ios' || platform === 'android') return platform;

	return 'web';
}
