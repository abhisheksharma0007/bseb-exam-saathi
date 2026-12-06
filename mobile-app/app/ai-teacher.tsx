import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { askAiTeacher, type AiMessage } from '../src/lib/api';

export default function AiTeacher() {
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);

  async function send() {
    const q = input.trim();
    if (!q || busy) return;
    const next: AiMessage[] = [...messages, { role: 'user', content: q }];
    setMessages(next);
    setInput('');
    setBusy(true);
    try {
      const answer = await askAiTeacher(next);
      setMessages([...next, { role: 'assistant', content: answer }]);
    } catch (e: any) {
      Alert.alert('AI Teacher', e?.message ?? 'Kuch gadbad hui. Baad me koshish karo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>AI Teacher</Text>
      <Text style={styles.body}>Hindi, Hinglish ya English me doubt poocho.</Text>
      <ScrollView style={styles.chat}>
        {messages.length === 0 ? (
          <Text style={styles.body}>
            Example: “Newton ka dusra niyam example se samjhao.”
          </Text>
        ) : null}
        {messages.map((m, i) => (
          <View key={i} style={m.role === 'user' ? styles.userBubble : styles.aiBubble}>
            <Text>{m.content}</Text>
          </View>
        ))}
      </ScrollView>
      <TextInput
        style={styles.input}
        placeholder="Apna sawal likho…"
        value={input}
        onChangeText={setInput}
        multiline
      />
      <TouchableOpacity style={styles.primary} onPress={send} disabled={busy}>
        <Text style={styles.primaryText}>{busy ? 'Soch raha hai…' : 'Bhejo'}</Text>
      </TouchableOpacity>
      <Text style={styles.note}>
        AI scoring / answer sirf sanketik hai, official nahi. Sensitive
        personal info, ID ya password kabhi mat bhejo.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  aiBubble: { backgroundColor: '#eef2ff', borderRadius: 12, marginTop: 10, padding: 12 },
  body: { color: '#475569', fontSize: 15, marginTop: 6 },
  chat: { flex: 1, marginTop: 12 },
  container: { backgroundColor: '#fbfcfe', flex: 1, padding: 24, paddingTop: 64 },
  input: { backgroundColor: '#fff', borderColor: '#cbd5e1', borderRadius: 12, borderWidth: 1, marginTop: 12, minHeight: 48, padding: 12 },
  note: { color: '#64748b', fontSize: 12, lineHeight: 17, marginTop: 10 },
  primary: { alignItems: 'center', backgroundColor: '#1e2a5e', borderRadius: 12, marginTop: 12, padding: 14 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  title: { color: '#1e2a5e', fontSize: 26, fontWeight: '800' },
  userBubble: { backgroundColor: '#fff', borderColor: '#e2e8f0', borderRadius: 12, borderWidth: 1, marginTop: 10, padding: 12 },
});
