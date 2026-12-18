import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GhostButton, PrimaryButton, Rise, RouteCard, RouteTimeline, Screen, SectionTitle, StatusPill } from '@/components/ui';
import { computePlan, countdownLabel } from '@/lib/plan';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { MODE_LABEL, STATUS_LABEL, timeLabel } from '@/lib/types';

export default function TimelineScreen() {
  const router = useRouter();
  const { input, checked, recordHistory } = useApp();
  const [now, setNow] = useState(() => Date.now());
  const [refreshing, setRefreshing] = useState(false);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 20000);
    return () => clearInterval(id);
  }, []);
  const plan = useMemo(() => computePlan(input, now), [input, now]);
  const refresh = () => { setRefreshing(true); setNow(Date.now()); setTimeout(() => setRefreshing(false), 900); };
  const dest = input.destination.trim() || 'your destination';
  const packed = plan.checklist.filter((i) => checked.includes(i)).length;

  return (
    <Screen eyebrow="DEPARTREADY · TIMELINE" title="Your route out." sub={'By ' + MODE_LABEL[input.mode].toLowerCase() + ' to ' + dest + ', station by station.'}
      refreshing={refreshing} onRefresh={refresh}>
      <Rise index={0}>
        <RouteCard>
          <View style={styles.headRow}>
            <View>
              <Text style={styles.heroLabel}>LEAVE BY</Text>
              <Text style={styles.heroTime}>{timeLabel(plan.leaveByAt)}</Text>
            </View>
            <StatusPill status={plan.status} label={STATUS_LABEL[plan.status]} />
          </View>
          <Text style={styles.countdown}>{countdownLabel(plan.minutesToLeave)}</Text>
          <RouteTimeline stops={plan.stops} nowMs={now} />
        </RouteCard>
      </Rise>

      <Rise index={1}>
        <RouteCard>
          <Text style={type.subtitle}>Before the door</Text>
          <Text style={styles.body}>
            Packed {packed} of {plan.checklist.length}: {plan.checklist.join(', ').toLowerCase()}.
            {packed === plan.checklist.length ? ' Everything is ticked off.' : ' Tick items off on the Plan screen.'}
          </Text>
          <Text style={styles.body}>
            Travel {input.travelMin} minutes, buffer {input.bufferMin} minutes, arrive {timeLabel(plan.arrivalAt)}.
            Times come from what you entered, not live traffic, so give the route a quick check before you go.
          </Text>
        </RouteCard>
      </Rise>

      <SectionTitle>Next</SectionTitle>
      <PrimaryButton label="Ask the coach" tone="coral" onPress={() => {
        recordHistory('Timeline to ' + dest + ', leave ' + timeLabel(plan.leaveByAt), 'plan', input);
        router.replace('/coach');
      }} />
      <View style={styles.gap} />
      <GhostButton label="Back to plan" onPress={() => router.replace('/')} />
    </Screen>
  );
}
const styles = StyleSheet.create({
  headRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' },
  heroLabel: { ...type.label, color: palette.coralDeep },
  heroTime: { fontFamily: 'Outfit_800ExtraBold', fontSize: 44, lineHeight: 48, color: palette.ink },
  countdown: { ...type.bodyStrong, color: palette.inkSoft },
  body: { ...type.body, color: palette.body },
  gap: { height: 12 },
});
