import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GhostButton, Rise, RouteCard, Screen, SectionTitle } from '@/components/ui';
import { computePlan } from '@/lib/plan';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { MODE_LABEL, dateLabel, timeLabel } from '@/lib/types';

export default function TripsScreen() {
  const router = useRouter();
  const { savedTrips, history, loadTrip, deleteTrip, reuseHistory, clearHistory } = useApp();
  const [note, setNote] = useState<string | null>(null);
  const [now] = useState(() => Date.now());

  return (
    <Screen eyebrow="DEPARTREADY · TRIPS" title="Saved trips." sub="Regular journeys, ready in one tap. History keeps every plan you made.">
      {note ? <View style={styles.banner}><Text style={styles.bannerText}>{note}</Text></View> : null}

      <SectionTitle>Saved</SectionTitle>
      {savedTrips.length === 0 ? (
        <RouteCard>
          <Text style={styles.body}>No saved trips yet. Plan a journey on the Plan screen and tap Save this trip, and it will wait for you here.</Text>
          <GhostButton label="Plan a trip" onPress={() => router.replace('/')} />
        </RouteCard>
      ) : savedTrips.map((trip, i) => {
        const plan = computePlan(trip, now);
        return (
          <Rise key={trip.id} index={i}>
            <RouteCard>
              <View style={styles.rowHead}>
                <Text style={styles.tripName}>{trip.destination}</Text>
                <Text style={styles.leaveBy}>Leave {timeLabel(plan.leaveByAt)}</Text>
              </View>
              <Text style={styles.body}>
                {MODE_LABEL[trip.mode]} · arrive {timeLabel(plan.arrivalAt)} · travel {trip.travelMin} min · buffer {trip.bufferMin} min · saved {dateLabel(trip.savedAt)}
              </Text>
              <View style={styles.rowActions}>
                <Pressable accessibilityRole="button" style={styles.useBtn}
                  onPress={() => { loadTrip(trip, 'Trip to ' + trip.destination); router.replace('/'); }}>
                  <Ionicons name="play" size={16} color="#FFFFFF" />
                  <Text style={styles.useText}>Use this trip</Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={'Delete trip to ' + trip.destination}
                  style={styles.deleteBtn}
                  onPress={() => { deleteTrip(trip.id); setNote('Deleted the trip to ' + trip.destination + '.'); }}>
                  <Ionicons name="trash-outline" size={18} color={palette.error} />
                </Pressable>
              </View>
            </RouteCard>
          </Rise>
        );
      })}

      <SectionTitle>History</SectionTitle>
      {history.length === 0 ? (
        <RouteCard><Text style={styles.body}>Nothing here yet. Plans, saved trips and coach drafts will appear here for one tap reuse.</Text></RouteCard>
      ) : (
        <RouteCard>
          {history.map((h) => (
            <Pressable key={h.id} accessibilityRole="button" style={styles.histRow}
              onPress={() => {
                if (reuseHistory(h)) router.replace('/');
                else setNote('That entry has no trip to reload.');
              }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.histTitle}>{h.title}</Text>
                <Text style={styles.histMeta}>{dateLabel(h.at)} · {timeLabel(h.at)}</Text>
              </View>
              <Text style={styles.reuse}>Use again</Text>
            </Pressable>
          ))}
          <GhostButton label="Clear history" onPress={() => { clearHistory(); setNote('History cleared.'); }} />
        </RouteCard>
      )}
    </Screen>
  );
}
const styles = StyleSheet.create({
  banner: { backgroundColor: palette.greenSoft, borderRadius: 18, padding: 14 },
  bannerText: { ...type.bodyStrong, color: palette.greenDeep },
  body: { ...type.body, color: palette.body },
  rowHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' },
  tripName: { fontFamily: 'Outfit_800ExtraBold', fontSize: 20, color: palette.ink, flexShrink: 1 },
  leaveBy: { fontFamily: 'Outfit_800ExtraBold', fontSize: 16, color: palette.coralDeep },
  rowActions: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  useBtn: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: palette.green, borderRadius: 999, paddingHorizontal: 18, minHeight: 46 },
  useText: { fontWeight: '700', color: '#FFFFFF', fontSize: 14 },
  deleteBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: palette.errorSoft, alignItems: 'center', justifyContent: 'center' },
  histRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, minHeight: 52, paddingVertical: 6 },
  histTitle: { ...type.bodyStrong, color: palette.ink },
  histMeta: { ...type.caption, color: palette.inkLight, marginTop: 2 },
  reuse: { ...type.bodyStrong, color: palette.green },
});
