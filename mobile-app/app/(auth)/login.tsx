import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { fetchProfile } from '../../src/lib/api';
import { supabase } from '../../src/lib/supabase';
import { COLORS, common } from '../../src/lib/theme';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function onLogin() {
    if (!email.trim() || !password) {
      Alert.alert('ईमेल और पासवर्ड भरें');
      return;
    }
    setBusy(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (error) {
      // Website copy: wrong credentials / unconfirmed email (audit §5.4).
      const msg = error.message.toLowerCase();
      if (msg.includes('email not confirmed') || msg.includes('not confirmed')) {
        Alert.alert('ईमेल कन्फ़र्म करें', 'पहले ईमेल कन्फ़र्म करें — इनबॉक्स में आया लिंक खोलें, फिर लॉगिन करें।');
      } else if (msg.includes('invalid login') || msg.includes('invalid credentials')) {
        Alert.alert('लॉगिन नहीं हुआ', 'ईमेल या पासवर्ड गलत है।');
      } else {
        Alert.alert('लॉगिन नहीं हुआ', error.message);
      }
      return;
    }
    if (!data.user) {
      Alert.alert('लॉगिन नहीं हुआ', 'फिर से कोशिश करें।');
      return;
    }
    // Onboarding gate: website gates the app shell on profile.onboarded.
    try {
      const p = (await fetchProfile(data.user.id)) as { onboarded?: boolean | null } | null;
      if (p && p.onboarded === false) {
        router.replace('/(auth)/onboarding');
        return;
      }
    } catch {
      // If the profile read fails, still let the user in; tabs will retry.
    }
    router.replace('/(tabs)');
  }

  return (
    <View style={styles.container}>
      <Text style={common.title}>वापसी पर स्वागत है</Text>
      <Text style={common.body}>अपनी तैयारी जारी रखें।</Text>
      <TextInput
        style={common.input}
        placeholder="ईमेल"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={common.input}
        placeholder="पासवर्ड"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TouchableOpacity style={common.primaryButton} onPress={onLogin} disabled={busy}>
        <Text style={common.primaryButtonText}>{busy ? 'रुकें…' : 'लॉगिन करें'}</Text>
      </TouchableOpacity>
      <Link href="/(auth)/forgot-password" style={styles.link}>
        पासवर्ड भूल गए?
      </Link>
      <Link href="/(auth)/register" style={styles.link}>
        अकाउंट नहीं है? रजिस्टर करें
      </Link>
      <Text style={common.note}>
        Google से लॉगिन अभी ऐप में नहीं है — VPS पर Google OAuth का सेटअप वेरिफ़ाई होना बाकी है।
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: COLORS.background, flex: 1, justifyContent: 'center', padding: 24 },
  link: { color: COLORS.navy, fontWeight: '700', marginTop: 20, textAlign: 'center' },
});
