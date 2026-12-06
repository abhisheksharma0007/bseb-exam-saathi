// Practice — 4 modes like the website /practice:
// डेली चैलेंज (10, date-seeded), रैंडम मिक्स (20), बुकमार्क, गलत प्रश्न
// दोहराएँ. Plus a link to smart (adaptive) practice. All answers go
// through the server-side check_answer RPC via McqCard.
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import McqCard from '../../src/components/McqCard';
import { EmptyCard, ErrorBox, LoadingView } from '../../src/components/Ui';
import {
  fetchBookmarkedIds,
  fetchQuestions,
  fetchQuestionsByIds,
  fetchSubjects,
  fetchWrongQuestionIds,
  getCurrentProfile,
  getCurrentUserId,
  seededShuffle,
  todayKey,
  type ProfileFull,
  type QuestionRow,
  type SubjectRow,
} from '../../src/lib/data';
import { COLORS, common } from '../../src/lib/theme';

type Mode = 'daily' | 'random' | 'bookmarks' | 'wrong';

const MODES: Array<{ key: Mode; title: string; desc: string }> = [
  { key: 'daily', title: 'डेली चैलेंज', desc: 'आज के 10 प्रश्न — हर दिन नया सेट' },
  { key: 'random', title: 'रैंडम मिक्स', desc: 'सभी विषयों से 20 प्रश्न' },
  { key: 'bookmarks', title: 'बुकमार्क', desc: 'आपके सहेजे हुए प्रश्न' },
  { key: 'wrong', title: 'गलत प्रश्न दोहराएँ', desc: 'पहले गलत हुए प्रश्न फिर से' },
];

