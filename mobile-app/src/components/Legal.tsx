// Shared legal-page shell: title + sections of heading/body text.
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { COLORS, common } from '../lib/theme';

export function LegalPage({ title, sections }: { title: string; sections: Array<{ h?: string; p: string }> }) {
  return (
    <ScrollView contentContainerStyle={common.container}>
      <Text style={common.title}>{title}</Text>
      {sections.map((s, i) => (
        <View key={i}>
          {s.h ? <Text style={styles.h}>{s.h}</Text> : null}
          <Text style={styles.p}>{s.p}</Text>
        </View>
      ))}
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h: { color: COLORS.navy, fontSize: 18, fontWeight: '800', marginTop: 24 },
  p: { color: COLORS.bodyText, fontSize: 15, lineHeight: 23, marginTop: 8 },
});
