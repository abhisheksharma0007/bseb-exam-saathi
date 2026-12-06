// Chapter detail — 7 tabs like the website /chapters/$id:
// ओवरव्यू, नोट्स, महत्वपूर्ण प्रश्न, अभ्यास, फ़्लैशकार्ड, टेस्ट, AI से पूछें.
// Viewing auto-upserts chapter_progress; "पूरा मार्क करें" toggles it.
// Notes render as plain text (website uses markdown; the app shows the
// raw body text — no markdown renderer is installed).
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Linking, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import McqCard from '../../src/components/McqCard';
import { Badge, EmptyCard, ErrorBox, LoadingView } from '../../src/components/Ui';
import {
  fetchChapter,
  fetchChapterProgress,
  fetchChapterTests,
  fetchFlashcards,
  fetchNotes,
  fetchQuestions,
  getCurrentUserId,
  markChapterViewed,
  reportContent,
  setChapterCompleted,
  type ChapterRow,
  type FlashcardRow,
  type NoteRow,
  type QuestionRow,
  type TestRow,
} from '../../src/lib/data';
import { NOTE_KIND_LABEL, SOURCE_LABEL } from '../../src/lib/labels';
import { COLORS, common } from '../../src/lib/theme';

type Tab = 'overview' | 'notes' | 'important' | 'practice' | 'flashcards' | 'tests';

const TABS: Array<{ key: Tab; label: string }> = [
  { key: 'overview', label: 'ओवरव्यू' },
  { key: 'notes', label: 'नोट्स' },
  { key: 'important', label: 'महत्वपूर्ण प्रश्न' },
  { key: 'practice', label: 'अभ्यास' },
  { key: 'flashcards', label: 'फ़्लैशकार्ड' },
  { key: 'tests', label: 'टेस्ट' },
];

