// Spaced revision — revision_items (own, due first). Due questions
// render as McqCards (first 30); correct answers advance the interval
// server-side (1 → 3 → 7 → 14 → 30 days).
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import McqCard from '../src/components/McqCard';
import { EmptyCard, ErrorBox, LoadingView } from '../src/components/Ui';
import {
  fetchQuestionsByIds,
  fetchRevisionItems,
  getCurrentUserId,
  todayKey,
  type QuestionRow,
} from '../src/lib/data';
import { common } from '../src/lib/theme';

export default function Revision() {
  const [due, setDue] = useState<QuestionRow[]>([]);
  const [upcoming, setUpcoming] = useState(0);
  const [uid, setUid] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [answered, setAnswered] = useState(0);
  const [correct, setCorrect] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const userId = await getCurrentUserId();
      setUid(userId ?? '');
      if (!userId) {
        setLoading(false);
        return;
      }
      const items = await fetchRevisionItems(userId);
      const today = todayKey();
      const dueItems = items.filter((i) => !i.due_at || i.due_at <= today);
      const upcomingItems = items.filter((i) => i.due_at && i.due_at > today);
      setUpcoming(upcomingItems.length);
      setDue(await fetchQuestionsByIds(dueItems.slice(0, 30).map((i) => i.question_id)));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'रिवीजन लोड नहीं हुआ।');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <ScrollView contentContainerStyle={common.container}>
      <Text style={common.title}>आज का रिवीजन</Text>
      <Text style={common.body}>
        गलत उत्तर 1 → 3 → 7 → 14 → 30 दिन के अंतराल पर लौटते हैं। सही करते रहें तो अंतराल
        बढ़ता है।
      </Text>
      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : due.length === 0 ? (
        <EmptyCard
          title="आज का रिवीजन पूरा ✅"
          body={
            upcoming > 0
              ? `आगे ${upcoming} प्रश्न निर्धारित हैं।`
              : 'अभी कोई रिवीजन बाकी नहीं है — अभ्यास करें, गलत प्रश्न यहाँ लौटेंगे।'
          }
        />
      ) : (
        <View>
          <View style={common.card}>
            <Text style={common.cardTitle}>
              आज बाकी: {due.length} प्रश्न · आगे निर्धारित: {upcoming}
            </Text>
            <Text style={common.body}>
              स्कोर: {correct}/{answered} सही
            </Text>
          </View>
          {due.map((q) => (
            <McqCard
              key={q.id}
              question={q}
              uid={uid}
              onAnswered={(ok) => {
                setAnswered((a) => a + 1);
                if (ok) setCorrect((c) => c + 1);
              }}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}