export default function Practice() {
  const params = useLocalSearchParams<{ mode?: string; chapterId?: string; subjectId?: string }>();
  const [mode, setMode] = useState<Mode>((params.mode as Mode) || 'daily');
  const [chapterId, setChapterId] = useState<string | undefined>(params.chapterId);
  const [profile, setProfile] = useState<ProfileFull | null>(null);
  const [subjects, setSubjects] = useState<SubjectRow[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(params.subjectId ?? null);
  const [difficulty, setDifficulty] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [uid, setUid] = useState<string | null>(null);
  const [bookmarked, setBookmarked] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answered, setAnswered] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (params.mode) setMode(params.mode as Mode);
    if (params.chapterId) setChapterId(params.chapterId);
    if (params.subjectId) setSelectedSubject(params.subjectId);
  }, [params.mode, params.chapterId, params.subjectId]);

  useEffect(() => {
    (async () => {
      const userId = await getCurrentUserId();
      setUid(userId);
      const p = await getCurrentProfile();
      setProfile(p);
      if (p) setSubjects(await fetchSubjects(p).catch(() => []));
      if (userId) {
        const ids = await fetchBookmarkedIds(userId).catch(() => []);
        setBookmarked(Object.fromEntries(ids.map((id) => [id, true])));
      }
    })();
  }, []);

  async function start() {
    if (!uid || !profile) {
      setError('लॉगिन ज़रूरी है — पहले लॉगिन करें।');
      return;
    }
    setLoading(true);
    setError(null);
    setAnswered(0);
    setCorrect(0);
    setReasons({});
    try {
      let rows: QuestionRow[] = [];
      const subjectIds = selectedSubject ? [selectedSubject] : subjects.map((s) => s.id);
      if (mode === 'daily') {
        const pool = await fetchQuestions({
          subjectIds,
          chapterId,
          qtype: 'mcq',
          difficulty: difficulty ?? undefined,
          limit: 100,
        });
        rows = seededShuffle(pool, `daily-${todayKey()}`).slice(0, 10);
      } else if (mode === 'random') {
        const pool = await fetchQuestions({
          subjectIds,
          chapterId,
          qtype: 'mcq',
          difficulty: difficulty ?? undefined,
          limit: 100,
        });
        rows = seededShuffle(pool, `random-${Date.now()}`).slice(0, 20);
      } else if (mode === 'bookmarks') {
        const ids = await fetchBookmarkedIds(uid);
        rows = await fetchQuestionsByIds(ids);
      } else {
        const ids = await fetchWrongQuestionIds(uid, 200);
        rows = await fetchQuestionsByIds(ids.slice(0, 20));
      }
      setQuestions(rows);
      setStarted(true);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'प्रश्न लोड नहीं हुए।');
    } finally {
      setLoading(false);
    }
  }

  function chip(label: string, active: boolean, onPress: () => void) {
    return (
      <TouchableOpacity key={label} style={[styles.chip, active ? styles.chipActive : null]} onPress={onPress}>
        <Text style={active ? styles.chipTextActive : styles.chipText}>{label}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <ScrollView contentContainerStyle={common.container}>
      <Text style={common.title}>MCQ अभ्यास</Text>
      <Text style={common.body}>
        स्मार्ट MCQ, अडैप्टिव अभ्यास और स्पेस्ड रिवीजन — सब आपके असली उत्तरों पर आधारित है।
      </Text>

      <Text style={common.label}>मोड चुनें</Text>
      {MODES.map((m) => (
        <TouchableOpacity
          key={m.key}
          style={[common.card, mode === m.key ? styles.modeActive : null]}
          onPress={() => {
            setMode(m.key);
            setStarted(false);
            setQuestions([]);
          }}
        >
          <Text style={common.cardTitle}>{m.title}</Text>
          <Text style={common.body}>{m.desc}</Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity style={common.ghostButton} onPress={() => router.push('/practice/smart')}>
        <Text style={common.ghostButtonText}>🧠 स्मार्ट अभ्यास — कमज़ोरी के हिसाब से प्रश्न →</Text>
      </TouchableOpacity>

      <Text style={common.label}>विषय</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {chip('सभी विषय', selectedSubject === null, () => setSelectedSubject(null))}
        {subjects.map((s) => chip(s.name_hi, selectedSubject === s.id, () => setSelectedSubject(s.id)))}
      </ScrollView>
      <Text style={common.label}>कठिनाई</Text>
      <View style={styles.row}>
        {chip('सभी', difficulty === null, () => setDifficulty(null))}
        {chip('आसान', difficulty === 'easy', () => setDifficulty('easy'))}
        {chip('मध्यम', difficulty === 'medium', () => setDifficulty('medium'))}
        {chip('कठिन', difficulty === 'hard', () => setDifficulty('hard'))}
      </View>

      <TouchableOpacity style={common.primaryButton} onPress={start} disabled={loading}>
        <Text style={common.primaryButtonText}>{loading ? 'लोड हो रहा है…' : started ? 'नए प्रश्न लाएँ' : 'अभ्यास शुरू करें'}</Text>
      </TouchableOpacity>

      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={start} />
      ) : started && questions.length === 0 ? (
        <EmptyCard
          title="कोई प्रश्न नहीं"
          body={
            mode === 'bookmarks'
              ? 'आपने अभी कोई प्रश्न बुकमार्क नहीं किया है। MCQ कार्ड पर ☆ से बुकमार्क करें।'
              : mode === 'wrong'
                ? 'अभी कोई गलत प्रश्न नहीं है — अभ्यास शुरू करें।'
                : 'इस बोर्ड और चयन के प्रश्न अभी प्रकाशित नहीं हैं।'
          }
        />
      ) : started ? (
        <View>
          <Text style={[common.body, { fontWeight: '700' }]}>
            स्कोर: {correct}/{answered} सही · कुल {questions.length} प्रश्न
          </Text>
          {questions.map((q) => (
            <McqCard
              key={q.id}
              question={q}
              uid={uid ?? ''}
              reason={reasons[q.id]}
              bookmarked={bookmarked[q.id]}
              onAnswered={(ok) => {
                setAnswered((a) => a + 1);
                if (ok) setCorrect((c) => c + 1);
              }}
              onBookmarkChange={(id, on) => setBookmarked((b) => ({ ...b, [id]: on }))}
            />
          ))}
        </View>
      ) : null}

      <View style={styles.links}>
        <TouchableOpacity onPress={() => router.push('/mistakes')}>
          <Text style={styles.link}>गलती नोटबुक देखें →</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/mock-tests')}>
          <Text style={styles.link}>मॉक टेस्ट देखें →</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/revision')}>
          <Text style={styles.link}>आज का रिवीजन देखें →</Text>
        </TouchableOpacity>
      </View>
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
  link: { color: COLORS.navy, fontSize: 14, fontWeight: '700', marginTop: 10 },
  links: { marginTop: 16 },
  modeActive: { borderColor: COLORS.navy, borderWidth: 2 },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
});
