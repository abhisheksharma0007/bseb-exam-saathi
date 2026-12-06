// Subject page — chapter list with number, estimated minutes, demo
// badge, completed tick; official curriculum link when present.
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { EmptyCard, ErrorBox, LoadingView } from '../../src/components/Ui';
import { fetchChapters, fetchChapterProgress, fetchSubject, getCurrentUserId, type ChapterRow, type SubjectRow } from '../../src/lib/data';
import { COLORS, common } from '../../src/lib/theme';

export default function SubjectPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [subject, setSubject] = useState<SubjectRow | null>(null);
  const [chapters, setChapters] = useState<ChapterRow[]>([]);
  const [progress, setProgress] = useState<Record<string, { completed: boolean; last_studied_at: string | null }>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      setSubject(await fetchSubject(id));
      setChapters(await fetchChapters(id));
      const uid = await getCurrentUserId();
      if (uid) setProgress(await fetchChapterProgress(uid));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'विषय लोड नहीं हुआ।');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <ScrollView contentContainerStyle={common.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={{ color: COLORS.navy, fontWeight: '700' }}>← वापस</Text>
      </TouchableOpacity>
      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : !subject ? (
        <EmptyCard title="विषय नहीं मिला" body="यह विषय अब उपलब्ध नहीं है।" />
      ) : (
        <>
          <Text style={common.title}>{subject.name_hi}</Text>
          <Text style={common.body}>{subject.name_en}</Text>
          {subject.curriculum_url ? (
            <TouchableOpacity onPress={() => Linking.openURL(subject.curriculum_url as string)}>
              <Text style={{ color: COLORS.primary, fontWeight: '700', marginTop: 10 }}>
                आधिकारिक पाठ्यक्रम देखें →
              </Text>
            </TouchableOpacity>
          ) : null}
          {chapters.length === 0 ? (
            <EmptyCard
              title="अभी कोई अध्याय नहीं मिला"
              body="इस विषय के प्रकाशित अध्याय अभी उपलब्ध नहीं हैं।"
            />
          ) : (
            chapters.map((c, i) => (
              <TouchableOpacity
                key={c.id}
                style={common.card}
                onPress={() => router.push({ pathname: '/chapter/[id]', params: { id: c.id } })}
              >
                <Text style={common.cardTitle}>
                  {progress[c.id]?.completed ? '✓ ' : ''}
                  {i + 1}. {c.title_hi}
                </Text>
                <Text style={common.body}>
                  {c.estimated_minutes ? `${c.estimated_minutes} मिनट` : ''}
                  {c.is_demo ? ' · डेमो' : ''}
                </Text>
                {c.overview ? <Text style={common.body} numberOfLines={2}>{c.overview}</Text> : null}
              </TouchableOpacity>
            ))
          )}
        </>
      )}
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}
