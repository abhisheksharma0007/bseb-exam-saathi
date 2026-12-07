// Support — ticket form + own ticket list (with admin replies and
// reopen) + the email card as fallback. The support email is still
// unverified (audit §7.3) — the note says so honestly.
import { useFocusEffect } from 'expo-router';
import * as Linking from 'expo-linking';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View, StyleSheet } from 'react-native'
import { EmptyCard, ErrorBox, LoadingView } from '../src/components/Ui';
import { createSupportTicket, fetchSupportTickets, formatDateHi, getCurrentUserId, reopenTicket, type TicketRow } from '../src/lib/data';
import { SUPPORT_EMAIL, TICKET_CATEGORY_LABEL, TICKET_STATUS_LABEL } from '../src/lib/labels';
import { COLORS, common } from '../src/lib/theme';

const CATEGORIES = ['general', 'content_correction', 'wrong_answer', 'ai_feedback', 'account'];

export default function Support() {
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uid, setUid] = useState<string | null>(null);
  const [category, setCategory] = useState('general');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const userId = await getCurrentUserId();
      setUid(userId);
      if (userId) setTickets(await fetchSupportTickets(userId));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'टिकट लोड नहीं हुए।');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function send() {
    if (subject.trim().length < 3) {
      Alert.alert('विषय कम से कम 3 अक्षर का होना चाहिए');
      return;
    }
    if (message.trim().length < 10) {
      Alert.alert('संदेश कम से कम 10 अक्षर का होना चाहिए');
      return;
    }
    if (!uid) {
      Alert.alert('पहले लॉगिन करें');
      return;
    }
    setSending(true);
    try {
      await createSupportTicket(uid, category, subject.trim(), message.trim());
      setSubject('');
      setMessage('');
      Alert.alert('टिकट बन गया', 'टीम जल्द जवाब देगी — जवाब यहीं दिखेगा।');
      await load();
    } catch (e: unknown) {
      Alert.alert('टिकट नहीं बना', e instanceof Error ? e.message : 'फिर से कोशिश करें।');
    } finally {
      setSending(false);
    }
  }

  async function reopen(id: string) {
    try {
      await reopenTicket(id);
      await load();
    } catch (e: unknown) {
      Alert.alert('फिर से खोलना नहीं हुआ', e instanceof Error ? e.message : 'फिर से कोशिश करें।');
    }
  }

  return (
    <ScrollView contentContainerStyle={common.container}>
      <Text style={common.title}>सहायता</Text>
      <Text style={common.body}>सवाल, सुझाव या सामग्री में गलती — हमें बताएँ।</Text>

      <View style={common.card}>
        <Text style={common.cardTitle}>ईमेल</Text>
        <Text style={common.body}>{SUPPORT_EMAIL}</Text>
        <Text style={common.note}>
          यह ईमेल अभी वेरिफ़ाई नहीं है — Play Store रिलीज़ से पहले मालिक को एक वर्किंग,
          वेरिफ़ाई किया हुआ सपोर्ट ईमेल देना होगा।
        </Text>
        <TouchableOpacity style={common.primaryButton} onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}>
          <Text style={common.primaryButtonText}>ईमेल करें</Text>
        </TouchableOpacity>
      </View>

      <Text style={common.sectionTitle}>नया टिकट बनाएँ</Text>
      <Text style={common.label}>श्रेणी</Text>
      <View style={styles.row}>
        {CATEGORIES.map((c) => (
          <TouchableOpacity
            key={c}
            style={[styles.chip, category === c ? styles.chipActive : null]}
            onPress={() => setCategory(c)}
          >
            <Text style={category === c ? styles.chipTextActive : styles.chipText}>
              {TICKET_CATEGORY_LABEL[c] ?? c}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <TextInput style={common.input} placeholder="विषय (कम से कम 3 अक्षर)" value={subject} onChangeText={setSubject} />
      <TextInput
        style={[common.input, { minHeight: 100, textAlignVertical: 'top' }]}
        placeholder="संदेश (कम से कम 10 अक्षर)"
        value={message}
        onChangeText={setMessage}
        multiline
      />
      <TouchableOpacity style={common.primaryButton} onPress={send} disabled={sending}>
        <Text style={common.primaryButtonText}>{sending ? 'भेजा जा रहा है…' : 'टिकट भेजें'}</Text>
      </TouchableOpacity>

      <Text style={common.sectionTitle}>मेरे टिकट</Text>
      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : tickets.length === 0 ? (
        <EmptyCard title="अभी कोई टिकट नहीं" body="आपके टिकट और उनके जवाब यहाँ दिखेंगे।" />
      ) : (
        tickets.map((t) => (
          <View key={t.id} style={common.card}>
            <Text style={common.cardTitle}>{t.subject}</Text>
            <Text style={common.body}>
              {TICKET_CATEGORY_LABEL[t.category] ?? t.category} · {TICKET_STATUS_LABEL[t.status] ?? t.status} ·{' '}
              {formatDateHi(t.created_at)}
            </Text>
            <Text style={common.body}>{t.message}</Text>
            {t.admin_reply ? (
              <Text style={[common.body, { fontWeight: '700' }]}>टीम का जवाब: {t.admin_reply}</Text>
            ) : null}
            {t.status === 'resolved' ? (
              <TouchableOpacity onPress={() => reopen(t.id)}>
                <Text style={{ color: COLORS.navy, fontWeight: '700', marginTop: 8 }}>फिर से खोलें</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
  row: { flexDirection: 'row', flexWrap: 'wrap' },
});
