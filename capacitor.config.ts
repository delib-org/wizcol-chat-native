import type { CapacitorConfig } from '@capacitor/cli';

/**
 * WizCol Chat native shell.
 *
 * The chat web app is server-rendered (SvelteKit + adapter-node), so the shell
 * loads the live site instead of bundling a copy. `www/` holds only the offline
 * fallback page that Capacitor shows if the site cannot be reached.
 *
 * CHAT_URL is read at `npx cap sync` time. Default is a guess — confirm the
 * production chat address before the first store build.
 */
const chatUrl = process.env.CHAT_URL ?? 'https://wizcol-chat.web.app';

const config: CapacitorConfig = {
	appId: process.env.APP_ID ?? 'org.wizcol.chat',
	appName: 'WizCol Chat',
	webDir: 'www',
	server: {
		url: chatUrl,
		// Plain http is allowed only for local dev (npm run dev:ios / dev:android).
		cleartext: chatUrl.startsWith('http:'),
		errorPath: 'index.html',
	},
	ios: {
		contentInset: 'automatic',
		limitsNavigationsToAppBoundDomains: false,
	},
	android: {
		allowMixedContent: false,
	},
	plugins: {
		SplashScreen: {
			launchShowDuration: 800,
			backgroundColor: '#ffffff',
		},
		FirebaseMessaging: {
			// Show banner + sound + icon badge also while the app is in the foreground.
			presentationOptions: ['badge', 'sound', 'alert'],
		},
		FirebaseAuthentication: {
			// Native sign-in only returns the Google credential; the web app then
			// calls signInWithCredential so the web Firebase SDK owns the session.
			skipNativeAuth: true,
			providers: ['google.com'],
		},
	},
};

export default config;
