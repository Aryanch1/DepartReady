import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomDock, Field, GhostButton, GlassCard, HubHeader, PrimaryButton, ScreenShell } from '@/components/ui';
import { appName, appVersion, firebaseConfigured } from '@/lib/config';
import { firebaseStatusMessage } from '@/lib/firebase';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { DISCLAIMER } from '@/lib/types';

export default function SettingsScreen() {
  const router = useRouter();
  const { user, guest, updateDisplayName, setAvatarData, sendPasswordReset, signOut, history, savedTrips, clearHistory, reuseHistory, resetPlan } = useApp();
  const { pad, contentMaxWidth } = useResponsive();
  const [name, setName] = useState(user?.name ?? '');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const saveProfile = async () => {
    setError(null); setMessage(null);
    try {
      if (name.trim() && name.trim() !== user?.name) await updateDisplayName(name.trim());
      setMessage('Saved — your profile above is updated.');
    } catch { setError('Could not save. Try again.'); }
  };
  const pickPhoto = async () => {
    if (!user) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7 });
    if (result.canceled || !result.assets[0]) return;
    const resized = await ImageManipulator.manipulateAsync(result.assets[0].uri, [{ resize: { width: 256 } }], { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true });
    if (resized.base64) { await setAvatarData(`data:image/jpeg;base64,${resized.base64}`); setMessage('Profile picture updated — see it above.'); }
  };
  const resetPassword = async () => {
    setError(null); setMessage(null);
    try { await sendPasswordReset(); setMessage('Password reset email sent. Check your inbox.'); }
    catch { setError('Could not send the reset email. Try again.'); }
  };

  return (
    <ScreenShell>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <HubHeader title="Settings" current="/settings" />

          {user ? (
            <GlassCard>
              <Text style={type.subtitle}>Your profile</Text>
              {user.photo ? <Image source={{ uri: user.photo }} style={styles.avatar} /> : null}
              <Text style={styles.body}>Signed in as {user.email ?? 'your account'}</Text>
              <Text style={styles.body}>Sign in method: {user.provider === 'google.com' ? 'Google' : user.provider === 'password' ? 'Email and password' : user.provider ?? 'Account'}</Text>
              <Field label="Display name" value={name} onChangeText={setName} placeholder="Your name" autoCapitalize="words" />
              <PrimaryButton label="Save profile" onPress={() => void saveProfile()} />
              <View style={styles.gap} />
              <GhostButton label="Change profile picture" onPress={() => void pickPhoto()} />
              {user.provider === 'password' ? (<><View style={styles.gap} /><GhostButton label="Send password reset email" onPress={() => void resetPassword()} /></>) : null}
              <View style={styles.gap} />
              <GhostButton label="Sign out" onPress={() => { void signOut(); }} />
            </GlassCard>
          ) : (
            <GlassCard>
              <Text style={type.subtitle}>{guest ? 'You are browsing as a guest' : 'Your account'}</Text>
              <Text style={styles.body}>{firebaseConfigured ? 'Sign in to sync your trips across devices.' : firebaseStatusMessage()}</Text>
              <View style={styles.gap} />
              <PrimaryButton label="Go to sign in" onPress={() => router.replace('/welcome')} />
            </GlassCard>
          )}
          {message ? <Text style={styles.message}>{message}</Text> : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.gap} />
          <GlassCard>
            <Text style={type.subtitle}>Your departures</Text>
            <Text style={styles.body}>Plan selections start fresh every visit, while saved trips ({savedTrips.length}) and history are kept for one tap reuse.</Text>
            <View style={styles.gap} />
            <GhostButton label="Open plan" onPress={() => router.replace('/')} />
            <View style={styles.gap} />
            <GhostButton label="Open saved trips" onPress={() => router.replace('/trips')} />
            <View style={styles.gap} />
            <GhostButton label="Start a fresh plan" onPress={() => { resetPlan(); setMessage('Fresh plan started on the Plan screen.'); router.replace('/'); }} />
            <Text style={styles.body}>{DISCLAIMER}</Text>
          </GlassCard>

          <View style={styles.gap} />
          <GlassCard>
            <Text style={type.subtitle}>History</Text>
            {history.length === 0 ? <Text style={styles.body}>No history yet. Plans, saved trips and coach drafts will appear here for one tap reuse.</Text> : history.map((h) => (
              <Pressable key={h.id} style={styles.histRow} onPress={() => {
                if (reuseHistory(h)) { setMessage('Reused: ' + h.title + '. The plan now shows it.'); router.replace('/'); }
                else setMessage('That entry has no trip to reload.');
              }}>
                <Text style={[styles.body, { flex: 1 }]}>{h.title}</Text>
                <Text style={styles.reuse}>Use again</Text>
              </Pressable>
            ))}
            <View style={styles.gap} />
            <GhostButton label="Clear history" onPress={() => { clearHistory(); setMessage('History cleared.'); }} />
          </GlassCard>

          <View style={styles.gap} />
          <GlassCard>
            <Text style={type.subtitle}>Help and about</Text>
            <Text style={styles.body}>{appName} version {appVersion}. A leave on time planner: exact leave by time, countdown status, transit timeline, packing checklist, saved trips and a plain words AI coach.</Text>
            <Text style={styles.body}>{DISCLAIMER}</Text>
            <View style={styles.gap} />
            <GhostButton label="Help" onPress={() => router.push('/help')} />
          </GlassCard>
        </ScrollView>
        <BottomDock />
      </SafeAreaView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 10, paddingBottom: 32, alignSelf: 'center', width: '100%' },
  body: { ...type.body, color: palette.body, marginTop: 6 },
  gap: { height: 12 },
  avatar: { width: 72, height: 72, borderRadius: 36, marginTop: 10 },
  message: { ...type.bodyStrong, color: palette.green, marginTop: 12 },
  error: { ...type.bodyStrong, color: palette.error, marginTop: 12 },
  histRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, minHeight: 44 },
  reuse: { ...type.bodyStrong, color: palette.green },
});
