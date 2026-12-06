// Mock test runner — website /mock-tests/$id behaviour:
// pre-start card -> start_test RPC -> countdown timer with auto-submit
// at 0 -> question palette (answered / review / current) -> submit
// confirm -> submit_test RPC (server-side scoring) -> results screen.
// In-progress answers persist in AsyncStorage (key exam:<testId>) so a
// reopened test resumes; a failed submit keeps answers locally and can
// be retried.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { EmptyCard, ErrorBox, LoadingView } from '../../src/components/Ui';
import {
  fetchTest,
  fetchTestQuestions,
  startTest,
  submitTest,
  type TestRow,
} from '../../src/lib/data';
import { COLORS, common } from '../../src/lib/theme';

type RunnerQ = { id: string; question_text: string; options: unknown; chapter_id: string | null };

const LETTERS = ['A', 'B', 'C', 'D'];

function fmt(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function MockTestRunner() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [test, setTest] = useState<TestRow | null>(null);
  const [questions, setQuestions] = useState<RunnerQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const [cur, setCur] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [review, setReview] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [starting, setStarting] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const submittedRef = useRef(false);

  async function load() {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const t = await fetchTest(id);
      setTest(t);
      if (t) {
        const qs = await fetchTestQuestions(id);
        setQuestions(qs);
        // Resume an in-progress attempt saved locally.
        const saved = await AsyncStorage.getItem(`exam:${id}`);
        if (saved) {
          try {
            const parsed = JSON.parse(saved) as { attemptId: string; answers: Record<string, number>; review: Record<string, boolean>; endsAt: number };
            if (parsed.endsAt > Date.now()) {
              setAttemptId(parsed.attemptId);
              setAnswers(parsed.answers);
              setReview(parsed.review);
              setSecondsLeft(Math.floor((parsed.endsAt - Date.now()) / 1000));
              setStarted(true);
            } else {
              await AsyncStorage.removeItem(`exam:${id}`);
            }
          } catch {
            await AsyncStorage.removeItem(`exam:${id}`);
          }
        }
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'टेस्ट लोड नहीं हुआ।');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (!started) return;
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [started]);

  // Auto-submit when the countdown reaches zero. Kept in its own effect
  // so the interval updater stays side-effect free.
  useEffect(() => {
    if (started && secondsLeft === 0 && !submittedRef.current && attemptId) {
      submit('समय खत्म — टेस्ट अपने-आप सबमिट हो गया।');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, started]);

  async function persist(nextAnswers: Record<string, number>, nextReview: Record<string, boolean>, attId: string, secs: number) {
    if (!id) return;
    await AsyncStorage.setItem(
      `exam:${id}`,
      JSON.stringify({
        attemptId: attId,
        answers: nextAnswers,
        review: nextReview,
        endsAt: Date.now() + secs * 1000,
      }),
    ).catch(() => undefined);
  }

  async function begin() {
    if (!test || starting || attemptId) return;
    setStarting(true);
    try {
      const attId = await startTest(test.id);
      setAttemptId(attId);
      const secs = test.duration_minutes * 60;
      setSecondsLeft(secs);
      setStarted(true);
      await persist(answers, review, attId, secs);
    } catch (e: unknown) {
      Alert.alert('टेस्ट शुरू नहीं हुआ', e instanceof Error ? e.message : 'फिर से कोशिश करें।');
    } finally {
      setStarting(false);
    }
  }

  function pick(qid: string, idx: number) {
    const next = { ...answers, [qid]: idx };
    setAnswers(next);
    if (attemptId) persist(next, review, attemptId, secondsLeft).catch(() => undefined);
  }

  function clearAnswer(qid: string) {
    const next = { ...answers };
    delete next[qid];
    setAnswers(next);
    if (attemptId) persist(next, review, attemptId, secondsLeft).catch(() => undefined);
  }

  function toggleReview(qid: string) {
    const next = { ...review, [qid]: !review[qid] };
    setReview(next);
    if (attemptId) persist(answers, next, attemptId, secondsLeft).catch(() => undefined);
  }

  async function submit(autoNote?: string) {
    if (!attemptId || submittedRef.current) return;
    const answeredCount = Object.keys(answers).length;
    const doSubmit = async () => {
      if (timerRef.current) clearInterval(timerRef.current);
      submittedRef.current = true;
      setSubmitting(true);
      try {
        await submitTest(attemptId, answers);
        if (id) await AsyncStorage.removeItem(`exam:${id}`).catch(() => undefined);
        if (autoNote) Alert.alert(autoNote);
        router.replace({ pathname: '/results/[id]', params: { id: attemptId } });
      } catch (e: unknown) {
        submittedRef.current = false;
        setSubmitting(false);
        Alert.alert(
          'सबमिट नहीं हुआ',
          `${e instanceof Error ? e.message : 'नेटवर्क समस्या।'} आपके उत्तर इस फ़ोन में सहेजे हुए हैं — कनेक्शन आने पर फिर से सबमिट करें।`,
        );
      }
    };
    if (autoNote) {
      await doSubmit();
      return;
    }
    Alert.alert(
      'टेस्ट सबमिट करें?',
      `${answeredCount}/${questions.length} प्रश्नों के उत्तर दिए गए हैं। सबमिट के बाद उत्तर बदले नहीं जा सकेंगे।`,
      [{ text: 'रद्द करें' }, { text: 'सबमिट करें', onPress: doSubmit }],
    );
  }

  const q = questions[cur];
  const opts = Array.isArray(q?.options) ? (q.options as string[]) : [];
  const answeredCount = Object.keys(answers).length;

  return (
    <ScrollView contentContainerStyle={common.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={{ color: COLORS.navy, fontWeight: '700' }}>← वापस</Text>
      </TouchableOpacity>
      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : !test ? (
        <EmptyCard title="टेस्ट नहीं मिला" body="यह टेस्ट अब उपलब्ध नहीं है।" />
      ) : !started ? (
        <View>
          <Text style={common.title}>{test.title}</Text>
          {test.description ? <Text style={common.body}>{test.description}</Text> : null}
          <View style={common.card}>
            <Text style={common.body}>⏱ समय: {test.duration_minutes} मिनट</Text>
            <Text style={common.body}>❓ प्रश्न: {questions.length}</Text>
            <Text style={common.body}>✓ सही उत्तर: +{test.marks_per_question} अंक</Text>
            <Text style={common.body}>
              ✗ गलत उत्तर: {test.negative_marks ? `−${test.negative_marks} अंक` : 'कोई निगेटिव मार्किंग नहीं'}
            </Text>
            <Text style={common.body}>🔁 अधिकतम {test.max_attempts} प्रयास</Text>
            <Text style={common.body}>समय खत्म होने पर टेस्ट अपने-आप सबमिट हो जाएगा।</Text>
          </View>
          {questions.length === 0 ? (
            <EmptyCard title="इस टेस्ट में अभी कोई प्रश्न नहीं" body="प्रश्न प्रकाशित होने पर यह टेस्ट उपलब्ध होगा।" />
          ) : (
            <TouchableOpacity style={common.primaryButton} onPress={begin} disabled={starting}>
              <Text style={common.primaryButtonText}>{starting ? 'शुरू हो रहा है…' : 'टेस्ट शुरू करें'}</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : q ? (
        <View>
          <View style={styles.header}>
            <Text style={styles.headerText}>
              {cur + 1}/{questions.length} · उत्तर दिए: {answeredCount}
            </Text>
            <Text style={[styles.headerText, styles.timer]}>⏱ {fmt(secondsLeft)}</Text>
          </View>
          <Text style={common.cardTitle}>{q.question_text}</Text>
          {opts.map((opt, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.option, answers[q.id] === i ? styles.optionPicked : null]}
              onPress={() => pick(q.id, i)}
            >
              <Text style={styles.letter}>{LETTERS[i] ?? String(i + 1)}</Text>
              <Text style={styles.optionText}>{opt}</Text>
            </TouchableOpacity>
          ))}
          <View style={styles.rowBtns}>
            <TouchableOpacity
              style={common.ghostButton}
              onPress={() => setCur((c) => Math.max(0, c - 1))}
              disabled={cur === 0}
            >
              <Text style={common.ghostButtonText}>← पिछला</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={common.ghostButton}
              onPress={() => setCur((c) => Math.min(questions.length - 1, c + 1))}
              disabled={cur === questions.length - 1}
            >
              <Text style={common.ghostButtonText}>अगला →</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.rowBtns}>
            <TouchableOpacity style={common.ghostButton} onPress={() => toggleReview(q.id)}>
              <Text style={common.ghostButtonText}>{review[q.id] ? '★ रिव्यू से हटाएँ' : '☆ रिव्यू के लिए मार्क करें'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={common.ghostButton} onPress={() => clearAnswer(q.id)}>
              <Text style={common.ghostButtonText}>उत्तर हटाएँ</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={common.ghostButton} onPress={() => setShowPalette((v) => !v)}>
            <Text style={common.ghostButtonText}>{showPalette ? 'प्रश्न सूची छिपाएँ' : 'प्रश्न सूची देखें'}</Text>
          </TouchableOpacity>
          {showPalette ? (
            <View style={styles.palette}>
              {questions.map((item, i) => {
                const done = answers[item.id] !== undefined;
                const flagged = !!review[item.id];
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.palBtn,
                      done ? styles.palDone : null,
                      flagged ? styles.palReview : null,
                      i === cur ? styles.palCurrent : null,
                    ]}
                    onPress={() => {
                      setCur(i);
                      setShowPalette(false);
                    }}
                  >
                    <Text style={styles.palText}>{i + 1}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : null}
          <TouchableOpacity style={common.saffronButton} onPress={() => submit()} disabled={submitting}>
            <Text style={common.saffronButtonText}>{submitting ? 'सबमिट हो रहा है…' : 'टेस्ट सबमिट करें'}</Text>
          </TouchableOpacity>
          <Text style={common.note}>
            हरा = उत्तर दिया · पीला = रिव्यू के लिए मार्क · नीला बॉर्डर = अभी वाला प्रश्न
          </Text>
        </View>
      ) : null}
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  headerText: { color: COLORS.navy, fontSize: 15, fontWeight: '700' },
  letter: { color: COLORS.navy, fontWeight: '800', marginRight: 10 },
  option: {
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 8,
    padding: 12,
  },
  optionPicked: { borderColor: COLORS.navy, borderWidth: 2 },
  optionText: { color: COLORS.darkText, flex: 1, fontSize: 15, lineHeight: 21 },
  palBtn: {
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 8,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    margin: 4,
    width: 40,
  },
  palCurrent: { borderColor: COLORS.primary, borderWidth: 2 },
  palDone: { backgroundColor: COLORS.leafSoft },
  palReview: { backgroundColor: COLORS.saffronSoft },
  palText: { color: COLORS.navy, fontWeight: '700' },
  palette: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 },
  rowBtns: { flexDirection: 'row', gap: 8 },
  timer: { color: COLORS.danger },
});
