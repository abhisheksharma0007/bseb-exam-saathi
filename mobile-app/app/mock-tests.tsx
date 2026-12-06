// Mock tests list — published tests for the student's board/class/
// stream + own submitted attempts history.
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Badge, EmptyCard, ErrorBox, LoadingView } from '../src/components/Ui';
import { fetchMyAttempts, fetchTestQuestionCount, fetchTests, getCurrentProfile, getCurrentUserId, formatDateHi, type TestRow } from '../src/lib/data';
import { TEST_TYPE_LABEL } from '../src/lib/labels';
import { COLORS, common } from '../src/lib/theme';

export default function MockTests() {
  const [tests, setTests] = useState<Array<TestRow & { qcount: number }>>([]);
  const [history, setHistory] = useState<Array<{ id: string; test_id: string; submitted_at: string | null; score: number | null; total: number | null; tests: { title: string } | null }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const p = await getCurrentProfile();
      const uid = await getCurrentUserId();
      if (!p || !p.class_level) {
        setLoading(false);
        return;
      }
      const rows = await fetchTests(p);
      const withCounts = await Promise.all(
        rows.map(async (t) => ({ ...t, qcount: await fetchTestQuestionCount(t.id).catch(() => 0) })),
      );
      setTests(withCounts);
      if (uid) setHistory(await fetchMyAttempts(uid, 10));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'मॉक टेस्ट लोड नहीं हुए।');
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
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={{ color: COLORS.navy, fontWeight: '700' }}>← वापस</Text>
      </TouchableOpacity>
      <Text style={common.title}>मॉक टेस्ट</Text>
      <Text style={common.body}>असली परीक्षा जैसा टाइमर, रिव्यू मार्क और विस्तृत रिज़ल्ट।</Text>
      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : tests.length === 0 ? (
        <EmptyCard
          title="अभी कोई टेस्ट नहीं"
          body="इस बोर्ड और कक्षा के सत्यापित टेस्ट अभी प्रकाशित नहीं हैं।"
        />
      ) : (
        tests.map((t) => (
          <TouchableOpacity
            key={t.id}
            style={common.card}
            onPress={() => router.push({ pathname: '/mock-test/[id]', params: { id: t.id } })}
          >
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              <Badge text={TEST_TYPE_LABEL[t.test_type] ?? t.test_type} tone="blue" />
              {t.is_demo ? <Badge text="डेमो" tone="grey" /> : null}
            </View>
            <Text style={[common.cardTitle, { marginTop: 8 }]}>{t.title}</Text>
            {t.description ? <Text style={common.body}>{t.description}</Text> : null}
            <Text style={common.body}>
              {t.duration_minutes} मिनट · {t.qcount} प्रश्न · {t.marks_per_question} अंक/प्रश्न
              {t.negative_marks ? ` · गलत पर −${t.negative_marks}` : ' · कोई निगेटिव मार्किंग नहीं'}
              {' · '}अधिकतम {t.max_attempts} प्रयास
            </Text>
          </TouchableOpacity>
        ))
      )}

      {history.length > 0 ? (
        <View>
          <Text style={common.sectionTitle}>मेरे टेस्ट इतिहास</Text>
          {history.map((h) => (
            <TouchableOpacity
              key={h.id}
              style={common.card}
              onPress={() => router.push({ pathname: '/results/[id]', params: { id: h.id } })}
            >
              <Text style={common.cardTitle}>{h.tests?.title ?? 'टेस्ट'}</Text>
              <Text style={common.body}>
                स्कोर: {h.score ?? 0}/{h.total ?? 0} · {formatDateHi(h.submitted_at)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}
