import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { firebaseConfigured } from './config';
import { auth, db, createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut as firebaseSignOut, updateProfile, type User } from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from './firebase';
import { signInWithGoogle } from './google';
import type { HistoryEntry, SavedTrip, TripInput } from './types';

const HISTORY_KEY = 'departready:history:v1';
const TRIPS_KEY = 'departready:trips:v1';
const HISTORY_LIMIT = 40;
const TRIPS_LIMIT = 30;

/** Fresh selections every visit: a sensible default arrival two hours out. */
export function defaultInput(): TripInput {
  const d = new Date(Date.now() + 2 * 60 * 60000);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return { destination: '', arrival: hh + ':' + mm, travelMin: 30, bufferMin: 10, mode: 'train' };
}

export interface AuthUser { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }
export interface AppState {
  history: HistoryEntry[]; savedTrips: SavedTrip[];
  input: TripInput; checked: string[];
  reuseNote: string | null; reuseTick: number;
  user: AuthUser | null; authReady: boolean; guest: boolean;
  signIn: () => Promise<void>; signInWithEmail: (e: string, p: string) => Promise<void>;
  signUpWithEmail: (n: string, e: string, p: string) => Promise<void>;
  updateDisplayName: (n: string) => Promise<void>; setAvatarData: (d: string) => Promise<void>;
  sendPasswordReset: () => Promise<void>; resetPasswordForEmail: (e: string) => Promise<void>;
  signOut: () => Promise<void>; continueAsGuest: () => void;
  setInput: (patch: Partial<TripInput>) => void; toggleChecked: (item: string) => void;
  resetPlan: () => void;
  saveTrip: () => SavedTrip; deleteTrip: (id: string) => void; loadTrip: (trip: TripInput, title: string) => void;
  recordHistory: (title: string, kind: HistoryEntry['kind'], input?: TripInput | null) => void;
  reuseHistory: (entry: HistoryEntry) => boolean;
  clearHistory: () => void;
}
const AppContext = createContext<AppState | null>(null);
function loadJson<T>(raw: string | null): T | null { if (!raw) return null; try { return JSON.parse(raw) as T; } catch { return null; } }
function uid(prefix: string): string { return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
async function upsertProfile(u: User): Promise<void> {
  if (!firebaseConfigured) return;
  try { const ref = doc(db, 'users', u.uid); const snap = await getDoc(ref); const base = { displayName: u.displayName ?? '', email: u.email ?? '', photoURL: u.photoURL ?? '', lastLoginAt: serverTimestamp() }; if (!snap.exists()) await setDoc(ref, { ...base, createdAt: serverTimestamp() }); else await setDoc(ref, base, { merge: true }); } catch { /* best effort */ }
}
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [savedTrips, setSavedTrips] = useState<SavedTrip[]>([]);
  // Plan selections live in memory only: every visit starts fresh, history and saved trips persist.
  const [input, setInputState] = useState<TripInput>(() => defaultInput());
  const [checked, setChecked] = useState<string[]>([]);
  const [reuseNote, setReuseNote] = useState<string | null>(null);
  const [reuseTick, setReuseTick] = useState(0);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [guest, setGuest] = useState(false);
  const loadedRef = useRef(false);
  useEffect(() => { void (async () => {
    const [hRaw, tRaw] = await Promise.all([AsyncStorage.getItem(HISTORY_KEY), AsyncStorage.getItem(TRIPS_KEY)]);
    setHistory(loadJson<HistoryEntry[]>(hRaw) ?? []);
    setSavedTrips(loadJson<SavedTrip[]>(tRaw) ?? []);
    loadedRef.current = true;
  })(); }, []);
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history)).catch(() => undefined); }, [history]);
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(TRIPS_KEY, JSON.stringify(savedTrips)).catch(() => undefined); }, [savedTrips]);
  useEffect(() => {
    let alive = true; void auth.authStateReady().then(() => { if (alive) setAuthReady(true); });
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) { setUser(null); return; }
      setUser({ uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL, provider: u.providerData[0]?.providerId ?? null }); void upsertProfile(u);
      if (!firebaseConfigured) return;
      void (async () => { try { const snap = await getDoc(doc(db, 'users', u.uid)); if (snap.exists()) { const d = snap.data(); setUser((prev) => (prev && prev.uid === u.uid ? { ...prev, name: (d.displayName as string) || prev.name, photo: (d.photoData as string) || prev.photo } : prev)); } } catch { /* keep */ } })();
    });
    return () => { alive = false; unsub(); };
  }, []);
  const signIn = useCallback(async () => { await signInWithGoogle(); }, []);
  const signInWithEmail = useCallback(async (e: string, p: string) => { await signInWithEmailAndPassword(auth, e.trim(), p); }, []);
  const signUpWithEmail = useCallback(async (n: string, e: string, p: string) => { const cred = await createUserWithEmailAndPassword(auth, e.trim(), p); const clean = n.trim(); if (clean) { await updateProfile(cred.user, { displayName: clean }); setUser({ uid: cred.user.uid, name: clean, email: cred.user.email, photo: null, provider: 'password' }); } }, []);
  const updateDisplayName = useCallback(async (n: string) => { const cu = auth.currentUser; if (!cu) return; const clean = n.trim(); await updateProfile(cu, { displayName: clean }); if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { displayName: clean }, { merge: true }); setUser((prev) => (prev ? { ...prev, name: clean } : prev)); }, []);
  const setAvatarData = useCallback(async (d: string) => { const cu = auth.currentUser; if (!cu) return; if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { photoData: d }, { merge: true }); setUser((prev) => (prev ? { ...prev, photo: d } : prev)); }, []);
  const sendPasswordReset = useCallback(async () => { const cu = auth.currentUser; if (!cu?.email) return; await sendPasswordResetEmail(auth, cu.email); }, []);
  const resetPasswordForEmail = useCallback(async (e: string) => { await sendPasswordResetEmail(auth, e.trim()); }, []);
  const signOut = useCallback(async () => { await firebaseSignOut(auth); setGuest(false); }, []);
  const continueAsGuest = useCallback(() => { setGuest(true); }, []);
  const setInput = useCallback((patch: Partial<TripInput>) => {
    setInputState((prev) => ({ ...prev, ...patch }));
    if (patch.mode) setChecked([]);
  }, []);
  const toggleChecked = useCallback((item: string) => {
    setChecked((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]));
  }, []);
  const resetPlan = useCallback(() => { setInputState(defaultInput()); setChecked([]); }, []);
  const recordHistory = useCallback((title: string, kind: HistoryEntry['kind'], snap: TripInput | null = null) => {
    setHistory((prev) => [{ id: uid('h'), at: Date.now(), title, kind, detail: snap ? JSON.stringify(snap) : null }, ...prev].slice(0, HISTORY_LIMIT));
  }, []);
  const saveTrip = useCallback((): SavedTrip => {
    const trip: SavedTrip = { ...input, destination: input.destination.trim() || 'Saved trip', id: uid('t'), savedAt: Date.now() };
    setSavedTrips((prev) => [trip, ...prev].slice(0, TRIPS_LIMIT));
    return trip;
  }, [input]);
  const deleteTrip = useCallback((id: string) => { setSavedTrips((prev) => prev.filter((t) => t.id !== id)); }, []);
  const loadTrip = useCallback((trip: TripInput, title: string) => {
    setInputState({ destination: trip.destination, arrival: trip.arrival, travelMin: trip.travelMin, bufferMin: trip.bufferMin, mode: trip.mode });
    setChecked([]);
    setReuseNote(title);
    setReuseTick((t) => t + 1);
  }, []);
  const clearHistory = useCallback(() => setHistory([]), []);
  const reuseHistory = useCallback((entry: HistoryEntry): boolean => {
    const snap = loadJson<TripInput>(entry.detail);
    if (!snap) return false;
    loadTrip(snap, entry.title);
    return true;
  }, [loadTrip]);
  const value: AppState = useMemo(() => ({ history, savedTrips, input, checked, reuseNote, reuseTick, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, setInput, toggleChecked, resetPlan, saveTrip, deleteTrip, loadTrip, recordHistory, reuseHistory, clearHistory }), [history, savedTrips, input, checked, reuseNote, reuseTick, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, setInput, toggleChecked, resetPlan, saveTrip, deleteTrip, loadTrip, recordHistory, reuseHistory, clearHistory]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp(): AppState { const ctx = useContext(AppContext); if (!ctx) throw new Error('useApp must be used inside AppProvider'); return ctx; }
