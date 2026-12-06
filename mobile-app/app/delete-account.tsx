import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { supabase } from '../src/lib/supabase';

// Account deletion is an owner-request flow handled server-side:
// request -> staff processing -> storage removal -> student-data purge
// -> Auth deletion, in that order. The client only sends the request
// and must not delete data itself. The exact RPC / endpoint is wired
// to the website flow before release; this screen does not invent one.
export default function DeleteAccount() {
  const [busy, setBusy] = useState(false);

  async function requestDeletion() {
    setBusy(true);
    const { data } = await supabase.auth.getUser();
    setBusy(false);
    if (!data.user) {
      Alert.alert('Pehle login karo');
      return;
    }
    Alert.alert(
      'Account delete karna hai?',
      'Ye request server par jayegi. Processing ke baad aapka account, uploads aur student data delete hoga. Ye step abhi website ke delete-account flow se jodna baaki hai — release se pehle isko verify karo.',
      [{ text: 'Cancel' }, { text: 'Samajh gaya', style: 'destructive' }],
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Account Delete Karo</Text>
      <Text style={styles.body}>
        Account delete karne ki request bhejne par aapka account band kiya
        jata hai, phir student records, owned uploads aur login delete hote
        hain. Asafal process ki request retry ke liye baki rehti hai.
      </Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Privacy Policy aur Contact</Text>
        <Text style={styles.body}>
          Delete karne se pehle Privacy Policy padh lo. Madad ke liye Support
          page dekho.
        </Text>
      </View>
      <TouchableOpacity style={styles.danger} onPress={requestDeletion} disabled={busy}>
        <Text style={styles.dangerText}>{busy ? 'Ruko…' : 'Delete Request Bhejo'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { color: '#475569', fontSize: 15, lineHeight: 22, marginTop: 8 },
  card: { backgroundColor: '#fff', borderColor: '#e2e8f0', borderRadius: 14, borderWidth: 1, marginTop: 20, padding: 16 },
  cardTitle: { color: '#1e2a5e', fontSize: 16, fontWeight: '700' },
  container: { backgroundColor: '#fbfcfe', flexGrow: 1, padding: 24, paddingTop: 64 },
  danger: { alignItems: 'center', backgroundColor: '#dc2626', borderRadius: 12, marginTop: 24, padding: 16 },
  dangerText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  title: { color: '#1e2a5e', fontSize: 26, fontWeight: '800' },
});
