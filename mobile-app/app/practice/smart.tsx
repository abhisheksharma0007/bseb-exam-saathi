// Smart practice — adaptive_questions RPC (audit §5.1): the server
// picks questions by weakness (reason in Hindi per question) and
// difficulty from the last 10 answers. Client only renders McqCards.
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View, StyleSheet } from 'react-native'
import McqCard from '../../src/components/McqCard';
import { EmptyCard, ErrorBox, LoadingView } from '../../src/components/Ui';
import {
  adaptiveQuestions,
  fetchQuestionsByIds,
  fetchSubjects,
  getCurrentProfile,
  getCurrentUserId,
  type QuestionRow,
  type SubjectRow,
} from '../../src/lib/data';
import { COLORS, common } from '../../src/lib/theme';

export default function SmartPractice() {
  const [subjects, setSubjects] = useState<SubjectRow[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [uid, setUid] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const [answered, setAnswered] = useState(0);
  const [correct, setCorrect] = useState(0);

  useEffect(() => {
    (async () => {
      setUid(await getCurrentUserId());
      const p = await getCurrentProfile();
      if (p) setSubjects(await fetchSubjects(p).catch(() => []));
    })();
  }, []);

  async function start() {
    if (!uid) {
      setError('लॉगिन ज़रूरी है — पहले लॉगिन करें।');
      return;
    }
    setLoading(true);
    setError(null);
    setAnswered(0);
    setCorrect(0);
    try {
      const subjectIds = selectedSubject ? [selectedSubject] : subjects.map((s) => s.id);
      const picked = await adaptiveQuestions(subjectIds, null, 10);
      const rows = await fetchQuestionsByIds(picked.map((p) => p.id));
      setQuestions(rows);
      setReasons(Object.fromEntries(picked.map((p) => [p.id, p.reason])));
      setStarted(true);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'स्मार्ट प्रश्न लोड नहीं हुए।');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={common.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={{ color: COLORS.navy, fontWeight: '700' }}>← वापस</Text>
      </TouchableOpacity>
      <Text style={common.title}>स्मार्ट अभ्यास</Text>
      <Text style={common.body}>
        सर्वर आपकी कमज़ोरी के हिसाब से प्रश्न चुनता है — पहले गलत हुए, कमज़ोर अध्याय, या नए
        प्रश्न। कठिनाई आपके पिछले 10 उत्तरों से तय होती है।
      </Text>
      <Text style={common.label}>विषय</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <TouchableOpacity
          style={[styles.chip, selectedSubject === null ? styles.chipActive : null]}
          onPress={() => setSelectedSubject(null)}
        >
          <Text style={selectedSubject === null ? styles.chipTextActive : styles.chipText}>मिक्स — सभी विषय</Text>
        </TouchableOpacity>
        {subjects.map((s) => (
          <TouchableOpacity
            key={s.id}
            style={[styles.chip, selectedSubject === s.id ? styles.chipActive : null]}
            onPress={() => setSelectedSubject(s.id)}
          >
            <Text style={selectedSubject === s.id ? styles.chipTextActive : styles.chipText}>{s.name_hi}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <TouchableOpacity style={common.primaryButton} onPress={start} disabled={loading}>
        <Text style={common.primaryButtonText}>{loading ? 'तैयार हो रहा है…' : started ? 'अगला सेट' : 'शुरू करें'}</Text>
      </TouchableOpacity>
      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={start} />
      ) : started && questions.length === 0 ? (
        <EmptyCard
          title="कोई प्रश्न नहीं मिला"
          body="इस चयन के लिए अभी कोई अडैप्टिव प्रश्न उपलब्ध नहीं है। पहले कुछ सामान्य MCQ हल करें, फिर स्मार्ट अभ्यास आज़माएँ।"
        />
      ) : started ? (
        <View>
          <Text style={[common.body, { fontWeight: '700' }]}>
            स्कोर: {correct}/{answered} सही · {questions.length} प्रश्न
          </Text>
          {questions.map((q) => (
            <McqCard
              key={q.id}
              question={q}
              uid={uid ?? ''}
              reason={reasons[q.id]}
              onAnswered={(ok) => {
                setAnswered((a) => a + 1);
                if (ok) setCorrect((c) => c + 1);
              }}
            />
          ))}
        </View>
      ) : null}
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
});
