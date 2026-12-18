import Constants from 'expo-constants';

export type TransportMode = 'walk' | 'bus' | 'train' | 'drive' | 'bike';
export const MODES: { id: TransportMode; label: string; icon: string; verb: string }[] = [
  { id: 'walk', label: 'Walk', icon: 'walk', verb: 'Walk' },
  { id: 'bus', label: 'Bus', icon: 'bus', verb: 'Ride the bus' },
  { id: 'train', label: 'Train', icon: 'train', verb: 'Ride the train' },
  { id: 'drive', label: 'Drive', icon: 'car', verb: 'Drive' },
  { id: 'bike', label: 'Bike', icon: 'bicycle', verb: 'Ride your bike' },
];
export const MODE_LABEL: Record<TransportMode, string> = {
  walk: 'Walk', bus: 'Bus', train: 'Train', drive: 'Drive', bike: 'Bike',
};

export interface TripInput {
  destination: string;
  /** Desired arrival, 24h "HH:MM" local. */
  arrival: string;
  travelMin: number;
  bufferMin: number;
  mode: TransportMode;
}
export interface SavedTrip extends TripInput { id: string; savedAt: number; }

export type DepartStatus = 'relaxed' | 'getready' | 'leavenow' | 'late';
export const STATUS_LABEL: Record<DepartStatus, string> = {
  relaxed: 'Relaxed', getready: 'Get ready', leavenow: 'Leave now', late: 'Running late',
};

export type HistoryKind = 'plan' | 'trip' | 'coach';
export interface HistoryEntry {
  id: string; at: number; title: string; kind: HistoryKind;
  /** JSON snapshot of the TripInput, for one tap reuse. */
  detail: string | null;
}

export type CoachKind = 'plan' | 'runninglate' | 'checklist';
export interface CoachResult { message: string; tips: string[]; source: 'live' | 'demo'; }
export const COACH_KINDS: { id: CoachKind; label: string }[] = [
  { id: 'plan', label: 'Plain words plan' },
  { id: 'runninglate', label: 'Running late message' },
  { id: 'checklist', label: 'Packing checklist' },
];

export const DISCLAIMER = 'DepartReady plans from the times you enter. It does not read live traffic, transit delays or weather, so check your route before you leave and keep a buffer for anything important.';
export const DEMO_NOTE = 'The coach runs on a labelled DEMO on-device engine until the Python backend is connected with its server side key. Leave by times, the timeline, checklists and saved trips work fully on device either way.';

export function timeLabel(at: number): string {
  const d = new Date(at); const h24 = d.getHours(); const h = h24 % 12 === 0 ? 12 : h24 % 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  return h + ':' + m + ' ' + (h24 >= 12 ? 'PM' : 'AM');
}
export function dateLabel(at: number): string {
  return new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
export const appVersionLabel: string = Constants.expoConfig?.version ?? '1.0.0';
