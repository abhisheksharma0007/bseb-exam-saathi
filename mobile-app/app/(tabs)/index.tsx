// Dashboard — wired to the real backend (audit §6.6): profile (XP,
// streak), subjects, chapter progress, practice answers (today + accuracy),
// today's tasks, weak chapters via chapter_mastery, latest tests +
// announcements. Honest empty states when the DB has no content yet.
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { EmptyCard, ErrorBox, LoadingView, ProgressBar } from '../../src/components/Ui';
import {
  chapterMastery,
  fetchAnnouncements,
  fetchChapters,
  fetchChapterProgress,
  fetchPracticeAnswers,
  fetchStudyTasks,
  fetchSubjects,
  fetchTests,
  getCurrentProfile,
  getCurrentUserId,
  todayKey,
  type AnnouncementRow,
  type ProfileFull,
  type TestRow,
} from '../../src/lib/data';
import { classLabel, mediumLabel } from '../../src/lib/labels';
import { COLORS, common } from '../../src/lib/theme';

const NAV_CARDS: Array<{ href: string; title: string; desc: string }> = [
  { href: '/(tabs)/study', title: 'पढ़ाई', desc: 'नोट्स और अध्याय' },
  { href: '/(tabs)/practice', title: 'MCQ अभ्यास', desc: 'स्मार्ट MCQ और रिवीजन' },
  { href: '/ai-teacher', title: 'AI Teacher', desc: 'डाउट पूछो, स्टेप-बाय-स्टेप हल पाओ' },
  { href: '/mock-tests', title: 'मॉक टेस्ट', desc: 'असली परीक्षा जैसा टाइमर' },
  { href: '/pyq', title: 'PYQ बैंक', desc: 'पिछले वर्षों के प्रश्न' },
  { href: '/vvi', title: 'VVI प्रश्न', desc: 'सबसे ज़रूरी प्रश्न' },
  { href: '/mistakes', title: 'गलती नोटबुक', desc: 'गलतियों से सीखो' },
  { href: '/revision', title: 'आज का रिवीजन', desc: 'दोहराव — 1 → 3 → 7 → 14 → 30 दिन' },
  { href: '/(tabs)/mentor', title: 'Exam Mentor', desc: 'आज क्या पढ़ना है' },
  { href: '/search', title: 'खोजें', desc: 'अध्याय, नोट्स, प्रश्न' },
  { href: '/resources', title: 'अध्ययन सामग्री', desc: 'पाठ्यक्रम, सैंपल पेपर, किताबें' },
  { href: '/leaderboard', title: 'लीडरबोर्ड', desc: 'टॉप छात्र' },
];

