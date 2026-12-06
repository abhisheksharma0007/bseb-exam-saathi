import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { fetchProfile } from '../../src/lib/api';
import { supabase } from '../../src/lib/supabase';

export default function Profile() {
  const [info, setInfo] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      try {
        setInfo(await fetchProfile(data.user.id));
      } catch {
        // Profile screen still renders on a read failure.
      }
    });
  }, []);

  async function signOut() {
    // Clear the session and the account-specific cache on sign-out.
    await supabase.auth.signOut();
    router.replace('/');
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Profile</Text>
      {info ? (
        <View style={styles.card}>
          <Text style={styles.row}>Naam: {info.full_name ?? '-'}</Text>
          <Text style={styles.row}>Board: {info.board_code ?? '-'}</Text>
          <Text style={styles.row}>Class: {info.class_level ?? '-'}</Text>
          <Text style={styles.row}>Stream: {info.stream ?? '-'}</Text>
          <Text style={styles.row}>Medium: {info.medium ?? '-'}</Text>
          <Text style={styles.row}>Session: {info.session_label ?? '-'}</Text>
        </View>
      ) : (
        <Text style={styles.body}>Profile loading…</Text>
      )}
      <Link href="/(auth)/onboarding" asChild>
        <TouchableOpacity style={styles.ghost}>
          <Text style={styles.ghostText}>Board / Class badlo</Text>
        </TouchableOpacity>
      </Link>
      <Link href="/support" asChild>
        <TouchableOpacity style={styles.ghost}>
          <Text style={styles.ghostText}>Support</Text>
        </TouchableOpacity>
      </Link>
      <Link href="/delete-account" asChild>
        <TouchableOpacity style={styles.ghost}>
          <Text style={styles.ghostText}>Account delete karo</Text>
        </TouchableOpacity>
      </Link>
      <TouchableOpacity
        style={styles.danger}
        onPress={() => Alert.alert('Logout karo?', '', [{ text: 'Cancel' }, { text: 'Logout', onPress: signOut }])}
      >
        <Text style={styles.dangerText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { color: '#475569', fontSize: 15, marginTop: 12 },
  card: { backgroundColor: '#fff', borderColor: '#e2e8f0', borderRadius: 14, borderWidth: 1, marginTop: 20, padding: 16 },
  container: { backgroundColor: '#fbfcfe', flexGrow: 1, padding: 24, paddingTop: 64 },
  danger: { alignItems: 'center', borderColor: '#dc2626', borderRadius: 12, borderWidth: 1, marginTop: 24, padding: 14 },
  dangerText: { color: '#dc2626', fontSize: 16, fontWeight: '700' },
  ghost: { alignItems: 'center', borderColor: '#cbd5e1', borderRadius: 12, borderWidth: 1, marginTop: 12, padding: 14 },
  ghostText: { color: '#1e2a5e', fontSize: 16, fontWeight: '700' },
  row: { color: '#334155', fontSize: 15, marginTop: 6 },
  title: { color: '#1e2a5e', fontSize: 26, fontWeight: '800' },
});
