// Shared question browser — used by PYQ Bank (source_type in
// official_pyq / official_model) and VVI (is_vvi = true), exactly like
// the website's QuestionList / pyq.tsx / vvi.tsx.
// Subjective (short/long) questions show their model_answer; MCQs are
// rendered as McqCards (server-scored, never with answers in advance).
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { fetchQuestions, type ProfileFull, type QuestionRow, type SubjectRow } from '../lib/data';
import { DIFFICULTY_LABEL, SOURCE_LABEL } from '../lib/labels';
import { COLORS, common } from '../lib/theme';
import McqCard from './McqCard';
import { Badge, EmptyCard, ErrorBox, LoadingView } from './Ui';

export type BrowserMode = 'pyq' | 'vvi';

export default function QuestionBrowser({
  mode,
  profile,
  uid,
  subjects,
}: {
  mode: BrowserMode;
  profile: ProfileFull;
  uid: string;
  subjects: SubjectRow[];
}) {
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [qtype, setQtype] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookmarked, setBookmarked] = useState<Record<string, boolean>>({});

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchQuestions({
        subjectIds: subjectId ? [subjectId] : subjects.map((s) => s.id),
        qtype: qtype ?? undefined,
        sourceTypes: mode === 'pyq' ? ['official_pyq', 'official_model'] : undefined,
        isVvi: mode === 'vvi' ? true : undefined,
        difficulty: difficulty ?? undefined,
        search: search.trim() || undefined,
        limit: 50,
      });
      setQuestions(rows);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'प्रश्न लोड नहीं हुए।');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectId, qtype, difficulty, mode]);

  function chip(label: string, active: boolean, onPress: () => void) {
    return (
      <TouchableOpacity
        key={label}
        style={[styles.chip, active ? styles.chipActive : null]}
        onPress={onPress}
      >
        <Text style={active ? styles.chipTextActive : styles.chipText}>{label}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View>
      <Text style={common.body}>
        {profile.board_code ?? ''} · कक्षा {profile.class_level ?? '—'} के प्रश्न
      </Text>
      <Text style={common.label}>विषय</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
        {chip('सभी विषय', subjectId === null, () => setSubjectId(null))}
        {subjects.map((s) => chip(s.name_hi, subjectId === s.id, () => setSubjectId(s.id)))}
      </ScrollView>
      <Text style={common.label}>प्रश्न का प्रकार</Text>
      <View style={styles.chipRowWrap}>
        {chip('सभी', qtype === null, () => setQtype(null))}
        {chip('MCQ', qtype === 'mcq', () => setQtype('mcq'))}
        {chip('लघु उत्तर', qtype === 'short', () => setQtype('short'))}
        {chip('दीर्घ उत्तर', qtype === 'long', () => setQtype('long'))}
      </View>
      <Text style={common.label}>कठिनाई</Text>
      <View style={styles.chipRowWrap}>
        {chip('सभी', difficulty === null, () => setDifficulty(null))}
        {chip('आसान', difficulty === 'easy', () => setDifficulty('easy'))}
        {chip('मध्यम', difficulty === 'medium', () => setDifficulty('medium'))}
        {chip('कठिन', difficulty === 'hard', () => setDifficulty('hard'))}
      </View>
      <TextInput
        style={common.input}
        placeholder="प्रश्न खोजें…"
        value={search}
        onChangeText={setSearch}
        onSubmitEditing={load}
        returnKeyType="search"
      />
      <TouchableOpacity style={common.primaryButton} onPress={load}>
        <Text style={common.primaryButtonText}>खोजें</Text>
      </TouchableOpacity>

      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : questions.length === 0 ? (
        <EmptyCard
          title={mode === 'pyq' ? 'अभी कोई PYQ नहीं मिला' : 'अभी कोई VVI प्रश्न नहीं मिला'}
          body={
            mode === 'pyq'
              ? 'आपके बोर्ड / कक्षा के लिए अभी सत्यापित PYQ प्रकाशित नहीं हैं। सिर्फ़ प्रकाशित, स्रोत-लेबल वाली सामग्री दिखाई जाती है।'
              : 'आपके बोर्ड / कक्षा के लिए अभी कोई VVI प्रश्न प्रकाशित नहीं है।'
          }
        />
      ) : (
        questions.map((q) =>
          q.qtype === 'mcq' ? (
            <McqCard
              key={q.id}
              question={q}
              uid={uid}
              bookmarked={bookmarked[q.id]}
              onBookmarkChange={(id, on) => setBookmarked((b) => ({ ...b, [id]: on }))}
            />
          ) : (
            <View key={q.id} style={common.card}>
              <View style={styles.badges}>
                <Badge text={SOURCE_LABEL[q.source_type] ?? q.source_type} tone="green" />
                <Badge text={DIFFICULTY_LABEL[q.difficulty] ?? q.difficulty} tone="grey" />
                {q.year ? <Badge text={`${q.year}`} tone="grey" /> : null}
                <Badge text={`${q.marks ?? 1} अंक`} tone="grey" />
              </View>
              <Text style={styles.qtext}>{q.question_text}</Text>
              {q.model_answer ? (
                <Text style={styles.modelAnswer}>आदर्श उत्तर: {q.model_answer}</Text>
              ) : null}
            </View>
          ),
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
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
  chipRow: { marginTop: 4 },
  chipRowWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  chipText: { color: COLORS.navy, fontWeight: '700' },
  chipTextActive: { color: COLORS.white, fontWeight: '700' },
  modelAnswer: { color: COLORS.bodyText, fontSize: 14, lineHeight: 21, marginTop: 10 },
  qtext: { color: COLORS.darkText, fontSize: 16, fontWeight: '600', lineHeight: 23, marginTop: 10 },
});
