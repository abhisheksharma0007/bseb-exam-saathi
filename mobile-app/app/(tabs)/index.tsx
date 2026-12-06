import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { fetchProfile } from '../../src/lib/api';
import { supabase } from '../../src/lib/supabase';

export default function Dashboard() {
  const [name, setName] = useState('');
  const [board, setBoard] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) {
        setLoading(false);
        return;
      }
      try {
        const p: any = await fetchProfile(data.user.id);
        setName(p?.full_name ?? '');
        setBoard(p?.board_code ?? '');
      } catch {
        // Dashboard must still render if the profile read fails.
      } finally {
        setLoading(false);
      }
    });
  }, []);

  const cards: Array<{ href: any; title: string; desc: string }> = [
    { href: '/(tabs)/study', title: 'Padhai', desc: 'Notes aur chapter' },
    { href: '/(tabs)/practice', title: 'MCQ Practice', desc: 'Smart MCQ aur revision' },
    { href: '/ai-teacher', title: 'AI Teacher', desc: 'Doubt poocho, step-by-step hal pao' },
    { href: '/mock-tests', title: 'Mock Test', desc: 'Asli exam jaisa timer' },
    { href: '/pyq', title: 'PYQ Bank', desc: 'Pichle saal ke prashn' },
    { href: '/mistakes', title: 'Mistake Notebook', desc: 'Galtiyon se seekho' },
    { href: '/(tabs)/mentor', title: 'Exam Mentor', desc: 'Aaj kya padhna hai' },
    { href: '/support', title: 'Support', desc: 'Madad aur ticket' },
  ];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.hello}>Namaste{ name ? `, ${name}` : ''} 👋</Text>
      <Text style={styles.title}>Aaj ka plan taiyar hai</Text>
      {loading ? <Text style={styles.body}>Loading…</Text> : null}
      {board ? <Text style={styles.body}>Board: {board}</Text> : null}
      <View style={styles.grid}>
        {cards.map((c) => (
          <Link key={c.title} href={c.href} asChild>
            <TouchableOpacity style={styles.card}>
              <Text style={styles.cardTitle}>{c.title}</Text>
              <Text style={styles.cardDesc}>{c.desc}</Text>
            </TouchableOpacity>
          </Link>
        ))}
      </View>
      <Text style={styles.note}>
        Aapki pragati sirf aapke asli answers se gini jaati hai. Scoring,
        mastery aur readiness server par calculate hote hain.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { color: '#475569', fontSize: 15, marginTop: 6 },
  card: { backgroundColor: '#fff', borderColor: '#e2e8f0', borderRadius: 14, borderWidth: 1, marginTop: 12, padding: 16, width: '48%' },
  cardDesc: { color: '#64748b', fontSize: 13, marginTop: 4 },
  cardTitle: { color: '#1e2a5e', fontSize: 16, fontWeight: '700' },
  container: { backgroundColor: '#fbfcfe', flexGrow: 1, padding: 24, paddingTop: 64 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 12 },
  hello: { color: '#64748b', fontSize: 14 },
  note: { color: '#64748b', fontSize: 13, lineHeight: 19, marginTop: 24 },
  title: { color: '#1e2a5e', fontSize: 24, fontWeight: '800', marginTop: 4 },
});
