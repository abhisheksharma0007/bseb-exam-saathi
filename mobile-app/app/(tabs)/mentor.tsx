import { ScrollView, StyleSheet, Text, View } from 'react-native';

// Exam Mentor only receives the student's real server data as context.
// It never invents performance data. Until the server returns readiness
// data, this screen shows an empty state.
export default function Mentor() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Exam Mentor</Text>
      <Text style={styles.body}>
        Aapke asli answers se kamzor chapter pehchan kar Mentor batata hai ki
        aaj kya padhna hai.
      </Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Abhi koi Mentor plan nahi hai</Text>
        <Text style={styles.body}>
          Pehle kuch MCQ / mock test karo. Uske baad aapki readiness ke hisab
          se yahan aaj ka plan dikhega.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { color: '#475569', fontSize: 15, lineHeight: 22, marginTop: 8 },
  card: { backgroundColor: '#fff', borderColor: '#e2e8f0', borderRadius: 14, borderWidth: 1, marginTop: 20, padding: 16 },
  cardTitle: { color: '#1e2a5e', fontSize: 16, fontWeight: '700' },
  container: { backgroundColor: '#fbfcfe', flexGrow: 1, padding: 24, paddingTop: 64 },
  title: { color: '#1e2a5e', fontSize: 26, fontWeight: '800' },
});
