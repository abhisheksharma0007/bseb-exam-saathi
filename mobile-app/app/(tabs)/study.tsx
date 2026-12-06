import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

// Study content comes from the server, scoped to the student's board /
// class / stream / medium. This screen deliberately does NOT invent
// syllabus, notes or questions - it shows an empty state until the
// server returns published, source-labelled content for that scope.
export default function Study() {
  const [loading] = useState(false);
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Padhai</Text>
      <Text style={styles.body}>
        Apne board, class aur stream ke hisab se chapter-wise notes aur
        material yahan dikhega.
      </Text>
      {loading ? (
        <Text style={styles.body}>Loading…</Text>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Abhi ke liye koi content nahi mila</Text>
          <Text style={styles.body}>
            Is board / class ke liye abhi published content uplabdh nahi hai,
            ya aapka profile abhi set nahi hua hai. Profile me board aur class
            check karo, phir dobara try karo.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { color: '#475569', fontSize: 15, lineHeight: 22, marginTop: 8 },
  container: { backgroundColor: '#fbfcfe', flexGrow: 1, padding: 24, paddingTop: 64 },
  empty: { backgroundColor: '#fff', borderColor: '#e2e8f0', borderRadius: 14, borderWidth: 1, marginTop: 20, padding: 16 },
  emptyTitle: { color: '#1e2a5e', fontSize: 16, fontWeight: '700' },
  title: { color: '#1e2a5e', fontSize: 26, fontWeight: '800' },
});
