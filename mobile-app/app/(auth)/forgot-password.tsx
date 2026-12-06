// Forgot password — Supabase resetPasswordForEmail. The reset link
// opens the website reset page (https://examssaathi.com/reset-password),
// where the new password is set; the student then logs in on the app.
// An in-app deep-link reset flow needs Supabase redirect config to be
// verified first, so the website link is used honestly for now.
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { supabase } from '../../src/lib/supabase';
import { COLORS, common } from '../../src/lib/theme';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function send() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('सही ईमेल डालें');
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: 'https://examssaathi.com/reset-password',
    });
    setBusy(false);
    if (error) {
      Alert.alert('लिंक नहीं भेजा गया', error.message);
      return;
    }
    setSent(true);
  }

  return (
    <View style={styles.container}>
      <Text style={common.title}>पासवर्ड भूल गए?</Text>
      <Text style={common.body}>
        अपना ईमेल डालें — रीसेट लिंक भेजा जाएगा। लिंक वेबसाइट पर खुलेगा, वहाँ नया पासवर्ड सेट
        करें, फिर ऐप में लॉगिन करें।
      </Text>
      {sent ? (
        <>
          <Text style={styles.sent}>✓ रीसेट लिंक भेज दिया गया है। अपना इनबॉक्स (और स्पैम) देखें।</Text>
          <TouchableOpacity style={common.primaryButton} onPress={() => router.replace('/(auth)/login')}>
            <Text style={common.primaryButtonText}>लॉगिन पेज पर जाएँ</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <TextInput
            style={common.input}
            placeholder="ईमेल"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <TouchableOpacity style={common.primaryButton} onPress={send} disabled={busy}>
            <Text style={common.primaryButtonText}>{busy ? 'भेजा जा रहा है…' : 'रीसेट लिंक भेजें'}</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: COLORS.background, flex: 1, justifyContent: 'center', padding: 24 },
  sent: { color: COLORS.leaf, fontSize: 15, fontWeight: '700', lineHeight: 22, marginTop: 16 },
});
