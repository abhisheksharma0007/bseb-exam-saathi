import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const SUPPORT_EMAIL = 'support@biharboardmaster.in';

export default function Support() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Support</Text>
      <Text style={styles.body}>
        Sawal, sujhav ya content me galti — humein batayein.
      </Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Email</Text>
        <Text style={styles.body}>{SUPPORT_EMAIL}</Text>
        <Text style={styles.note}>
          Ye email abhi verified nahi hai — Play Store release se pehle owner
          ko ek working, verified support email dena hoga.
        </Text>
        <TouchableOpacity
          style={styles.primary}
          onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}
        >
          <Text style={styles.primaryText}>Email karo</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.note}>
        Login kiye hue student website par Support page se ticket bhi bana
        sakte hain.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { color: '#475569', fontSize: 15, lineHeight: 22, marginTop: 8 },
  card: { backgroundColor: '#fff', borderColor: '#e2e8f0', borderRadius: 14, borderWidth: 1, marginTop: 20, padding: 16 },
  cardTitle: { color: '#1e2a5e', fontSize: 16, fontWeight: '700' },
  container: { backgroundColor: '#fbfcfe', flexGrow: 1, padding: 24, paddingTop: 64 },
  note: { color: '#64748b', fontSize: 13, lineHeight: 19, marginTop: 12 },
  primary: { alignItems: 'center', backgroundColor: '#1e2a5e', borderRadius: 12, marginTop: 16, padding: 14 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  title: { color: '#1e2a5e', fontSize: 26, fontWeight: '800' },
});
