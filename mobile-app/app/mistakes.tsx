// Mistake Notebook — mistakes table (own rows, board-scoped via
// subjects), stats, filters, error-type editing (only error_type /
// note are editable — the server trigger blocks the rest), retry mode
// with McqCards (correct answers auto-resolve via check_answer).
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View, StyleSheet } from 'react-native'
import McqCard from '../src/components/McqCard';
import { EmptyCard, ErrorBox, LoadingView } from '../src/components/Ui';
import {
  fetchMistakes,
  fetchQuestionsByIds,
  fetchSubjects,
  formatDateHi,
  getCurrentProfile,
  getCurrentUserId,
  updateMistake,
  type MistakeRow,
  type QuestionRow,
  type SubjectRow,
} from '../src/lib/data';
import { ERROR_TYPE_LABEL } from '../src/lib/labels';
import { COLORS, common } from '../src/lib/theme';

export default function Mistakes() {
  const [mistakes, setMistakes] = useState<MistakeRow[]>([]);
  const [questions, setQuestions] = useState<Record<string, QuestionRow>>({});
  const [subjects, setSubjects] = useState<SubjectRow[]>([]);
  const [uid, setUid] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showResolved, setShowResolved] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState<string | null>(null);
  const [errorTypeFilter, setErrorTypeFilter] = useState<string | null>(null);
  const [retry, setRetry] = useState(false);
  const [retryDone, setRetryDone] = useState(0);
  const [retryCorrect, setRetryCorrect] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const userId = await getCurrentUserId();
      setUid(userId ?? '');
      const p = await getCurrentProfile();
      if (p) setSubjects(await fetchSubjects(p).catch(() => []));
      if (!userId) {
        setLoading(false);
        return;
      }
      const rows = await fetchMistakes(userId, null);
      setMistakes(rows);
      const qs = await fetchQuestionsByIds(rows.map((r) => r.question_id));
      setQuestions(Object.fromEntries(qs.map((q) => [q.id, q])));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'गलती नोटबुक लोड नहीं हुई।');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const open = mistakes.filter((m) => !m.resolved);
  const resolved = mistakes.filter((m) => m.resolved);
  const shown = (showResolved ? resolved : open)
    .filter((m) => (subjectFilter ? m.subject_id === subjectFilter : true))
    .filter((m) => (errorTypeFilter ? m.error_type === errorTypeFilter : true));
  const retryQuestions = shown.map((m) => questions[m.question_id]).filter((q): q is QuestionRow => !!q);

  const typeCounts = Object.entries(ERROR_TYPE_LABEL).map(([key, label]) => ({
    key,
    label,
    count: open.filter((m) => m.error_type === key).length,
  }));

  async function setErrorType(m: MistakeRow, type: string) {
    try {
      await updateMistake(m.id, { error_type: type });
      setMistakes((list) => list.map((x) => (x.id === m.id ? { ...x, error_type: type } : x)));
    } catch (e: unknown) {
      Alert.alert('सेव नहीं हुआ', e instanceof Error ? e.message : 'फिर से कोशिश करें।');
    }
  }

  return (
    <ScrollView contentContainerStyle={common.container}>
      <Text style={common.title}>गलती नोटबुक</Text>
      <Text style={common.body}>गलत सवाल अपने-आप यहाँ सेव होते हैं।</Text>
      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : (
        <>
          <View style={common.card}>
            <Text style={common.cardTitle}>
              बाकी गलतियाँ: {open.length} · सुधरी: {resolved.length}
            </Text>
            {typeCounts.map((t) => (
              <Text key={t.key} style={common.body}>
                {t.label}: {t.count}
              </Text>
            ))}
          </View>

          <View style={styles.row}>
            <TouchableOpacity
              style={[styles.chip, !showResolved ? styles.chipActive : null]}
              onPress={() => {
                setShowResolved(false);
                setRetry(false);
              }}
            >
              <Text style={!showResolved ? styles.chipTextActive : styles.chipText}>बाकी ({open.length})</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.chip, showResolved ? styles.chipActive : null]}
              onPress={() => {
                setShowResolved(true);
                setRetry(false);
              }}
            >
              <Text style={showResolved ? styles.chipTextActive : styles.chipText}>सुधरी ({resolved.length})</Text>
            </TouchableOpacity>
          </View>

          <Text style={common.label}>विषय</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity
              style={[styles.chip, subjectFilter === null ? styles.chipActive : null]}
              onPress={() => setSubjectFilter(null)}
            >
              <Text style={subjectFilter === null ? styles.chipTextActive : styles.chipText}>सभी</Text>
            </TouchableOpacity>
            {subjects.map((s) => (
              <TouchableOpacity
                key={s.id}
                style={[styles.chip, subjectFilter === s.id ? styles.chipActive : null]}
                onPress={() => setSubjectFilter(s.id)}
              >
                <Text style={subjectFilter === s.id ? styles.chipTextActive : styles.chipText}>{s.name_hi}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={common.label}>गलती का प्रकार</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity
              style={[styles.chip, errorTypeFilter === null ? styles.chipActive : null]}
              onPress={() => setErrorTypeFilter(null)}
            >
              <Text style={errorTypeFilter === null ? styles.chipTextActive : styles.chipText}>सभी</Text>
            </TouchableOpacity>
            {Object.entries(ERROR_TYPE_LABEL).map(([key, label]) => (
              <TouchableOpacity
                key={key}
                style={[styles.chip, errorTypeFilter === key ? styles.chipActive : null]}
                onPress={() => setErrorTypeFilter(key)}
              >
                <Text style={errorTypeFilter === key ? styles.chipTextActive : styles.chipText}>{label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {shown.length === 0 ? (
            <EmptyCard
              title="अभी कोई गलती नहीं है"
              body="अभ्यास करें — गलत जवाब यहाँ दिखेंगे, ताकि रिवीजन में दोबारा कर सकें।"
            />
          ) : retry ? (
            <View>
              <Text style={[common.body, { fontWeight: '700' }]}>
                दोबारा प्रयास: {retryCorrect}/{retryDone} सही · {retryQuestions.length} प्रश्न
              </Text>
              {retryQuestions.map((q) => (
                <McqCard
                  key={q.id}
                  question={q}
                  uid={uid}
                  onAnswered={(ok) => {
                    setRetryDone((d) => d + 1);
                    if (ok) setRetryCorrect((c) => c + 1);
                  }}
                />
              ))}
              <TouchableOpacity
                style={common.ghostButton}
                onPress={() => {
                  setRetry(false);
                  load();
                }}
              >
                <Text style={common.ghostButtonText}>सूची पर वापस जाएँ (सुधरी गलतियाँ अपडेट होंगी)</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <TouchableOpacity
                style={common.primaryButton}
                onPress={() => {
                  setRetryDone(0);
                  setRetryCorrect(0);
                  setRetry(true);
                }}
              >
                <Text style={common.primaryButtonText}>{shown.length} प्रश्न दोबारा करें</Text>
              </TouchableOpacity>
              {shown.map((m) => {
                const q = questions[m.question_id];
                return (
                  <View key={m.id} style={common.card}>
                    <Text style={common.cardTitle}>{q?.question_text ?? 'प्रश्न लोड नहीं हुआ'}</Text>
                    <Text style={common.body}>
                      {m.wrong_count ?? 1}× गलत · {formatDateHi(m.last_wrong_at)}
                      {q?.difficulty ? ` · ${q.difficulty}` : ''}
                    </Text>
                    <Text style={common.label}>गलती का प्रकार</Text>
                    <View style={styles.row}>
                      {Object.entries(ERROR_TYPE_LABEL).map(([key, label]) => (
                        <TouchableOpacity
                          key={key}
                          style={[styles.chip, m.error_type === key ? styles.chipActive : null]}
                          onPress={() => setErrorType(m, key)}
                        >
                          <Text style={m.error_type === key ? styles.chipTextActive : styles.chipText}>{label}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                );
              })}
            </>
          )}
        </>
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
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  chipActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  chipText: { color: COLORS.navy, fontWeight: '700' },
  chipTextActive: { color: COLORS.white, fontWeight: '700' },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
});
