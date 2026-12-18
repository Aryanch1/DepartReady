import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { GhostButton, RouteCard, Screen, SectionTitle } from '@/components/ui';
import { palette, type } from '@/lib/theme';
import { DISCLAIMER } from '@/lib/types';

const QA: [string, string][] = [
  ['How is leave by worked out?', 'Arrival time, minus your travel minutes, minus your buffer. Get ready starts a little before that, sized to your transport, so packing never eats the journey.'],
  ['What do the statuses mean?', 'Relaxed means plenty of time. Get ready means start packing and dressing. Leave now means out the door in the next few minutes. Running late means the leave by time has passed, so send the coach message and travel normally.'],
  ['How much buffer should I keep?', 'For walking and driving, 5 to 10 minutes covers most surprises. For buses and trains, keep at least the gap between services, so one missed departure still gets you there.'],
  ['Does DepartReady read live traffic?', 'No. It plans from the times you enter and says so plainly. Check your maps or transit app before you leave, especially for flights and interviews.'],
  ['Does the coach need internet?', 'No. The labelled DEMO coach runs on your device. When the Python backend is connected, the coach can answer live through it, with the Gemini key held server side only.'],
  ['Is my data saved?', 'Plan selections start fresh every visit. Saved trips and history stay on this device, and under your own account only when accounts are configured. No passwords are ever stored by the app itself.'],
];
export default function HelpScreen() {
  const router = useRouter();
  return (
    <Screen eyebrow="DEPARTREADY · HELP" title="Plain answers." sub="How leave by times, buffers, statuses and the coach work.">
      {QA.map(([q, a]) => (
        <RouteCard key={q}>
          <Text style={styles.q}>{q}</Text>
          <Text style={styles.body}>{a}</Text>
        </RouteCard>
      ))}
      <SectionTitle>Good to know</SectionTitle>
      <Text style={styles.body}>{DISCLAIMER}</Text>
      <GhostButton label="Back to plan" onPress={() => router.replace('/')} />
    </Screen>
  );
}
const styles = StyleSheet.create({
  q: { ...type.subtitle, color: palette.greenDeep },
  body: { ...type.body, color: palette.body },
});
