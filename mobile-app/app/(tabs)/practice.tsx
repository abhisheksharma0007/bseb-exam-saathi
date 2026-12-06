import { Link } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Practice questions are served by the server and scored by server RPCs.
// The client must never receive correct answers in advance - it only
// shows a question, collects an answer, and shows the server verdict.
// No question content is hard-coded here.
export default function Practice() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Practice</Text>
      <Text style={styles.body}>
        Smart MCQ, adaptive practice aur spaced revision — sab aapke asli
        answers par based hai.
      </Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Abhi ke liye practice start nahi hui</Text>
        <Text style={styles.body}>
          Server se question aane par yahan MCQ dikhega. Answer bhejke turant
          vyakhya milegi, aur galat sawal Mistake Notebook me save hoga.
        </Text>
      </View>
      <Link href="/mistakes" asChild>
        <TouchableOpacity style={styles.primary}>
          <Text style={styles.primaryText}>Mistake Notebook dekho</Text>
        </TouchableOpacity>
      </Link>
      <Link href="/mock-tests" asChild>
        <TouchableOpacity style={styles.ghost}>
          <Text style={styles.ghostText}>Mock Test dekho</Text>
        </TouchableOpacity>
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { color: '#475569', fontSize: 15, lineHeight: 22, marginTop: 8 },
  card: { backgroundColor: '#fff', borderColor: '#e2e8f0', borderRadius: 14, borderWidth: 1, marginTop: 20, padding: 16 },
  cardTitle: { color: '#1e2a5e', fontSize: 16, fontWeight: '700' },
  container: { backgroundColor: '#fbfcfe', flexGrow: 1, padding: 24, paddingTop: 64 },
  ghost: { alignItems: 'center', borderColor: '#cbd5e1', borderRadius: 12, borderWidth: 1, marginTop: 12, padding: 14 },
  ghostText: { color: '#1e2a5e', fontSize: 16, fontWeight: '700' },
  primary: { alignItems: 'center', backgroundColor: '#1e2a5e', borderRadius: 12, marginTop: 20, padding: 16 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  title: { color: '#1e2a5e', fontSize: 26, fontWeight: '800' },
});
