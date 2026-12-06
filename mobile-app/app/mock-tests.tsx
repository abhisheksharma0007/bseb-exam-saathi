import { ScrollView, StyleSheet, Text, View } from 'react-native';

// Mock tests are created and scored on the server. This screen shows an
// empty state until the server returns published tests for the student's
// board / class / stream.
export default function MockTests() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Mock Test</Text>
      <Text style={styles.body}>Asli exam jaisa timer, review aur detailed result.</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Abhi koi mock test nahi mila</Text>
        <Text style={styles.body}>
          Aapke board / class ke liye abhi published mock test uplabdh nahi hai.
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
