import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { usePathname, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DepartMark } from '@/lib/icons';
import type { TimelineStop } from '@/lib/plan';
import { palette, radii, shadows, type, useResponsive } from '@/lib/theme';
import { timeLabel, type DepartStatus } from '@/lib/types';

/** Two-layer frosted glass: outer view carries background + shadow, inner overflow:hidden view clips the BlurView. A bare BlurView paints a hard plate on Android. */
export function GlassCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.glassOuter, style]}>
      <View style={styles.glassClip}>
        <BlurView intensity={36} tint="light" style={StyleSheet.absoluteFill} />
        <View style={styles.glassInner}>{children}</View>
      </View>
    </View>
  );
}
/** Solid paper card with a soft green edge, the workhorse surface. */
export function RouteCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.routeCard, shadows.float, style]}>{children}</View>;
}
export function PrimaryButton({ label, onPress, disabled, tone = 'green' }: { label: string; onPress: () => void; disabled?: boolean; tone?: 'green' | 'coral' }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const colors = tone === 'coral' ? [palette.coral, '#FF8562'] as const : [palette.green, '#0E7A63'] as const;
  return (
    <Animated.View style={[animated, { opacity: disabled ? 0.55 : 1 }]}>
      <Pressable onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        disabled={disabled} accessibilityRole="button">
        <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={[styles.primaryButton, tone === 'coral' ? shadows.glow : shadows.card]}>
          <Text style={styles.primaryButtonText}>{label}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}
export function GhostButton({ label, onPress }: { label: string; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        accessibilityRole="button" style={styles.ghostButton}>
        <Text style={styles.ghostButtonText}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Chip({ label, icon, selected, onPress }: { label: string; icon?: string; selected: boolean; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable onPress={() => { scale.value = withSpring(1.12, { damping: 8, stiffness: 400 }, () => { scale.value = withSpring(1, { damping: 10, stiffness: 300 }); }); void Haptics.selectionAsync(); onPress(); }}
        accessibilityRole="button" accessibilityState={{ selected }}
        style={[styles.chip, selected ? styles.chipSelected : styles.chipPlain]}>
        {icon ? <Ionicons name={icon as never} size={17} color={selected ? palette.paper : palette.green} /> : null}
        <Text style={[styles.chipText, selected ? styles.chipTextSelected : styles.chipTextPlain]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput placeholderTextColor={palette.inkLight} style={styles.fieldInput} {...props} />
    </View>
  );
}
/** Minutes stepper with circular buttons and a big quiet number. */
export function Stepper({ label, value, unit, step = 5, min = 0, max = 600, onChange }: {
  label: string; value: number; unit: string; step?: number; min?: number; max?: number; onChange: (v: number) => void;
}) {
  const bump = (d: number) => { void Haptics.selectionAsync(); onChange(Math.max(min, Math.min(max, value + d))); };
  return (
    <View style={styles.stepperWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.stepperRow}>
        <Pressable accessibilityRole="button" accessibilityLabel={'Less ' + label} onPress={() => bump(-step)} style={styles.stepBtn}>
          <Ionicons name="remove" size={20} color={palette.green} />
        </Pressable>
        <Text style={styles.stepValue}>{value}<Text style={styles.stepUnit}> {unit}</Text></Text>
        <Pressable accessibilityRole="button" accessibilityLabel={'More ' + label} onPress={() => bump(step)} style={styles.stepBtn}>
          <Ionicons name="add" size={20} color={palette.green} />
        </Pressable>
      </View>
    </View>
  );
}
export function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}
export function Badge({ label, tone = 'demo' }: { label: string; tone?: 'demo' | 'live' }) {
  return <View style={[styles.badge, tone === 'live' ? styles.badgeLive : styles.badgeDemo]}><Text style={styles.badgeText}>{label}</Text></View>;
}
const STATUS_STYLE: Record<DepartStatus, { bg: string; fg: string; icon: string }> = {
  relaxed: { bg: palette.greenSoft, fg: palette.green, icon: 'leaf' },
  getready: { bg: palette.warnSoft, fg: palette.warn, icon: 'alarm' },
  leavenow: { bg: palette.coral, fg: '#FFFFFF', icon: 'exit' },
  late: { bg: palette.errorSoft, fg: palette.error, icon: 'alert-circle' },
};
export function StatusPill({ status, label }: { status: DepartStatus; label: string }) {
  const s = STATUS_STYLE[status];
  return (
    <View style={[styles.statusPill, { backgroundColor: s.bg }]}>
      <Ionicons name={s.icon as never} size={16} color={s.fg} />
      <Text style={[styles.statusText, { color: s.fg }]}>{label}</Text>
    </View>
  );
}
/** Staggered spring entrance for cards and rows. */
export function Rise({ index = 0, children, style }: { index?: number; children: React.ReactNode; style?: ViewStyle }) {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withDelay(index * 70, withSpring(1, { damping: 16, stiffness: 180 })); }, [index, t]);
  const animated = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ translateY: (1 - t.value) * 18 }] }));
  return <Animated.View style={[animated, style]}>{children}</Animated.View>;
}
/**
 * Vertical transit timeline: a green route line, station dots, the
 * leave by stop in coral, times in bold display type.
 */
