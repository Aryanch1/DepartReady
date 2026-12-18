import { computePlan, countdownLabel } from './plan';
import { MODE_LABEL, timeLabel, type CoachKind, type CoachResult, type TripInput } from './types';

/**
 * Labelled DEMO coach: honest rule based plain words built on device
 * from the same plan the app shows. The live route is the Python
 * backend (api/coach.py) calling Gemini server side.
 */
export function demoCoach(kind: CoachKind, input: TripInput, note: string, nowMs: number = Date.now()): CoachResult {
  const plan = computePlan(input, nowMs);
  const dest = input.destination.trim() || 'your destination';
  const leave = timeLabel(plan.leaveByAt);
  const arrive = timeLabel(plan.arrivalAt);
  const ready = timeLabel(plan.getReadyAt);
  let message: string;
  if (kind === 'runninglate') {
    message = 'Hi, quick heads up from me: I am heading to ' + dest + ' by ' + MODE_LABEL[input.mode].toLowerCase()
      + ' and my leave by time was ' + leave + '. I may arrive a little after ' + arrive
      + '. I will update you when I am close. Sorry for the delay, and thank you for understanding.';
  } else if (kind === 'checklist') {
    message = 'Packing for the ' + MODE_LABEL[input.mode].toLowerCase() + ' trip to ' + dest + ': '
      + plan.checklist.join(', ').toLowerCase() + '. Lay it all by the door at ' + ready
      + ' so leaving at ' + leave + ' takes ten seconds, not ten minutes.';
  } else {
    message = 'Leave by ' + leave + ' to reach ' + dest + ' by ' + arrive + '. Start getting ready at '
      + ready + ', travel ' + input.travelMin + ' minutes by ' + MODE_LABEL[input.mode].toLowerCase()
      + ', and keep your ' + input.bufferMin + ' minute buffer untouched. Right now: '
      + countdownLabel(plan.minutesToLeave).toLowerCase() + '.';
  }
  const cleanNote = note.trim();
  if (cleanNote) message += '\n\n' + cleanNote;
  const tips = [
    'Put keys, bag and shoes by the door before your get ready time.',
    'A buffer you protect beats a shortcut you hope for.',
    'Check live traffic or transit delays before you walk out.',
  ];
  return { message, tips, source: 'demo' };
}

export function demoAnswer(question: string, input: TripInput, nowMs: number = Date.now()): string {
  const q = question.toLowerCase();
  const plan = computePlan(input, nowMs);
  if (q.includes('buffer')) {
    return 'Your buffer is ' + input.bufferMin + ' minutes of spare time between arriving in the area and your '
      + timeLabel(plan.arrivalAt) + ' arrival. For trains and buses, one missed departure usually eats 10 to 20 minutes, so size the buffer to the gap between services.';
  }
  if (q.includes('late') || q.includes('miss')) {
    return 'If you are running late, send the running late message from the coach kinds above, then travel normally. Rushing rarely saves more than two or three minutes and adds real risk.';
  }
  if (q.includes('pack') || q.includes('bring') || q.includes('checklist')) {
    return 'For this ' + MODE_LABEL[input.mode].toLowerCase() + ' trip: ' + plan.checklist.join(', ') + '. Tick items off on the Plan screen as they go in your bag.';
  }
  return 'Leave by ' + timeLabel(plan.leaveByAt) + ', start getting ready at ' + timeLabel(plan.getReadyAt)
    + ', and you reach ' + (input.destination.trim() || 'your destination') + ' by ' + timeLabel(plan.arrivalAt)
    + ' with ' + input.bufferMin + ' minutes to spare. Ask me about buffers, packing, or running late.';
}
