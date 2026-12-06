import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { supabase } from '../../src/lib/supabase';
import { COLORS, common } from '../../src/lib/theme';
import { validateMobile } from '../../src/lib/types';

// Website register validation (audit §5.4): name 2–80 chars, valid email,
// mobile empty or ^[6-9]\d{9}$, password >= 8 chars. Academic prefs
// (board/class/stream/medium/session) are collected on the onboarding
// screen right after this step.
export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function onRegister() {
    if (name.trim().length < 2 || name.trim().length > 80) {
      Alert.alert('नाम 2 से 80 अक्षर का होना चाहिए');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('सही ईमेल डालें');
      return;
    }
    const mobileErr = validateMobile(mobile);
    if (mobileErr) {
      Alert.alert(mobileErr);
      return;
    }
    if (password.length < 8) {
      Alert.alert('पासवर्ड कम से कम 8 अक्षर का होना चाहिए');
      return;
    }
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: name.trim(),
          mobile: mobile.trim() || undefined,
        },
      },
    });
    setBusy(false);
    if (error) {
      Alert.alert('रजिस्टर नहीं हुआ', error.message);
      return;
    }
    // First signed-up user becomes super_admin via the server signup trigger.
    // Do not decide admin rights on the client.
    if (data.session) {
      router.replace('/(auth)/onboarding');
    } else {
      // Email confirmation required: no session yet.
      Alert.alert(
        'ईमेल देखें',
        'कन्फ़र्मेशन लिंक आपके ईमेल पर भेजा गया है। लिंक से ईमेल वेरिफ़ाई करें, फिर लॉगिन करें।',
        [{ text: 'ठीक है', onPress: () => router.replace('/(auth)/login') }],
      );
    }
  }

  return (
    <View style={styles.container}>
      <Text style={common.title}>फ्री अकाउंट बनाएँ</Text>
      <Text style={common.body}>फ्री अकाउंट — 30 सेकंड में।</Text>
      <TextInput style={common.input} placeholder="पूरा नाम" value={name} onChangeText={setName} />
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
        placeholder="मोबाइल नंबर (वैकल्पिक)"
        keyboardType="phone-pad"
        value={mobile}
        onChangeText={setMobile}
      />
      <TextInput
        style={common.input}
        placeholder="पासवर्ड (कम से कम 8 अक्षर)"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TouchableOpacity style={common.primaryButton} onPress={onRegister} disabled={busy}>
        <Text style={common.primaryButtonText}>{busy ? 'रुकें…' : 'अकाउंट बनाएँ'}</Text>
      </TouchableOpacity>
      <Link href="/(auth)/login" style={styles.link}>
        पहले से अकाउंट है? लॉगिन करें
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: COLORS.background, flex: 1, justifyContent: 'center', padding: 24 },
  link: { color: COLORS.navy, fontWeight: '700', marginTop: 20, textAlign: 'center' },
});
