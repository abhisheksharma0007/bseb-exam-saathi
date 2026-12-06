// AI Teacher — HONEST DISABLED STATE (audit §7.1, blocker #1).
// The VPS has no AI provider key (it does not exist and cannot be
// recreated there), so /api/public/mobile/ai-teacher fails for
// every mode — the website itself cannot answer AI requests either.
// This screen therefore:
//  - explains the block in plain Hindi and never fakes an answer,
//  - shows past AI conversations (read from ai_conversations /
//    ai_messages) if any exist,
//  - offers a real "स्थिति जाँचें" probe that calls the endpoint once
//    and shows the server's real reply or real error — if a provider
//    key is ever supplied, the same call starts working and the chat
//    input unlocks.
// The input is disabled until a probe succeeds.
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { AiTeacherError, askAiTeacher, type AiMessage } from '../src/lib/api';
import { fetchAiConversations, fetchAiMessages, getCurrentUserId } from '../src/lib/data';
import { COLORS, common } from '../src/lib/theme';

const STARTERS = [
  'प्रकाश संश्लेषण आसान हिंदी में समझाओ',
  'द्विघात समीकरण का सूत्र और एक उदाहरण',
  'इस अध्याय का 5 बिंदुओं में सारांश दो',
  'मुझे 5 MCQ बनाकर दो',
];