export function RouteTimeline({ stops, nowMs }: { stops: TimelineStop[]; nowMs: number }) {
  return (
    <View>
      {stops.map((stop, i) => {
        const done = stop.at <= nowMs;
        const isLeave = stop.tone === 'leave';
        const isArrive = stop.tone === 'arrive';
        return (
          <Rise key={stop.id} index={i}>
            <View style={styles.stopRow}>
              <View style={styles.stopRail}>
                {i > 0 ? <View style={[styles.railLine, done ? styles.railDone : null]} /> : <View style={styles.railSpacer} />}
                <View style={[styles.stationDot, isLeave ? styles.dotLeave : null, isArrive ? styles.dotArrive : null, done && !isLeave ? styles.dotDone : null]} />
                {i < stops.length - 1 ? <View style={[styles.railLine, done ? styles.railDone : null]} /> : <View style={styles.railSpacer} />}
              </View>
              <View style={[styles.stopBody, isLeave ? styles.stopBodyLeave : null]}>
                <View style={styles.stopHead}>
                  <Text style={[styles.stopTitle, isLeave ? styles.stopTitleLeave : null]}>{stop.title}</Text>
                  <Text style={[styles.stopTime, isLeave ? styles.stopTimeLeave : null]}>{timeLabel(stop.at)}</Text>
                </View>
                <Text style={styles.stopDetail}>{stop.detail}</Text>
              </View>
            </View>
          </Rise>
        );
      })}
    </View>
  );
}
/**
 * Custom refresh motif: a train dot travels along a line that fills
 * with green. On web the header button triggers it; native pull uses
 * the same control through RefreshControl tint.
 */
