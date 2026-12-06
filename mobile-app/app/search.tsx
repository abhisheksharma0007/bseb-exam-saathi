// Search — debounced (300ms) search across chapters, notes and
// questions, like the website /search. Recent searches are kept in
// AsyncStorage (max 8). Subjective questions show model answers;
// MCQs open in chapter practice via the question's chapter.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { EmptyCard, LoadingView } from '../src/components/Ui';
import { fetchQuestions, getCurrentProfile, type QuestionRow } from '../src/lib/data';
import { supabase } from '../src/lib/supabase';
import { SOURCE_LABEL } from '../src/lib/labels';
import { COLORS, common } from '../src/lib/theme';

const RECENT_KEY = 'exam-saathi:recent-searches';

type ChapterHit = { id: string; title_hi: string; subject_id: string };
type NoteHit = { id: string; title: string | null; chapter_id: string; body: string | null };

export default function Search() {
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [chapters, setChapters] = useState<ChapterHit[]>([]);
  const [notes, setNotes] = useState<NoteHit[]>([]);
  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(RECENT_KEY)
      .then((v) => {
        if (v) setRecent(JSON.parse(v) as string[]);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setDebounced(query.trim()), 300);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [query]);

  useEffect(() => {
    if (!debounced || debounced.length < 3) {
      setChapters([]);
      setNotes([]);
      setQuestions([]);
      setSearched(false);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const p = await getCurrentProfile();
        const subjectIds = p
          ? (await supabase.from('subjects').select('id').eq('board_code', p.board_code ?? 'BSEB').eq('class_level', p.class_level ?? 10)).data?.map((r: { id: string }) => r.id)
          : undefined;
        const [ch, nt, qs] = await Promise.all([
          supabase.from('chapters').select('id, title_hi, subject_id').eq('status', 'published').ilike('title_hi', `%${debounced}%`).limit(10),
          supabase.from('notes').select('id, title, chapter_id, body').eq('status', 'published').ilike('title', `%${debounced}%`).limit(10),
          fetchQuestions({ subjectIds, search: debounced, limit: 20 }).catch(() => [] as QuestionRow[]),
        ]);
        if (cancelled) return;
        setChapters((ch.data ?? []) as ChapterHit[]);
        setNotes((nt.data ?? []) as NoteHit[]);
        setQuestions(qs);
        setSearched(true);
        const next = [debounced, ...recent.filter((r) => r !== debounced)].slice(0, 8);
        setRecent(next);
        AsyncStorage.setItem(RECENT_KEY, JSON.stringify(next)).catch(() => undefined);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  return (
    <ScrollView contentContainerStyle={common.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={{ color: COLORS.navy, fontWeight: '700' }}>← वापस</Text>
      </TouchableOpacity>
      <Text style={common.title}>खोजें</Text>
      <TextInput
        style={common.input}
        placeholder="अध्याय, नोट्स या प्रश्न खोजें… (कम से कम 3 अक्षर)"
        value={query}
        onChangeText={setQuery}
        returnKeyType="search"
      />
      {recent.length > 0 && !searched ? (
        <View>
          <Text style={common.label}>हाल की खोजें</Text>
          {recent.map((r) => (
            <TouchableOpacity key={r} onPress={() => setQuery(r)}>
              <Text style={common.body}>• {r}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : null}
      {loading ? (
        <LoadingView label="खोजा जा रहा है…" />
      ) : searched && chapters.length === 0 && notes.length === 0 && questions.length === 0 ? (
        <EmptyCard title="कुछ नहीं मिला" body={`"${debounced}" के लिए कोई अध्याय, नोट्स या प्रश्न नहीं मिला।`} />
      ) : (
        <>
          {chapters.length > 0 ? (
            <View>
              <Text style={common.sectionTitle}>अध्याय ({chapters.length})</Text>
              {chapters.map((c) => (
                <TouchableOpacity
                  key={c.id}
                  style={common.card}
                  onPress={() => router.push({ pathname: '/chapter/[id]', params: { id: c.id } })}
                >
                  <Text style={common.cardTitle}>{c.title_hi}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : null}
          {notes.length > 0 ? (
            <View>
              <Text style={common.sectionTitle}>नोट्स ({notes.length})</Text>
              {notes.map((n) => (
                <TouchableOpacity
                  key={n.id}
                  style={common.card}
                  onPress={() => router.push({ pathname: '/chapter/[id]', params: { id: n.chapter_id } })}
                >
                  <Text style={common.cardTitle}>{n.title ?? 'नोट्स'}</Text>
                  {n.body ? <Text style={common.body} numberOfLines={2}>{n.body}</Text> : null}
                </TouchableOpacity>
              ))}
            </View>
          ) : null}
          {questions.length > 0 ? (
            <View>
              <Text style={common.sectionTitle}>प्रश्न ({questions.length})</Text>
              {questions.map((q) => (
                <View key={q.id} style={common.card}>
                  <Text style={{ color: COLORS.leaf, fontSize: 12, fontWeight: '700' }}>
                    {SOURCE_LABEL[q.source_type] ?? q.source_type}
                    {q.is_vvi ? ' · VVI' : ''}
                  </Text>
                  <Text style={common.cardTitle}>{q.question_text}</Text>
                  {q.model_answer ? <Text style={common.body}>आदर्श उत्तर: {q.model_answer}</Text> : null}
                  {q.chapter_id ? (
                    <TouchableOpacity
                      onPress={() => router.push({ pathname: '/chapter/[id]', params: { id: q.chapter_id as string } })}
                    >
                      <Text style={{ color: COLORS.navy, fontWeight: '700', marginTop: 8 }}>अध्याय खोलें →</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              ))}
            </View>
          ) : null}
        </>
      )}
    </ScrollView>
  );
}
