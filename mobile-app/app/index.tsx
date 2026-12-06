import { Link } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function Home() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.badge}>CBSE + BSEB · Class 10 &amp; 12</Text>
      <Text style={styles.title}>Exam Saathi</Text>
      <Text style={styles.subtitle}>Aapka board. Aapki taiyari.</Text>
      <Text style={styles.body}>
        Chapter-wise notes, MCQ, PYQ, mock test aur aapka apna AI Teacher — jo
        aapki galtiyon se seekh kar batata hai ki aaj kya padhna hai.
      </Text>

      <Link href="/(auth)/register" asChild>
        <TouchableOpacity style={styles.primary}>
          <Text style={styles.primaryText}>Free shuru karo →</Text>
        </TouchableOpacity>
      </Link>
      <Link href="/(auth)/login" asChild>
        <TouchableOpacity style={styles.ghost}>
          <Text style={styles.ghostText}>Login karo</Text>
        </TouchableOpacity>
      </Link>

      <View style={styles.features}>
        <Text style={styles.feature}>• AI Teacher — Hindi, Hinglish ya English me doubt poocho</Text>
        <Text style={styles.feature}>• Smart MCQ — turant answer, vyakhya, Mistake Notebook</Text>
        <Text style={styles.feature}>• PYQ Bank — saal aur source ke saath pichle saal ke prashn</Text>
        <Text style={styles.feature}>• Mock Test — asli exam jaisa timer aur result</Text>
        <Text style={styles.feature}>• Exam Mentor — aapke asli answers se kamzor chapter batata hai</Text>
      </View>

      <Text style={styles.note}>
        Exam Saathi ek swatantra taiyari manch hai. Ye CBSE, BSEB ya kisi sarkari
        sanstha se sambaddh nahi hai. Har prashn par source ka label hota hai.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  badge: { backgroundColor: '#eef2ff', borderRadius: 999, color: '#1e2a5e', fontWeight: '700', overflow: 'hidden', paddingHorizontal: 12, paddingVertical: 6 },
  body: { color: '#475569', fontSize: 16, lineHeight: 24, marginTop: 12 },
  container: { backgroundColor: '#fbfcfe', flexGrow: 1, padding: 24, paddingTop: 72 },
  feature: { color: '#334155', fontSize: 15, lineHeight: 22, marginTop: 8 },
  features: { marginTop: 28 },
  ghost: { alignItems: 'center', borderColor: '#cbd5e1', borderRadius: 12, borderWidth: 1, marginTop: 12, padding: 14 },
  ghostText: { color: '#1e2a5e', fontSize: 16, fontWeight: '700' },
  note: { color: '#64748b', fontSize: 13, lineHeight: 19, marginTop: 28 },
  primary: { alignItems: 'center', backgroundColor: '#1e2a5e', borderRadius: 12, marginTop: 24, padding: 16 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  subtitle: { color: '#1e2a5e', fontSize: 18, fontWeight: '600', marginTop: 4 },
  title: { color: '#1e2a5e', fontSize: 40, fontWeight: '800', marginTop: 16 },
});