export function TrainRefresh({ active, onPress }: { active: boolean; onPress?: () => void }) {
  const t = useSharedValue(0);
  useEffect(() => {
    if (active) t.value = withRepeat(withTiming(1, { duration: 1100 }), -1, false);
    else t.value = withSpring(0.35, { damping: 14, stiffness: 160 });
  }, [active, t]);
  const dot = useAnimatedStyle(() => ({ transform: [{ translateX: t.value * 44 }] }));
  const fill = useAnimatedStyle(() => ({ width: 8 + t.value * 44 }));
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Refresh times" style={styles.refreshBtn}>
      <View style={styles.refreshTrack}>
        <Animated.View style={[styles.refreshFill, fill]} />
        <Animated.View style={[styles.refreshDot, dot]} />
        <View style={[styles.refreshStation, { left: 0 }]} />
        <View style={[styles.refreshStation, { right: 0 }]} />
      </View>
    </Pressable>
  );
}
const TABS: { href: string; label: string; icon: string }[] = [
  { href: '/', label: 'Plan', icon: 'map' },
  { href: '/trips', label: 'Trips', icon: 'bookmark' },
  { href: '/coach', label: 'Coach', icon: 'chatbubbles' },
  { href: '/settings', label: 'Settings', icon: 'settings' },
];
/** Bottom flat dock with a raised coral Depart button in the center. */
export function BottomDock() {
  const router = useRouter(); const pathname = usePathname(); const insets = useSafeAreaInsets();
  const left = TABS.slice(0, 2); const right = TABS.slice(2);
  const renderTab = (t: (typeof TABS)[number]) => {
    const active = pathname === t.href || (t.href === '/' && pathname === '/index');
    return (
      <Pressable key={t.href} accessibilityRole="button" accessibilityState={{ selected: active }}
        onPress={() => { void Haptics.selectionAsync(); router.replace(t.href as never); }} style={styles.dockTab}>
        <Ionicons name={t.icon as never} size={22} color={active ? palette.green : palette.inkLight} />
        <Text style={[styles.dockText, active ? styles.dockTextActive : null]}>{t.label}</Text>
        {active ? <View style={styles.dockDot} /> : <View style={styles.dockDotSpacer} />}
      </Pressable>
    );
  };
  const departActive = pathname === '/timeline';
  return (
    <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {left.map(renderTab)}
      <View style={styles.departWrap}>
        <Pressable accessibilityRole="button" accessibilityLabel="Depart timeline" accessibilityState={{ selected: departActive }}
          onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); router.replace('/timeline' as never); }}
          style={[styles.departBtn, shadows.glow]}>
          <Ionicons name="train" size={26} color="#FFFFFF" />
        </Pressable>
        <Text style={[styles.dockText, departActive ? styles.dockTextActive : null]}>Depart</Text>
      </View>
      {right.map(renderTab)}
    </View>
  );
}
/** Cream paper screen: quiet header with the mark, content column, bottom dock. */
export function Screen({ eyebrow, title, sub, children, refreshing, onRefresh, hideDock }: {
  eyebrow: string; title: string; sub?: string; children: React.ReactNode;
  refreshing?: boolean; onRefresh?: () => void; hideDock?: boolean;
}) {
  const insets = useSafeAreaInsets(); const r = useResponsive();
  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 14, paddingHorizontal: r.pad }]}>
        <View style={[styles.headerInner, { maxWidth: r.contentMaxWidth }]}>
          <View style={styles.headerRow}>
            <DepartMark size={46} fill={0.7} />
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>{eyebrow}</Text>
              <Text style={[r.display, styles.headerTitle]}>{title}</Text>
            </View>
            {onRefresh ? <TrainRefresh active={!!refreshing} onPress={onRefresh} /> : null}
          </View>
          {sub ? <Text style={styles.headerSub}>{sub}</Text> : null}
        </View>
      </View>
      <ScrollView contentContainerStyle={[styles.body, { paddingHorizontal: r.pad, paddingBottom: 28 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={palette.green} colors={[palette.green, palette.coral]} /> : undefined}>
        <View style={{ maxWidth: r.contentMaxWidth, width: '100%', alignSelf: 'center', gap: 16 }}>{children}</View>
      </ScrollView>
      {hideDock ? null : <BottomDock />}
    </View>
  );
}
/** Shared shell for settings. */
export function ScreenShell({ children }: { children: React.ReactNode }) {
  return <View style={styles.screen}>{children}</View>;
}
/** Settings header, same paper identity, dock stays below. */
export function HubHeader({ title }: { title: string; current?: string }) {
  return (
    <View style={styles.hubHeader}>
      <Text style={styles.eyebrow}>DEPARTREADY</Text>
      <Text style={[type.title, styles.headerTitle]}>{title}</Text>
    </View>
  );
}
/** Animated loading dots for buttons and coach waits. */
export function BouncingDots() {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withRepeat(withTiming(1, { duration: 600 }), -1, true); }, [t]);
  const animated = useAnimatedStyle(() => ({ opacity: 0.35 + t.value * 0.65, transform: [{ translateY: -t.value * 4 }] }));
  return (
    <View style={styles.dots}>
      {[0, 1, 2].map((i) => <Animated.View key={i} style={[styles.dot, animated]} />)}
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.ground },
  header: { paddingBottom: 6 },
  headerInner: { width: '100%', alignSelf: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  eyebrow: { ...type.label, color: palette.coralDeep, marginBottom: 4 },
  headerTitle: { color: palette.ink },
  headerSub: { ...type.body, color: palette.inkSoft, marginTop: 8, maxWidth: 560 },
  body: { paddingTop: 14 },
  glassOuter: { borderRadius: radii.card, backgroundColor: palette.glass, ...shadows.card },
  glassClip: { borderRadius: radii.card, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.75)' },
  glassInner: { padding: 20, gap: 10 },
  routeCard: { backgroundColor: palette.surface, borderRadius: radii.card, borderWidth: 1, borderColor: palette.line, padding: 20, gap: 10 },
  primaryButton: { minHeight: 56, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)' },
  primaryButtonText: { fontFamily: 'Outfit_800ExtraBold', fontSize: 16, color: '#FFFFFF' },
  ghostButton: { minHeight: 52, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, backgroundColor: palette.surface, borderWidth: 1.5, borderColor: palette.line },
  ghostButtonText: { fontWeight: '700', fontSize: 15, color: palette.green },
  chip: { minHeight: 46, borderRadius: radii.pill, paddingHorizontal: 16, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  chipPlain: { backgroundColor: palette.surface, borderColor: palette.line },
  chipSelected: { backgroundColor: palette.green, borderColor: palette.green },
  chipText: { fontWeight: '700', fontSize: 14 },
  chipTextPlain: { color: palette.green },
  chipTextSelected: { color: palette.paper },
  fieldWrap: { gap: 6 },
  fieldLabel: { ...type.label, color: palette.inkSoft },
  fieldInput: { minHeight: 54, borderRadius: radii.input, borderWidth: 1.5, borderColor: palette.line, backgroundColor: palette.surface, paddingHorizontal: 14, fontSize: 16, color: palette.ink },
  stepperWrap: { gap: 6, flex: 1, minWidth: 140 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: palette.surface, borderWidth: 1.5, borderColor: palette.line, borderRadius: radii.input, paddingHorizontal: 8, minHeight: 54 },
  stepBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: palette.greenSoft, alignItems: 'center', justifyContent: 'center' },
  stepValue: { fontFamily: 'Outfit_800ExtraBold', fontSize: 22, color: palette.ink },
  stepUnit: { fontFamily: 'Outfit_700Bold', fontSize: 13, color: palette.inkSoft },
  sectionTitle: { ...type.title, color: palette.ink, marginTop: 8 },
  badge: { alignSelf: 'flex-start', borderRadius: radii.pill, paddingHorizontal: 10, paddingVertical: 4 },
  badgeDemo: { backgroundColor: palette.coralSoft },
  badgeLive: { backgroundColor: palette.okSoft },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: palette.greenDeep },
  statusPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: radii.pill, paddingHorizontal: 14, paddingVertical: 8 },
  statusText: { fontFamily: 'Outfit_800ExtraBold', fontSize: 14, letterSpacing: 0.4 },
  stopRow: { flexDirection: 'row', gap: 14 },
  stopRail: { width: 28, alignItems: 'center' },
  railLine: { flex: 1, width: 4, minHeight: 14, borderRadius: 2, backgroundColor: palette.muted },
  railDone: { backgroundColor: palette.green },
  railSpacer: { flex: 1, minHeight: 14 },
  stationDot: { width: 20, height: 20, borderRadius: 10, backgroundColor: palette.paper, borderWidth: 4, borderColor: palette.green, marginVertical: 4 },
  dotDone: { backgroundColor: palette.green },
  dotLeave: { width: 26, height: 26, borderRadius: 13, backgroundColor: palette.coral, borderColor: palette.coralDeep },
  dotArrive: { backgroundColor: palette.green },
  stopBody: { flex: 1, paddingVertical: 10, gap: 3 },
  stopBodyLeave: { backgroundColor: palette.coralSoft, borderRadius: 20, paddingHorizontal: 14, marginVertical: 4 },
  stopHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' },
  stopTitle: { fontFamily: 'Outfit_700Bold', fontSize: 17, color: palette.ink },
  stopTitleLeave: { fontFamily: 'Outfit_800ExtraBold', color: palette.coralDeep },
  stopTime: { fontFamily: 'Outfit_800ExtraBold', fontSize: 17, color: palette.green },
  stopTimeLeave: { color: palette.coralDeep, fontSize: 20 },
  stopDetail: { ...type.body, color: palette.inkSoft },
  refreshBtn: { minWidth: 64, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  refreshTrack: { width: 56, height: 22, justifyContent: 'center' },
  refreshFill: { position: 'absolute', left: 0, height: 4, borderRadius: 2, backgroundColor: palette.green },
  refreshDot: { position: 'absolute', left: 2, width: 14, height: 14, borderRadius: 7, backgroundColor: palette.coral, borderWidth: 2, borderColor: palette.paper },
  refreshStation: { position: 'absolute', width: 8, height: 8, borderRadius: 4, backgroundColor: palette.paper, borderWidth: 2, borderColor: palette.green },
  dock: { flexDirection: 'row', alignItems: 'flex-end', backgroundColor: palette.surface, borderTopWidth: 1, borderTopColor: palette.line, paddingTop: 8, paddingHorizontal: 10 },
  dockTab: { flex: 1, alignItems: 'center', gap: 2, minHeight: 52, justifyContent: 'center' },
  dockText: { fontSize: 12, fontWeight: '700', color: palette.inkLight },
  dockTextActive: { color: palette.green },
  dockDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: palette.coral },
  dockDotSpacer: { width: 6, height: 6 },
  departWrap: { flex: 1, alignItems: 'center', gap: 2 },
  departBtn: { width: 60, height: 60, borderRadius: 30, backgroundColor: palette.coral, alignItems: 'center', justifyContent: 'center', marginTop: -26, borderWidth: 4, borderColor: palette.paper },
  hubHeader: { paddingTop: 10, paddingBottom: 8 },
  dots: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: palette.coral },
});
