import Constants from 'expo-constants';
/**
 * DepartReady runtime config. The Python backend (api/coach.py, a
 * Vercel serverless function) serves POST /api/coach and calls Gemini
 * server side with the GEMINI_API_KEY environment variable. On web the
 * app calls the same origin /api/coach; set EXPO_PUBLIC_API_URL to the
 * deployed origin for native builds. Without a key or a reachable
 * endpoint the app uses its on-device demo coach and labels the
 * result DEMO. The Gemini key lives server-side only, never in app
 * code.
 */
export const API_BASE = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/$/, '');
export const backendUrl: string = API_BASE;
export const firebaseConfigured = false;
export const appName: string = Constants.expoConfig?.name ?? 'DepartReady';
export const appVersion: string = Constants.expoConfig?.version ?? '1.0.0';