export default function Dashboard() {
  const [profile, setProfile] = useState<ProfileFull | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subjectCount, setSubjectCount] = useState(0);
  const [chaptersDone, setChaptersDone] = useState(0);
  const [chaptersTotal, setChaptersTotal] = useState(0);
  const [todayMcq, setTodayMcq] = useState(0);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [todayTasks, setTodayTasks] = useState(0);
  const [todayTasksDone, setTodayTasksDone] = useState(0);
  const [weakChapters, setWeakChapters] = useState<Array<{ chapter_id: string; mastery: number }>>([]);
  const [tests, setTests] = useState<TestRow[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRow[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const uid = await getCurrentUserId();
      if (!uid) {
        setError('लॉगिन ज़रूरी है — पहले लॉगिन करें।');
        setLoading(false);
        return;
      }
      const p = await getCurrentProfile();
      setProfile(p);
      if (!p || !p.class_level) {
        setLoading(false);
        return;
      }
      const subjects = await fetchSubjects(p);
      setSubjectCount(subjects.length);
      let totalCh = 0;
      for (const s of subjects) {
        totalCh += (await fetchChapters(s.id)).length;
      }
      setChaptersTotal(totalCh);
      const progress = await fetchChapterProgress(uid);
      setChaptersDone(Object.values(progress).filter((v) => v.completed).length);
      const answers = await fetchPracticeAnswers(uid, 1000);
      const today = todayKey();
      setTodayMcq(answers.filter((a) => a.created_at.slice(0, 10) === today).length);
      setAccuracy(answers.length ? Math.round((answers.filter((a) => a.is_correct).length / answers.length) * 100) : null);
      const tasks = await fetchStudyTasks(uid);
      const todaysTasks = tasks.filter((t) => t.due_date === today);
      setTodayTasks(todaysTasks.length);
      setTodayTasksDone(todaysTasks.filter((t) => t.done).length);
      try {
        const mastery = await chapterMastery();
        setWeakChapters(
          mastery
            .filter((m) => m.mastery !== null && m.mastery < 60 && m.answered >= 3)
            .slice(0, 5)
            .map((m) => ({ chapter_id: m.chapter_id, mastery: m.mastery as number })),
        );
      } catch {
        setWeakChapters([]);
      }
      const allTests = await fetchTests(p);
      setTests(allTests.slice(0, 3));
      setAnnouncements((await fetchAnnouncements(p, 3)).slice(0, 3));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'डैशबोर्ड लोड नहीं हुआ।');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const firstName = profile?.full_name?.split(' ')[0] ?? '';

  return (
    <ScrollView contentContainerStyle={common.container}>
      <Text style={styles.hello}>नमस्ते{firstName ? `, ${firstName}` : ''} 👋</Text>
      <Text style={common.title}>आज का प्लान तैयार है</Text>
      {profile ? (
        <Text style={common.body}>
          {profile.board_code ?? ''} · {classLabel(profile.class_level, profile.stream)} ·{' '}
          {mediumLabel(profile.medium)} · सत्र {profile.session_label ?? '—'}
        </Text>
      ) : null}
      {profile?.is_suspended ? (
        <ErrorBox message="आपका अकाउंट निलंबित है। सहायता के लिए सपोर्ट से संपर्क करें।" />
      ) : null}

      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : profile && !profile.class_level ? (
        <EmptyCard
          title="प्रोफ़ाइल अधूरी है"
          body="बोर्ड और कक्षा चुनने के लिए ऑनबोर्डिंग पूरी करें — उसके बाद आपकी पढ़ाई की सामग्री यहाँ दिखेगी।"
        />
      ) : (
        <>
          <View style={styles.statRow}>
            <View style={styles.stat}>
              <Text style={styles.statNum}>🔥 {profile?.current_streak ?? 0}</Text>
              <Text style={styles.statLabel}>दिन की स्ट्रीक</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statNum}>⭐ {profile?.xp ?? 0} XP</Text>
              <Text style={styles.statLabel}>कुल XP</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statNum}>
                {chaptersDone}/{chaptersTotal}
              </Text>
              <Text style={styles.statLabel}>अध्याय पूरे</Text>
            </View>
          </View>
          {chaptersTotal > 0 ? <ProgressBar value={chaptersDone} total={chaptersTotal} /> : null}

          <View style={common.card}>
            <Text style={common.cardTitle}>आज का लक्ष्य — {todayMcq}/20 MCQ</Text>
            <ProgressBar value={todayMcq} total={20} />
            <Text style={styles.sub}>
              {accuracy !== null ? `कुल सटीकता: ${accuracy}%` : 'अभी कोई MCQ हल नहीं हुआ — अभ्यास शुरू करें।'}
              {todayTasks > 0 ? ` · आज के काम: ${todayTasksDone}/${todayTasks} पूरे` : ''}
            </Text>
            <TouchableOpacity
              style={styles.linkBtn}
              onPress={() => router.push('/(tabs)/practice')}
            >
              <Text style={styles.linkBtnText}>आज का अभ्यास शुरू करें →</Text>
            </TouchableOpacity>
          </View>

          {subjectCount === 0 ? (
            <EmptyCard
              title="इस चयन के लिए विषय अभी प्रकाशित नहीं हैं"
              body={`${profile?.board_code ?? ''} के इस चयन के लिए विषय और सत्यापित सामग्री अभी प्रकाशित नहीं हैं। AI Teacher से सामान्य पढ़ाई के सवाल पूछ सकते हैं।`}
            />
          ) : null}

          {weakChapters.length > 0 ? (
            <View style={common.card}>
              <Text style={common.cardTitle}>कमज़ोर अध्याय</Text>
              {weakChapters.map((w) => (
                <Text key={w.chapter_id} style={styles.sub}>
                  • महारत {Math.round(w.mastery * 100)}% — रिवीजन करें
                </Text>
              ))}
              <TouchableOpacity style={styles.linkBtn} onPress={() => router.push('/(tabs)/mentor')}>
                <Text style={styles.linkBtnText}>Mentor में पूरा प्लान देखें →</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          {tests.length > 0 ? (
            <View style={common.card}>
              <Text style={common.cardTitle}>आगामी मॉक टेस्ट</Text>
              {tests.map((t) => (
                <TouchableOpacity
                  key={t.id}
                  onPress={() => router.push({ pathname: '/mock-test/[id]', params: { id: t.id } })}
                >
                  <Text style={styles.sub}>• {t.title} — {t.duration_minutes} मिनट</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : null}

          {announcements.length > 0 ? (
            <View style={common.card}>
              <Text style={common.cardTitle}>सूचनाएँ</Text>
              {announcements.map((a) => (
                <Text key={a.id} style={styles.sub}>
                  • {a.title}
                </Text>
              ))}
              <TouchableOpacity style={styles.linkBtn} onPress={() => router.push('/notifications')}>
                <Text style={styles.linkBtnText}>सभी सूचनाएँ देखें →</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </>
      )}

      <View style={styles.grid}>
        {NAV_CARDS.map((c) => (
          <TouchableOpacity key={c.title} style={styles.card} onPress={() => router.push(c.href as never)}>
            <Text style={styles.cardTitle}>{c.title}</Text>
            <Text style={styles.cardDesc}>{c.desc}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={common.note}>
        आपकी प्रगति सिर्फ़ आपके असली उत्तरों से गिनी जाती है। स्कोरिंग, महारत और तैयारी-स्कोर
        सर्वर पर कैलकुलेट होते हैं।
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 12,
    padding: 16,
    width: '48%',
  },
  cardDesc: { color: COLORS.mutedText, fontSize: 13, marginTop: 4 },
  cardTitle: { color: COLORS.navy, fontSize: 16, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 12 },
  hello: { color: COLORS.mutedText, fontSize: 14 },
  linkBtn: { marginTop: 10 },
  linkBtnText: { color: COLORS.navy, fontSize: 14, fontWeight: '700' },
  stat: { alignItems: 'center', flex: 1 },
  statLabel: { color: COLORS.mutedText, fontSize: 12, marginTop: 2 },
  statNum: { color: COLORS.navy, fontSize: 18, fontWeight: '800' },
  statRow: { flexDirection: 'row', marginTop: 20 },
  sub: { color: COLORS.bodyText, fontSize: 14, lineHeight: 21, marginTop: 6 },
});
