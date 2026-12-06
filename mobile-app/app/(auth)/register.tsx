import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { supabase } from '../../src/lib/supabase';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function onRegister() {
    if (!name.trim() || !email.trim() || password.length < 6) {
      Alert.alert('Naam, email aur kam se kam 6 akshar ka password bharo');
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { full_name: name.trim() } },
    });
    setBusy(false);
    if (error) {
      Alert.alert('Register nahi hua', error.message);
      return;
    }
    // First signed-up user becomes super_admin via the server signup trigger.
    // Do not decide admin rights on the client.
    router.replace('/(auth)/onboarding');
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Free account banao</Text>
      <Text style={styles.body}>30 second me — naam, email aur password.</Text>
      <TextInput style={styles.input} placeholder="Poora naam" value={name} onChangeText={setName} />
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
        placeholder="Password (kam se kam 6 akshar)"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TouchableOpacity style={styles.primary} onPress={onRegister} disabled={busy}>
        <Text style={styles.primaryText}>{busy ? 'Ruko…' : 'Account banao'}</Text>
      </TouchableOpacity>
      <Link href="/(auth)/login" style={styles.link}>
        Pehle se account hai? Login karo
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
