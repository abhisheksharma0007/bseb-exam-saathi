// Test results — attempt row + attempt_review RPC (server-side review
// with correct answers + explanations, only for own submitted attempts).
// Chapter-wise performance + weak-chapter revision links (<60%).
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { EmptyCard, ErrorBox, LoadingView, ProgressBar } from '../../src/components/Ui';
import { attemptReview, fetchAttempt } from '../../src/lib/data';
import { COLORS, common } from '../../src/lib/theme';

const LETTERS = ['A', 'B', 'C', 'D'];

type ReviewRow = {
  question_id: string;
  question_text: string;
  options: unknown;
  selected_index: number | null;
  correct_index: number;
  explanation: string | null;
  chapter_id: string | null;
};

export default function ResultsPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [attempt, setAttempt] = useState<Awaited<ReturnType<typeof fetchAttempt>>>(null);
  const [review, setReview] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const a = await fetchAttempt(id);
      setAttempt(a);
      if (a) setReview(await attemptReview(id));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'रिज़ल्ट लोड नहीं हुआ।');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const total = attempt?.total ?? review.length;
  const correctCount = attempt?.correct ?? review.filter((r) => r.selected_index === r.correct_index).length;
  const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  // Chapter-wise performance from the review rows.
  const byChapter = new Map<string, { total: number; correct: number }>();
  for (const r of review) {
    const key = r.chapter_id ?? 'अन्य';
    const cur = byChapter.get(key) ?? { total: 0, correct: 0 };
    cur.total += 1;
    if (r.selected_index === r.correct_index) cur.correct += 1;
    byChapter.set(key, cur);
  }
  const weak = [...byChapter.entries()].filter(([, v]) => v.total > 0 && v.correct / v.total < 0.6);

  return (
    <ScrollView contentContainerStyle={common.container}>
      <Text style={common.title}>टेस्ट रिज़ल्ट</Text>
      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : !attempt ? (
        <EmptyCard title="रिज़ल्ट नहीं मिला" body="यह टेस्ट प्रयास अब उपलब्ध नहीं है।" />
      ) : (
        <>
          <Text style={common.body}>{attempt.tests?.title ?? 'टेस्ट'}</Text>
          <View style={common.card}>
            <Text style={[common.cardTitle, { fontSize: 28 }]}>
              स्कोर: {attempt.score ?? 0}/{total}
            </Text>
            <ProgressBar value={correctCount} total={total} />
            <Text style={common.body}>
              सही: {attempt.correct ?? correctCount} · गलत: {attempt.incorrect ?? 0} · छोड़े:{' '}
              {attempt.unattempted ?? 0} · सटीकता: {accuracy}%
            </Text>
          </View>

          {weak.length > 0 ? (
            <View style={common.card}>
              <Text style={common.cardTitle}>कमज़ोर अध्याय — रिवीजन करें</Text>
              {weak.map(([ch, v]) => (
                <Text key={ch} style={common.body}>
                  • महारत {Math.round((v.correct / v.total) * 100)}% ({v.correct}/{v.total} सही)
                  {ch !== 'अन्य' ? (
                    <Text
                      style={{ color: COLORS.navy, fontWeight: '700' }}
                      onPress={() => router.push({ pathname: '/chapter/[id]', params: { id: ch } })}
                    >
                      {' '}— अध्याय खोलें →
                    </Text>
                  ) : null}
                </Text>
              ))}
            </View>
          ) : null}

          <Text style={common.sectionTitle}>उत्तर समीक्षा</Text>
          {review.length === 0 ? (
            <EmptyCard title="समीक्षा उपलब्ध नहीं" body="इस प्रयास की विस्तृत समीक्षा अभी नहीं मिली।" />
          ) : (
            review.map((r, i) => {
              const opts = Array.isArray(r.options) ? (r.options as string[]) : [];
              const skipped = r.selected_index === null || r.selected_index === undefined;
              const ok = !skipped && r.selected_index === r.correct_index;
              return (
                <View key={r.question_id} style={common.card}>
                  <Text style={[common.cardTitle, { color: ok ? COLORS.leaf : skipped ? COLORS.mutedText : COLORS.danger }]}>
                    {i + 1}. {ok ? '✓ सही' : skipped ? 'छोड़ा गया' : '✗ गलत'}
                  </Text>
                  <Text style={common.body}>{r.question_text}</Text>
                  {opts.map((opt, oi) => (
                    <Text
                      key={oi}
                      style={{
                        color:
                          oi === r.correct_index
                            ? COLORS.leaf
                            : oi === r.selected_index
                              ? COLORS.danger
                              : COLORS.bodyText,
                        fontSize: 14,
                        fontWeight: oi === r.correct_index || oi === r.selected_index ? '700' : '400',
                        lineHeight: 20,
                        marginTop: 4,
                      }}
                    >
                      {LETTERS[oi] ?? String(oi + 1)}. {opt}
                      {oi === r.correct_index ? ' ✓ सही उत्तर' : ''}
                      {oi === r.selected_index && !ok ? ' — आपका उत्तर' : ''}
                    </Text>
                  ))}
                  {r.explanation ? <Text style={common.body}>व्याख्या: {r.explanation}</Text> : null}
                </View>
              );
            })
          )}
          <TouchableOpacity style={common.primaryButton} onPress={() => router.push('/mock-tests')}>
            <Text style={common.primaryButtonText}>सभी टेस्ट देखें</Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}