export default function AiTeacher() {
  const params = useLocalSearchParams<{ chapterId?: string }>();
  const [status, setStatus] = useState<'unknown' | 'down' | 'up'>('unknown');
  const [statusMsg, setStatusMsg] = useState('');
  const [checking, setChecking] = useState(false);
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [explain, setExplain] = useState<'simple' | 'board' | 'deep'>('simple');
  const [conversations, setConversations] = useState<Array<{ id: string; title: string | null; created_at: string | null }>>([]);
  const [openConv, setOpenConv] = useState<string | null>(null);
  const [convMessages, setConvMessages] = useState<Array<{ id: string; role: string; content: string }>>([]);

  useEffect(() => {
    (async () => {
      const uid = await getCurrentUserId();
      if (uid) setConversations(await fetchAiConversations(uid).catch(() => []));
    })();
  }, []);

  async function checkStatus() {
    setChecking(true);
    try {
      const reply = await askAiTeacher([{ role: 'user', content: 'नमस्ते' }], {
        chapterId: params.chapterId,
      });
      setStatus('up');
      setStatusMsg('AI Teacher उपलब्ध है — आप सवाल पूछ सकते हैं।');
      setMessages([{ role: 'user', content: 'नमस्ते' }, { role: 'assistant', content: reply }]);
    } catch (e: unknown) {
      setStatus('down');
      if (e instanceof AiTeacherError && e.status === 503) {
        setStatusMsg('AI Teacher अभी बंद है — सर्वर पर AI की कुंजी (key) मौजूद नहीं है।');
      } else if (e instanceof AiTeacherError && e.status === 429) {
        setStatusMsg('आज की AI सीमा पूरी हो गई। कल फिर आएँ।');
        setStatus('up'); // endpoint works, just rate-limited
      } else if (e instanceof AiTeacherError) {
        setStatusMsg(e.message);
      } else {
        setStatusMsg('AI Teacher अभी उपलब्ध नहीं है — सर्वर से जवाब नहीं मिला। बाद में कोशिश करें।');
      }
    } finally {
      setChecking(false);
    }
  }

  async function send() {
    const q = input.trim();
    if (!q || busy || status !== 'up') return;
    const next: AiMessage[] = [...messages, { role: 'user', content: q }];
    setMessages(next);
    setInput('');
    setBusy(true);
    try {
      const answer = await askAiTeacher(next, { explain, chapterId: params.chapterId });
      setMessages([...next, { role: 'assistant', content: answer }]);
    } catch (e: unknown) {
      Alert.alert('AI Teacher', e instanceof Error ? e.message : 'कुछ गड़बड़ हुई। बाद में कोशिश करें।');
      if (e instanceof AiTeacherError && (e.status === 503 || e.status === 500)) setStatus('down');
    } finally {
      setBusy(false);
    }
  }

  async function openConversation(id: string) {
    setOpenConv(id);
    setConvMessages(await fetchAiMessages(id).catch(() => []));
  }

  const explainLabel: Record<string, string> = {
    simple: 'सरल व्याख्या',
    board: 'बोर्ड परीक्षा उत्तर',
    deep: 'गहरी अवधारणा',
  };

  return (
    <View style={common.container}>
      <Text style={common.title}>AI Teacher</Text>
      <Text style={common.body}>हिंदी, हिंग्लिश या English में डाउट पूछो।</Text>

      {status !== 'up' ? (
        <View style={styles.disabledBox}>
          <Text style={styles.disabledTitle}>AI Teacher अभी बंद है</Text>
          <Text style={styles.disabledBody}>
            AI Teacher के लिए सर्वर पर AI प्रदाता की कुंजी (key) मौजूद नहीं है, इसलिए अभी कोई
            सवाल का जवाब नहीं दिया जा सकता। यह वेबसाइट पर भी बंद है। कुंजी मिलते ही यह अपने-आप
            चालू हो जाएगा — तब तक कृपया कोई भी AI उत्तर यहाँ न माँगें।
          </Text>
          {statusMsg ? <Text style={styles.disabledBody}>{statusMsg}</Text> : null}
          <TouchableOpacity style={common.primaryButton} onPress={checkStatus} disabled={checking}>
            <Text style={common.primaryButtonText}>{checking ? 'जाँच हो रही है…' : 'स्थिति जाँचें'}</Text>
          </TouchableOpacity>
          <Text style={common.note}>
            नोट: AI के उत्तर कभी पहले से लिखे हुए या नकली नहीं होते — जब तक सर्वर जवाब न दे, ऐप
            कोई उत्तर नहीं दिखाता।
          </Text>
        </View>
      ) : (
        <Text style={styles.okBanner}>✓ {statusMsg}</Text>
      )}

      {status === 'up' ? (
        <>
          <Text style={common.label}>समझाने का तरीका</Text>
          <View style={styles.row}>
            {(['simple', 'board', 'deep'] as const).map((e) => (
              <TouchableOpacity
                key={e}
                style={[styles.chip, explain === e ? styles.chipActive : null]}
                onPress={() => setExplain(e)}
              >
                <Text style={explain === e ? styles.chipTextActive : styles.chipText}>{explainLabel[e]}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={common.label}>शुरुआती सवाल</Text>
          <View style={styles.row}>
            {STARTERS.map((s) => (
              <TouchableOpacity key={s} style={styles.chip} onPress={() => setInput(s)}>
                <Text style={styles.chipText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      ) : null}

      <ScrollView style={styles.chat}>
        {messages.length === 0 && status !== 'up' ? (
          <Text style={common.body}>उदाहरण: “न्यूटन का दूसरा नियम उदाहरण से समझाओ।”</Text>
        ) : null}
        {messages.map((m, i) => (
          <View key={i} style={m.role === 'user' ? styles.userBubble : styles.aiBubble}>
            <Text>{m.content}</Text>
          </View>
        ))}
      </ScrollView>

      <TextInput
        style={[common.input, status !== 'up' ? styles.inputDisabled : null]}
        placeholder={status === 'up' ? 'अपना सवाल लिखो…' : 'AI बंद है — सवाल नहीं भेजा जा सकता'}
        value={input}
        onChangeText={setInput}
        multiline
        editable={status === 'up' && !busy}
      />
      <TouchableOpacity style={common.primaryButton} onPress={send} disabled={busy || status !== 'up'}>
        <Text style={common.primaryButtonText}>{busy ? 'सोच रहा है…' : 'भेजें'}</Text>
      </TouchableOpacity>
      <Text style={common.note}>
        AI स्कोरिंग / उत्तर सिर्फ़ सांकेतिक है, आधिकारिक नहीं। संवेदनशील व्यक्तिगत जानकारी,
        पहचान पत्र या पासवर्ड कभी न भेजें।
      </Text>

      {conversations.length > 0 ? (
        <View style={styles.history}>
          <Text style={common.sectionTitle}>पिछली बातचीत</Text>
          {conversations.map((c) => (
            <TouchableOpacity key={c.id} style={common.card} onPress={() => openConversation(c.id)}>
              <Text style={common.cardTitle}>{c.title ?? 'नई बातचीत'}</Text>
              {openConv === c.id
                ? convMessages.map((m) => (
                    <Text key={m.id} style={common.body}>
                      {m.role === 'user' ? 'आप: ' : 'AI: '}
                      {m.content}
                    </Text>
                  ))
                : null}
            </TouchableOpacity>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  aiBubble: { backgroundColor: COLORS.primarySoft, borderRadius: 12, marginTop: 10, padding: 12 },
  chat: { flex: 1, marginTop: 12 },
  chip: {
    borderColor: COLORS.borderStrong,
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 8,
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  chipText: { color: COLORS.navy, fontWeight: '700' },
  chipTextActive: { color: COLORS.white, fontWeight: '700' },
  disabledBody: { color: COLORS.bodyText, fontSize: 14, lineHeight: 21, marginTop: 8 },
  disabledBox: {
    backgroundColor: COLORS.saffronSoft,
    borderColor: COLORS.saffron,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 14,
    padding: 16,
  },
  disabledTitle: { color: COLORS.saffronText, fontSize: 17, fontWeight: '800' },
  history: { marginTop: 8 },
  inputDisabled: { backgroundColor: COLORS.muted },
  okBanner: { color: COLORS.leaf, fontSize: 14, fontWeight: '700', marginTop: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  userBubble: { backgroundColor: COLORS.card, borderColor: COLORS.border, borderRadius: 12, borderWidth: 1, marginTop: 10, padding: 12 },
});