export default function ChapterPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [chapter, setChapter] = useState<ChapterRow | null>(null);
  const [notes, setNotes] = useState<NoteRow[]>([]);
  const [important, setImportant] = useState<QuestionRow[]>([]);
  const [practice, setPractice] = useState<QuestionRow[]>([]);
  const [cards, setCards] = useState<FlashcardRow[]>([]);
  const [tests, setTests] = useState<TestRow[]>([]);
  const [completed, setCompleted] = useState(false);
  const [uid, setUid] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const [onlyHard, setOnlyHard] = useState(false);
  const [hardCards, setHardCards] = useState<Record<string, boolean>>({});
  const [answered, setAnswered] = useState(0);
  const [correct, setCorrect] = useState(0);

  async function load() {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const userId = await getCurrentUserId();
      setUid(userId);
      const ch = await fetchChapter(id);
      setChapter(ch);
      if (!ch) {
        setLoading(false);
        return;
      }
      if (userId) {
        await markChapterViewed(userId, id);
        const prog = await fetchChapterProgress(userId);
        setCompleted(!!prog[id]?.completed);
      }
      const [n, imp, prac, fc, t] = await Promise.all([
        fetchNotes(id),
        fetchQuestions({ chapterId: id, qtype: undefined, limit: 50 }).then((rows) =>
          rows.filter((r) => r.qtype !== 'mcq'),
        ),
        fetchQuestions({ chapterId: id, qtype: 'mcq', limit: 20 }),
        fetchFlashcards(id),
        fetchChapterTests(id),
      ]);
      setNotes(n);
      setImportant(imp);
      setPractice(prac);
      setCards(fc);
      setTests(t);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'अध्याय लोड नहीं हुआ।');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function toggleComplete() {
    if (!uid || !id) return;
    const next = !completed;
    setCompleted(next);
    try {
      await setChapterCompleted(uid, id, next);
    } catch (e: unknown) {
      setCompleted(!next);
      Alert.alert('सेव नहीं हुआ', e instanceof Error ? e.message : 'फिर से कोशिश करें।');
    }
  }

  async function reportNote(note: NoteRow) {
    if (!uid) return;
    Alert.alert('नोट की रिपोर्ट', 'गलत सामग्री की रिपोर्ट भेजें?', [
      { text: 'रद्द करें' },
      {
        text: 'रिपोर्ट भेजें',
        onPress: async () => {
          try {
            await reportContent(uid, 'note', note.id, note.body ?? note.title ?? '', 'सामग्री में गलती है');
            Alert.alert('रिपोर्ट भेजी गई', 'धन्यवाद — टीम इसकी समीक्षा करेगी।');
          } catch (e: unknown) {
            Alert.alert('रिपोर्ट नहीं भेजी गई', e instanceof Error ? e.message : 'फिर से कोशिश करें।');
          }
        },
      },
    ]);
  }

  const visibleCards = onlyHard ? cards.filter((c) => hardCards[c.id]) : cards;

  return (
    <ScrollView contentContainerStyle={common.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={{ color: COLORS.navy, fontWeight: '700' }}>← वापस</Text>
      </TouchableOpacity>
      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : !chapter ? (
        <EmptyCard title="अध्याय नहीं मिला" body="यह अध्याय अब उपलब्ध नहीं है।" />
      ) : (
        <>
          <Text style={common.title}>{chapter.title_hi}</Text>
          {chapter.title_en ? <Text style={common.body}>{chapter.title_en}</Text> : null}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
            {chapter.estimated_minutes ? <Badge text={`${chapter.estimated_minutes} मिनट`} tone="grey" /> : null}
            {chapter.is_demo ? <Badge text="डेमो" tone="grey" /> : null}
            {completed ? <Badge text="✓ पूरा हुआ" tone="green" /> : null}
          </View>
          {chapter.is_demo ? (
            <EmptyCard
              title="डेमो अध्याय"
              body="यह नमूना सामग्री है — आधिकारिक नहीं। स्रोत: Demo data — not official"
            />
          ) : null}
          <TouchableOpacity style={common.ghostButton} onPress={toggleComplete}>
            <Text style={common.ghostButtonText}>{completed ? '✓ पूरा मार्क किया — हटाएँ' : 'पूरा मार्क करें'}</Text>
          </TouchableOpacity>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 16 }}>
            {TABS.map((t) => (
              <TouchableOpacity
                key={t.key}
                style={{
                  backgroundColor: tab === t.key ? COLORS.navy : COLORS.card,
                  borderColor: COLORS.borderStrong,
                  borderRadius: 999,
                  borderWidth: 1,
                  marginRight: 8,
                  paddingHorizontal: 14,
                  paddingVertical: 9,
                }}
                onPress={() => setTab(t.key)}
              >
                <Text style={{ color: tab === t.key ? COLORS.white : COLORS.navy, fontWeight: '700' }}>{t.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {tab === 'overview' ? (
            <View>
              {chapter.overview ? (
                <View style={common.card}>
                  <Text style={common.cardTitle}>ओवरव्यू</Text>
                  <Text style={common.body}>{chapter.overview}</Text>
                </View>
              ) : (
                <EmptyCard title="ओवरव्यू नहीं है" body="इस अध्याय का ओवरव्यू अभी प्रकाशित नहीं है।" />
              )}
              {chapter.objectives ? (
                <View style={common.card}>
                  <Text style={common.cardTitle}>उद्देश्य</Text>
                  <Text style={common.body}>{chapter.objectives}</Text>
                </View>
              ) : null}
              {chapter.source_reference ? (
                <Text style={common.note}>स्रोत: {chapter.source_reference}</Text>
              ) : null}
              <TouchableOpacity
                style={common.primaryButton}
                onPress={() => router.push({ pathname: '/ai-teacher', params: { chapterId: id } })}
              >
                <Text style={common.primaryButtonText}>AI से पूछें →</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          {tab === 'notes' ? (
            <View>
              {notes.length === 0 ? (
                <EmptyCard title="अभी कोई नोट्स नहीं" body="इस अध्याय के नोट्स अभी प्रकाशित नहीं हैं।" />
              ) : (
                notes.map((n) => (
                  <View key={n.id} style={common.card}>
                    <Badge text={NOTE_KIND_LABEL[n.kind] ?? n.kind} tone="blue" />
                    <Text style={[common.cardTitle, { marginTop: 8 }]}>{n.title ?? NOTE_KIND_LABEL[n.kind] ?? n.kind}</Text>
                    {n.body ? <Text style={common.body}>{n.body}</Text> : null}
                    {n.pdf_url ? (
                      <TouchableOpacity onPress={() => Linking.openURL(n.pdf_url as string)}>
                        <Text style={{ color: COLORS.primary, fontWeight: '700', marginTop: 10 }}>PDF खोलें →</Text>
                      </TouchableOpacity>
                    ) : null}
                    <TouchableOpacity onPress={() => reportNote(n)} style={{ marginTop: 10 }}>
                      <Text style={{ color: COLORS.navy, fontSize: 13, fontWeight: '700' }}>⚑ नोट की रिपोर्ट करें</Text>
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </View>
          ) : null}

          {tab === 'important' ? (
            <View>
              {important.length === 0 ? (
                <EmptyCard title="अभी कोई महत्वपूर्ण प्रश्न नहीं" body="इस अध्याय के लघु/दीर्घ प्रश्न अभी प्रकाशित नहीं हैं।" />
              ) : (
                important.map((q) => (
                  <View key={q.id} style={common.card}>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                      <Badge text={SOURCE_LABEL[q.source_type] ?? q.source_type} tone="green" />
                      <Badge text={`${q.marks ?? 1} अंक`} tone="grey" />
                    </View>
                    <Text style={[common.cardTitle, { marginTop: 8 }]}>{q.question_text}</Text>
                    {q.model_answer ? (
                      <Text style={common.body}>आदर्श उत्तर: {q.model_answer}</Text>
                    ) : null}
                  </View>
                ))
              )}
            </View>
          ) : null}

          {tab === 'practice' ? (
            <View>
              <Text style={common.body}>
                स्कोर: {correct}/{answered} सही
              </Text>
              {practice.length === 0 ? (
                <EmptyCard
                  title="कोई प्रश्न नहीं"
                  body="इस बोर्ड और चयन के प्रश्न अभी प्रकाशित नहीं हैं।"
                />
              ) : (
                practice.map((q) => (
                  <McqCard
                    key={q.id}
                    question={q}
                    uid={uid ?? ''}
                    onAnswered={(ok) => {
                      setAnswered((a) => a + 1);
                      if (ok) setCorrect((c) => c + 1);
                    }}
                  />
                ))
              )}
            </View>
          ) : null}

          {tab === 'flashcards' ? (
            <View>
              <TouchableOpacity
                style={common.ghostButton}
                onPress={() => setOnlyHard((v) => !v)}
              >
                <Text style={common.ghostButtonText}>
                  {onlyHard ? 'सभी कार्ड दिखाएँ' : 'सिर्फ़ कठिन कार्ड दिखाएँ'}
                </Text>
              </TouchableOpacity>
              {cards.length === 0 ? (
                <EmptyCard title="अभी कोई फ़्लैशकार्ड नहीं" body="इस अध्याय के फ़्लैशकार्ड अभी प्रकाशित नहीं हैं।" />
              ) : visibleCards.length === 0 ? (
                <EmptyCard title="कोई कठिन कार्ड नहीं" body="आपने अभी कोई कार्ड कठिन नहीं चिह्नित किया है।" />
              ) : (
                visibleCards.map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    style={common.card}
                    onPress={() => setFlipped((f) => ({ ...f, [c.id]: !f[c.id] }))}
                  >
                    <Text style={common.cardTitle}>{flipped[c.id] ? c.back : c.front}</Text>
                    <Text style={common.body}>{flipped[c.id] ? 'उत्तर — फिर से टैप करें तो प्रश्न दिखेगा' : 'उत्तर देखने के लिए टैप करें'}</Text>
                    <TouchableOpacity
                      onPress={() => setHardCards((h) => ({ ...h, [c.id]: !h[c.id] }))}
                    >
                      <Text style={{ color: COLORS.saffronText, fontWeight: '700', marginTop: 8 }}>
                        {hardCards[c.id] ? '★ कठिन चिह्नित है — हटाएँ' : '☆ कठिन चिह्नित करें'}
                      </Text>
                    </TouchableOpacity>
                  </TouchableOpacity>
                ))
              )}
            </View>
          ) : null}

          {tab === 'tests' ? (
            <View>
              {tests.length === 0 ? (
                <EmptyCard title="अभी कोई अध्याय टेस्ट नहीं" body="इस अध्याय के टेस्ट अभी प्रकाशित नहीं हैं।" />
              ) : (
                tests.map((t) => (
                  <TouchableOpacity
                    key={t.id}
                    style={common.card}
                    onPress={() => router.push({ pathname: '/mock-test/[id]', params: { id: t.id } })}
                  >
                    <Text style={common.cardTitle}>{t.title}</Text>
                    <Text style={common.body}>
                      {t.duration_minutes} मिनट · {t.marks_per_question} अंक/प्रश्न
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </View>
          ) : null}
        </>
      )}
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}
