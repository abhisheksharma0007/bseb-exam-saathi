import { ScrollView, StyleSheet, Text, View } from 'react-native';

// Mistakes are written by the server when an answer is checked
// (check_answer writes mistakes / revision items). The client only reads
// them back - it never creates or edits them locally.
export default function Mistakes() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Mistake Notebook</Text>
      <Text style={styles.body}>Galat sawal apne-aap yahan save hote hain.</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Abhi koi mistake nahi hai</Text>
        <Text style={styles.body}>
          Practice karo — galat jawab yahan dikhenge, taaki revision me
          dobara kar sako.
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
