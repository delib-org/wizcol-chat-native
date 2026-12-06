import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { GoogleAuthProvider, signInWithCredential, type Auth, type UserCredential } from 'firebase/auth';
import { isNativeApp } from './platform';

/**
 * Google blocks its OAuth page inside WebViews, so `signInWithPopup` fails in the
 * shell. This runs the native Google sheet, then hands the credential to the web
 * Firebase SDK so the rest of the app (onAuthStateChanged, `/api/session`)
 * keeps working unchanged.
 *
 * Usage in the web app:
 *   const cred = isNativeApp()
 *     ? await signInWithGoogleNative(auth)
 *     : await signInWithPopup(auth, new GoogleAuthProvider());
 */
export async function signInWithGoogleNative(auth: Auth): Promise<UserCredential> {
	if (!isNativeApp()) throw new Error('signInWithGoogleNative called outside the native app');

	const result = await FirebaseAuthentication.signInWithGoogle();
	const idToken = result.credential?.idToken;
	const accessToken = result.credential?.accessToken;
	if (!idToken) throw new Error('Native Google sign-in returned no idToken');

	const credential = GoogleAuthProvider.credential(idToken, accessToken);

	return signInWithCredential(auth, credential);
}

/** Sign out of the native Google session too, so the next sign-in shows the account picker. */
export async function signOutNative(): Promise<void> {
	if (!isNativeApp()) return;
	await FirebaseAuthentication.signOut();
}
