import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Chip, Field, GlassCard, GhostButton, PrimaryButton, Rise, RouteCard, Screen, SectionTitle, StatusPill, Stepper } from '@/components/ui';
import { computePlan, countdownLabel } from '@/lib/plan';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { MODES, STATUS_LABEL, timeLabel } from '@/lib/types';

export default function PlanScreen() {
  const router = useRouter();
  const { input, setInput, checked, toggleChecked, saveTrip, recordHistory, reuseNote, reuseTick } = useApp();
  const r = useResponsive();
  const [now, setNow] = useState(() => Date.now());
  const [refreshing, setRefreshing] = useState(false);
  const [savedNote, setSavedNote] = useState<string | null>(null);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 20000);
    return () => clearInterval(id);
  }, []);
  const plan = useMemo(() => computePlan(input, now), [input, now]);
  const refresh = () => {
    setRefreshing(true);
    setNow(Date.now());
    setTimeout(() => setRefreshing(false), 900);
  };
  const arrivalIn = (hours: number) => {
    const d = new Date(Date.now() + hours * 60 * 60000);
    setInput({ arrival: String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') });
    setNow(Date.now());
  };
  const dest = input.destination.trim() || 'your destination';
  const packed = plan.checklist.filter((i) => checked.includes(i)).length;

  return (
    <Screen eyebrow="DEPARTREADY · PLAN" title="Leave on time." sub="One exact leave by time, worked backwards from when you must arrive."
      refreshing={refreshing} onRefresh={refresh}>
      {reuseNote && reuseTick > 0 ? (
        <View style={styles.reuseBanner}><Text style={styles.reuseText}>Loaded: {reuseNote}. The plan below now uses it.</Text></View>
      ) : null}

      <View style={r.twoPane ? styles.twoPane : styles.stack}>
        <View style={r.twoPane ? styles.pane : undefined}>
          <Rise index={0}>
            <GlassCard>
              <Text style={styles.heroLabel}>LEAVE BY</Text>
              <Text style={[type.heroTime, styles.heroTime]}>{timeLabel(plan.leaveByAt)}</Text>
              <View style={styles.heroRow}>
                <StatusPill status={plan.status} label={STATUS_LABEL[plan.status]} />
                <Text style={styles.countdown}>{countdownLabel(plan.minutesToLeave)}</Text>
              </View>
              <Text style={styles.heroSub}>
                Get ready at {timeLabel(plan.getReadyAt)} · arrive {dest} by {timeLabel(plan.arrivalAt)} with {input.bufferMin} minutes to spare.
              </Text>
            </GlassCard>
          </Rise>

          <Rise index={1}>
            <RouteCard>
              <Field label="Destination" placeholder="Office, station, airport, dinner…" value={input.destination}
                onChangeText={(v) => setInput({ destination: v })} autoCapitalize="words" />
              <Field label="Arrive by (24h HH:MM)" placeholder="09:30" value={input.arrival}
                onChangeText={(v) => setInput({ arrival: v })} keyboardType="numbers-and-punctuation" />
              {!plan.valid ? <Text style={styles.errorText}>Use 24 hour HH:MM, like 09:30 or 18:45. Showing a sample plan until then.</Text> : null}
              <View style={styles.chipRow}>
                <Chip label="In 1 hour" selected={false} onPress={() => arrivalIn(1)} />
                <Chip label="In 2 hours" selected={false} onPress={() => arrivalIn(2)} />
                <Chip label="In 4 hours" selected={false} onPress={() => arrivalIn(4)} />
              </View>
              <Text style={styles.fieldLabel}>HOW ARE YOU GOING?</Text>
              <View style={styles.chipRow}>
                {MODES.map((m) => (
                  <Chip key={m.id} label={m.label} icon={m.icon} selected={input.mode === m.id}
                    onPress={() => setInput({ mode: m.id })} />
                ))}
              </View>
              <View style={styles.stepperRow}>
                <Stepper label="TRAVEL" value={input.travelMin} unit="min" step={5} min={0} max={600}
                  onChange={(v) => setInput({ travelMin: v })} />
                <Stepper label="BUFFER" value={input.bufferMin} unit="min" step={5} min={0} max={180}
                  onChange={(v) => setInput({ bufferMin: v })} />
              </View>
            </RouteCard>
          </Rise>
        </View>

        <View style={r.twoPane ? styles.pane : undefined}>
          <Rise index={2}>
            <RouteCard>
              <View style={styles.packHead}>
                <Text style={type.subtitle}>Packing checklist</Text>
                <Text style={styles.packCount}>{packed}/{plan.checklist.length}</Text>
              </View>
              {plan.checklist.map((item) => {
                const done = checked.includes(item);
                return (
                  <Pressable key={item} accessibilityRole="checkbox" accessibilityState={{ checked: done }}
                    onPress={() => toggleChecked(item)} style={styles.checkRow}>
                    <View style={[styles.checkBox, done ? styles.checkBoxDone : null]}>
                      {done ? <Ionicons name="checkmark" size={16} color="#FFFFFF" /> : null}
                    </View>
                    <Text style={[styles.checkText, done ? styles.checkTextDone : null]}>{item}</Text>
                  </Pressable>
                );
              })}
              {packed === plan.checklist.length ? <Text style={styles.packedNote}>All packed. Bag by the door and you are set.</Text> : null}
            </RouteCard>
          </Rise>

          <Rise index={3}>
            <PrimaryButton label="See my timeline" tone="coral" onPress={() => {
              recordHistory('Plan to ' + dest + ', leave ' + timeLabel(plan.leaveByAt), 'plan', input);
              router.replace('/timeline');
            }} />
            <View style={styles.gap} />
            <GhostButton label="Save this trip" onPress={() => {
              const trip = saveTrip();
              recordHistory('Saved trip to ' + trip.destination, 'trip', input);
              setSavedNote('Saved ' + trip.destination + '. Find it any time in Trips.');
            }} />
            {savedNote ? <Text style={styles.savedNote}>{savedNote}</Text> : null}
          </Rise>
        </View>
      </View>

      <SectionTitle>How it works</SectionTitle>
      <Text style={styles.body}>
        Leave by = arrival, minus travel, minus buffer. Get ready starts a little earlier, sized to your transport.
        DepartReady does not read live traffic or transit delays, so check your route and keep the buffer honest.
      </Text>
    </Screen>
  );
}
const styles = StyleSheet.create({
  stack: { gap: 16 },
  twoPane: { flexDirection: 'row', gap: 16, alignItems: 'flex-start' },
  pane: { flex: 1, gap: 16, minWidth: 0 },
  reuseBanner: { backgroundColor: palette.greenSoft, borderRadius: 18, padding: 14 },
  reuseText: { ...type.bodyStrong, color: palette.greenDeep },
  heroLabel: { ...type.label, color: palette.coralDeep },
  heroTime: { color: palette.ink },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  countdown: { ...type.bodyStrong, color: palette.inkSoft },
  heroSub: { ...type.body, color: palette.inkSoft },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  fieldLabel: { ...type.label, color: palette.inkSoft, marginTop: 4 },
  stepperRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  errorText: { ...type.body, color: palette.error },
  packHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  packCount: { fontFamily: 'Outfit_800ExtraBold', fontSize: 16, color: palette.green },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  checkBox: { width: 28, height: 28, borderRadius: 9, borderWidth: 2, borderColor: palette.green, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.surface },
  checkBoxDone: { backgroundColor: palette.green },
  checkText: { ...type.body, color: palette.ink, flex: 1 },
  checkTextDone: { color: palette.inkLight, textDecorationLine: 'line-through' },
  packedNote: { ...type.bodyStrong, color: palette.green },
  gap: { height: 12 },
  savedNote: { ...type.bodyStrong, color: palette.green, marginTop: 10 },
  body: { ...type.body, color: palette.body },
});
