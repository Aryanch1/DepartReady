import { MODES, type DepartStatus, type TransportMode, type TripInput } from './types';

/** Minutes of getting-ready time before the leave by moment, per mode. */
export const PREP_MIN: Record<TransportMode, number> = {
  walk: 10, bus: 15, train: 15, drive: 10, bike: 12,
};

export const PACKING: Record<TransportMode, string[]> = {
  walk: ['Keys', 'Phone and charger', 'Water bottle', 'Comfortable shoes', 'Weather layer'],
  bus: ['Transit card or fare', 'Phone and charger', 'Keys', 'Water bottle', 'Headphones'],
  train: ['Ticket or transit card', 'Phone and charger', 'Keys', 'Water and a snack', 'Headphones or a book'],
  drive: ['Car keys', 'License and registration', 'Phone and charger', 'Water bottle', 'Sunglasses'],
  bike: ['Helmet', 'Bike lock', 'Lights charged', 'Water bottle', 'Repair kit or spare tube'],
};

export interface TimelineStop {
  id: string; title: string; detail: string; at: number; tone: 'prep' | 'leave' | 'travel' | 'buffer' | 'arrive';
}
export interface DepartPlan {
  arrivalAt: number; leaveByAt: number; getReadyAt: number;
  status: DepartStatus; minutesToLeave: number; minutesToArrival: number;
  stops: TimelineStop[]; checklist: string[]; valid: boolean;
}

/** Parse "HH:MM" (24h) into today's timestamp; null when malformed. */
export function parseArrival(arrival: string, now: Date): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(arrival.trim());
  if (!m) return null;
  const h = Number(m[1]); const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  const d = new Date(now);
  d.setHours(h, min, 0, 0);
  return d.getTime();
}

export function statusFor(minutesToLeave: number, prepMin: number): DepartStatus {
  if (minutesToLeave < -5) return 'late';
  if (minutesToLeave <= 5) return 'leavenow';
  if (minutesToLeave <= prepMin + 15) return 'getready';
  return 'relaxed';
}

export function computePlan(input: TripInput, nowMs: number): DepartPlan {
  const travel = Math.max(0, Math.min(600, Math.round(input.travelMin) || 0));
  const buffer = Math.max(0, Math.min(180, Math.round(input.bufferMin) || 0));
  const prep = PREP_MIN[input.mode];
  const parsed = parseArrival(input.arrival, new Date(nowMs));
  const valid = parsed !== null;
  const arrivalAt = parsed ?? nowMs + (travel + buffer + 60) * 60000;
  const leaveByAt = arrivalAt - (travel + buffer) * 60000;
  const getReadyAt = leaveByAt - prep * 60000;
  const minutesToLeave = Math.round((leaveByAt - nowMs) / 60000);
  const minutesToArrival = Math.round((arrivalAt - nowMs) / 60000);
  const verb = MODES.find((m) => m.id === input.mode)?.verb ?? 'Travel';
  const dest = input.destination.trim() || 'your destination';
  const stops: TimelineStop[] = [
    { id: 'ready', title: 'Get ready', detail: 'Pack, dress, final check. ' + prep + ' calm minutes.', at: getReadyAt, tone: 'prep' },
    { id: 'leave', title: 'Leave by', detail: 'Out the door. This is the one time that matters.', at: leaveByAt, tone: 'leave' },
    { id: 'travel', title: verb, detail: travel + ' minutes on the way to ' + dest + '.', at: leaveByAt, tone: 'travel' },
    { id: 'buffer', title: 'Buffer window', detail: buffer + ' spare minutes for delays, parking or a coffee.', at: arrivalAt - buffer * 60000, tone: 'buffer' },
    { id: 'arrive', title: 'Arrive', detail: 'At ' + dest + ', on time and unhurried.', at: arrivalAt, tone: 'arrive' },
  ];
  return {
    arrivalAt, leaveByAt, getReadyAt,
    status: statusFor(minutesToLeave, prep),
    minutesToLeave, minutesToArrival,
    stops, checklist: PACKING[input.mode], valid,
  };
}

export function countdownLabel(minutesToLeave: number): string {
  if (minutesToLeave > 90) return Math.floor(minutesToLeave / 60) + ' h ' + (minutesToLeave % 60) + ' min until you leave';
  if (minutesToLeave > 5) return minutesToLeave + ' minutes until you leave';
  if (minutesToLeave >= 0) return 'Leave in ' + minutesToLeave + (minutesToLeave === 1 ? ' minute' : ' minutes');
  const late = Math.abs(minutesToLeave);
  return late + (late === 1 ? ' minute' : ' minutes') + ' past your leave by time';
}
