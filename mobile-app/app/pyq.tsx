import { ScrollView, StyleSheet, Text, View } from 'react-native';

// PYQ content is source-labelled and served from the server / resource
// library. No PYQ content is invented or hard-coded in this app.
export default function Pyq() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>PYQ Bank</Text>
      <Text style={styles.body}>Saal aur source ke saath saaf label wale pichle saal ke prashn.</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Abhi koi PYQ nahi mila</Text>
        <Text style={styles.body}>
          Aapke board / class ke liye abhi verified PYQ uplabdh nahi hai.
          Sirf published, source-label wali content dikhayi jaati hai.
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
