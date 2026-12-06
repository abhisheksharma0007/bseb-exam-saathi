// Exam Mentor — readiness + chapter_mastery RPCs (audit §6.20).
// The AI plan card is honestly disabled: it needs the AI endpoint,
// which is blocked by the missing provider key (audit §7.1).
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { ErrorBox, LoadingView, ProgressBar } from '../../src/components/Ui';
import { chapterMastery, fetchChapters, fetchReadiness, fetchSubjects, getCurrentProfile, type SubjectRow } from '../../src/lib/data';
import { common } from '../../src/lib/theme';

export default function Mentor() {
  const [readiness, setReadiness] = useState<Awaited<ReturnType<typeof fetchReadiness>>>(null);
  const [mastery, setMastery] = useState<Array<{ chapter_id: string; subject_id: string; answered: number; correct: number; mastery: number | null }>>([]);
  const [subjects, setSubjects] = useState<SubjectRow[]>([]);
  const [chapterNames, setChapterNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const p = await getCurrentProfile();
      if (p) {
        const subs = await fetchSubjects(p);
        setSubjects(subs);
        const names: Record<string, string> = {};
        for (const s of subs) {
          for (const c of await fetchChapters(s.id)) names[c.id] = c.title_hi;
        }
        setChapterNames(names);
      }
      setReadiness(await fetchReadiness().catch(() => null));
      setMastery(await chapterMastery().catch(() => []));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Mentor डेटा लोड नहीं हुआ।');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const weak = mastery
    .filter((m) => m.mastery !== null && m.mastery < 60 && m.answered >= 3)
    .sort((a, b) => (a.mastery ?? 0) - (b.mastery ?? 0))
    .slice(0, 5);

  const bars: Array<{ label: string; value: number | null; weight: string }> = readiness
    ? [
        { label: 'अध्याय महारत', value: readiness.mastery, weight: '35%' },
        { label: 'मॉक टेस्ट', value: null, weight: '25%' },
        { label: 'उत्तर सटीकता (30 दिन)', value: readiness.accuracy, weight: '20%' },
        { label: 'नियमितता (14 दिन)', value: readiness.consistency, weight: '10%' },
        { label: 'रिवीजन पूरा', value: readiness.revision, weight: '10%' },
      ]
    : [];

  return (
    <ScrollView contentContainerStyle={common.container}>
      <Text style={common.title}>Exam Mentor</Text>
      <Text style={common.body}>
        आपके असली उत्तरों से कमज़ोर अध्याय पहचान कर Mentor बताता है कि आज क्या पढ़ना है।
      </Text>
      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : (
        <>
          <View style={common.card}>
            <Text style={common.cardTitle}>
              तैयारी स्कोर: {readiness?.overall !== null && readiness?.overall !== undefined ? `${Math.round(readiness.overall)}/100` : 'डेटा नहीं'}
            </Text>
            {readiness?.overall !== null && readiness?.overall !== undefined ? (
              <ProgressBar value={Math.round(readiness.overall)} total={100} />
            ) : (
              <Text style={common.body}>
                स्कोर बनाने के लिए अभी पर्याप्त डेटा नहीं। कम से कम एक अध्याय में 5+ MCQ हल करें
                या एक मॉक टेस्ट दें।
              </Text>
            )}
            {readiness?.chapters_total !== null && readiness?.chapters_total !== undefined ? (
              <Text style={common.body}>कुल अध्याय: {readiness.chapters_total}</Text>
            ) : null}
            {readiness?.revision_due !== null && readiness?.revision_due !== undefined && readiness.revision_due > 0 ? (
              <Text style={common.body}>रिवीजन बाकी: {readiness.revision_due} प्रश्न</Text>
            ) : null}
          </View>

          {bars.map((b) => (
            <View key={b.label} style={common.card}>
              <Text style={common.cardTitle}>
                {b.label} · {b.weight}
              </Text>
              {b.value === null || b.value === undefined ? (
                <Text style={common.body}>डेटा नहीं</Text>
              ) : (
                <>
                  <ProgressBar value={Math.round(b.value * 100)} total={100} />
                  <Text style={common.body}>{Math.round(b.value * 100)}%</Text>
                </>
              )}
            </View>
          ))}

          <View style={common.card}>
            <Text style={common.cardTitle}>आज क्या पढ़ूँ? — AI प्लान</Text>
            <Text style={common.body}>
              AI से बना आज का प्लान अभी उपलब्ध नहीं है — AI Teacher का सर्वर-की उपलब्ध नहीं है।
              ऊपर दिया गया तैयारी-स्कोर और कमज़ोर अध्याय आपके असली उत्तरों से बने हैं, उन्हें
              देखकर आज पढ़ाई करें।
            </Text>
          </View>

          <View style={common.card}>
            <Text style={common.cardTitle}>कमज़ोर अध्याय</Text>
            {weak.length === 0 ? (
              <Text style={common.body}>
                अभी कोई कमज़ोर अध्याय नहीं मिला — कम से कम एक अध्याय में 5+ MCQ हल करें।
              </Text>
            ) : (
              weak.map((w) => (
                <TouchableOpacity
                  key={w.chapter_id}
                  onPress={() => router.push({ pathname: '/chapter/[id]', params: { id: w.chapter_id } })}
                >
                  <Text style={common.body}>
                    • {chapterNames[w.chapter_id] ?? 'अध्याय'} — महारत {Math.round((w.mastery ?? 0) * 100)}% ({w.correct}/{w.answered} सही) →
                  </Text>
                </TouchableOpacity>
              ))
            )}
          </View>

          {subjects.length > 0 && mastery.length > 0 ? (
            <View style={common.card}>
              <Text style={common.cardTitle}>विषय-वार महारत</Text>
              {subjects.map((s) => {
                const rows = mastery.filter((m) => m.subject_id === s.id && m.mastery !== null);
                if (!rows.length) return null;
                const avg = rows.reduce((sum, r) => sum + (r.mastery ?? 0), 0) / rows.length;
                return (
                  <View key={s.id}>
                    <Text style={common.body}>
                      {s.name_hi} — {Math.round(avg * 100)}%
                    </Text>
                    <ProgressBar value={Math.round(avg * 100)} total={100} />
                  </View>
                );
              })}
            </View>
          ) : null}

          <TouchableOpacity style={common.ghostButton} onPress={() => router.push('/revision')}>
            <Text style={common.ghostButtonText}>आज का रिवीजन देखें →</Text>
          </TouchableOpacity>
          <TouchableOpacity style={common.ghostButton} onPress={() => router.push('/practice/smart')}>
            <Text style={common.ghostButtonText}>स्मार्ट अभ्यास करें →</Text>
          </TouchableOpacity>
          <TouchableOpacity style={common.ghostButton} onPress={() => router.push('/mistakes')}>
            <Text style={common.ghostButtonText}>गलती नोटबुक देखें →</Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}
