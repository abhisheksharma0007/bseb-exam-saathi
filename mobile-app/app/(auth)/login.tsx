import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { supabase } from '../../src/lib/supabase';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function onLogin() {
    if (!email.trim() || !password) {
      Alert.alert('Email aur password bharo');
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (error) {
      Alert.alert('Login nahi hua', error.message);
      return;
    }
    router.replace('/(tabs)');
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login karo</Text>
      <Text style={styles.body}>Apne Exam Saathi account se login karo.</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TouchableOpacity style={styles.primary} onPress={onLogin} disabled={busy}>
        <Text style={styles.primaryText}>{busy ? 'Ruko…' : 'Login'}</Text>
      </TouchableOpacity>
      <Link href="/(auth)/register" style={styles.link}>
        Account nahi hai? Register karo
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { color: '#475569', fontSize: 15, marginTop: 8 },
  container: { backgroundColor: '#fbfcfe', flex: 1, justifyContent: 'center', padding: 24 },
  input: { backgroundColor: '#fff', borderColor: '#cbd5e1', borderRadius: 12, borderWidth: 1, marginTop: 12, padding: 14 },
  link: { color: '#1e2a5e', fontWeight: '700', marginTop: 20, textAlign: 'center' },
  primary: { alignItems: 'center', backgroundColor: '#1e2a5e', borderRadius: 12, marginTop: 20, padding: 16 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  title: { color: '#1e2a5e', fontSize: 28, fontWeight: '800' },
});
