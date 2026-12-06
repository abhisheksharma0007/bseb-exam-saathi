// Profile — edit form (name, mobile with ^[6-9]\d{9}$ validation,
// daily goal 10–600, leaderboard toggle, full academic fields incl.
// session) + progress stats (questions solved, accuracy, chapters
// done, XP) + links (legal, plans, support, delete account) + logout.
import { Link, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { EmptyCard, ErrorBox, LoadingView, ProgressBar } from '../../src/components/Ui';
import {
  fetchChapterProgress,
  fetchPracticeAnswers,
  fetchSessions,
  getCurrentProfile,
  getCurrentUserId,
  updateProfile,
  type ProfileFull,
} from '../../src/lib/data';
import { fetchBoards } from '../../src/lib/api';
import { COLORS, common } from '../../src/lib/theme';
import { validateMobile } from '../../src/lib/types';
import { supabase } from '../../src/lib/supabase';

export default function Profile() {
  const [info, setInfo] = useState<ProfileFull | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [goal, setGoal] = useState('60');
  const [leaderboardVisible, setLeaderboardVisible] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sessions, setSessions] = useState<string[]>(['2026-27']);
  const [boards, setBoards] = useState<Array<{ code: string }>>([]);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [chaptersDone, setChaptersDone] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const uid = await getCurrentUserId();
      const p = await getCurrentProfile();
      setInfo(p);
      if (p) {
        setName(p.full_name ?? '');
        setMobile(p.mobile ?? '');
        setGoal(String(p.daily_goal_minutes ?? 60));
        setLeaderboardVisible(p.leaderboard_visible ?? true);
      }
      if (uid) {
        const answers = await fetchPracticeAnswers(uid, 1000);
        setTotalAnswered(answers.length);
        setAccuracy(answers.length ? Math.round((answers.filter((a) => a.is_correct).length / answers.length) * 100) : null);
        const prog = await fetchChapterProgress(uid);
        setChaptersDone(Object.values(prog).filter((v) => v.completed).length);
      }
      setSessions(await fetchSessions().catch(() => ['2026-27']));
      setBoards(await fetchBoards().catch(() => []));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'प्रोफ़ाइल लोड नहीं हुई।');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function save() {
    if (name.trim().length < 2) {
      Alert.alert('नाम 2 से 80 अक्षर का होना चाहिए');
      return;
    }
    const mobileErr = validateMobile(mobile);
    if (mobileErr) {
      Alert.alert(mobileErr);
      return;
    }
    const goalNum = Number(goal);
    if (!Number.isFinite(goalNum) || goalNum < 10 || goalNum > 600) {
      Alert.alert('रोज़ का लक्ष्य 10 से 600 मिनट के बीच होना चाहिए');
      return;
    }
    if (!info) return;
    setSaving(true);
    try {
      await updateProfile(info.id, {
        full_name: name.trim(),
        mobile: mobile.trim() || null,
        daily_goal_minutes: goalNum,
        leaderboard_visible: leaderboardVisible,
      });
      Alert.alert('प्रोफ़ाइल सेव हो गई');
      setEditing(false);
      await load();
    } catch (e: unknown) {
      Alert.alert('सेव नहीं हुआ', e instanceof Error ? e.message : 'फिर से कोशिश करें।');
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    await supabase.auth.signOut();
    router.replace('/');
  }

  const initial = (info?.full_name ?? '?').trim().charAt(0) || '?';

  return (
    <ScrollView contentContainerStyle={common.container}>
      <Text style={common.title}>प्रोफ़ाइल</Text>
      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : !info ? (
        <EmptyCard title="प्रोफ़ाइल नहीं मिली" body="लॉगिन करें और फिर से कोशिश करें।" />
      ) : (
        <>
          <View style={styles.avatarRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initial}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{info.full_name ?? '—'}</Text>
              <Text style={common.body}>
                {info.board_code ?? '—'} · कक्षा {info.class_level ?? '—'}
                {info.stream ? ` · ${info.stream}` : ''} · {info.medium ?? '—'} · सत्र {info.session_label ?? '—'}
              </Text>
            </View>
          </View>

          <View style={common.card}>
            <Text style={common.cardTitle}>
              ⭐ {info.xp ?? 0} XP · 🔥 {info.current_streak ?? 0} दिन की स्ट्रीक
            </Text>
            <Text style={common.body}>कुल प्रश्न हल: {totalAnswered}</Text>
            <Text style={common.body}>सटीकता: {accuracy !== null ? `${accuracy}%` : 'अभी कोई उत्तर नहीं'}</Text>
            <Text style={common.body}>पूरे अध्याय: {chaptersDone}</Text>
            <Text style={common.body}>रोज़ का लक्ष्य: {info.daily_goal_minutes ?? 60} मिनट</Text>
            <ProgressBar value={info.xp ?? 0} total={500} />
            <Text style={common.note}>अगला बैज 🥈 मेहनती — 500 XP पर</Text>
          </View>

          {!editing ? (
            <TouchableOpacity style={common.ghostButton} onPress={() => setEditing(true)}>
              <Text style={common.ghostButtonText}>प्रोफ़ाइल संपादित करें</Text>
            </TouchableOpacity>
          ) : (
            <View>
              <Text style={common.label}>पूरा नाम</Text>
              <TextInput style={common.input} value={name} onChangeText={setName} />
              <Text style={common.label}>मोबाइल नंबर (वैकल्पिक)</Text>
              <TextInput style={common.input} value={mobile} onChangeText={setMobile} keyboardType="phone-pad" />
              <Text style={common.label}>रोज़ का लक्ष्य (मिनट, 10–600)</Text>
              <TextInput style={common.input} value={goal} onChangeText={setGoal} keyboardType="number-pad" />
              <View style={styles.switchRow}>
                <Text style={common.body}>लीडरबोर्ड में दिखें</Text>
                <Switch value={leaderboardVisible} onValueChange={setLeaderboardVisible} />
              </View>
              <TouchableOpacity style={common.primaryButton} onPress={save} disabled={saving}>
                <Text style={common.primaryButtonText}>{saving ? 'सेव हो रहा है…' : 'सेव करें'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={common.ghostButton} onPress={() => setEditing(false)}>
                <Text style={common.ghostButtonText}>रद्द करें</Text>
              </TouchableOpacity>
              <Text style={common.note}>
                बोर्ड / कक्षा / स्ट्रीम / माध्यम / सत्र बदलने के लिए ऑनबोर्डिंग खोलें। उपलब्ध
                सत्र: {sessions.join(', ')} · बोर्ड: {boards.map((b) => b.code).join(', ') || 'BSEB, CBSE'}।
              </Text>
            </View>
          )}

          <Link href="/(auth)/onboarding" asChild>
            <TouchableOpacity style={common.ghostButton}>
              <Text style={common.ghostButtonText}>बोर्ड / कक्षा बदलें</Text>
            </TouchableOpacity>
          </Link>
          <Link href="/subscription" asChild>
            <TouchableOpacity style={common.ghostButton}>
              <Text style={common.ghostButtonText}>प्लान देखें</Text>
            </TouchableOpacity>
          </Link>
          <Link href="/support" asChild>
            <TouchableOpacity style={common.ghostButton}>
              <Text style={common.ghostButtonText}>सहायता</Text>
            </TouchableOpacity>
          </Link>
          <Link href="/legal/privacy" asChild>
            <TouchableOpacity style={common.ghostButton}>
              <Text style={common.ghostButtonText}>गोपनीयता नीति</Text>
            </TouchableOpacity>
          </Link>
          <Link href="/legal/terms" asChild>
            <TouchableOpacity style={common.ghostButton}>
              <Text style={common.ghostButtonText}>नियम और शर्तें</Text>
            </TouchableOpacity>
          </Link>
          <Link href="/legal/disclaimer" asChild>
            <TouchableOpacity style={common.ghostButton}>
              <Text style={common.ghostButtonText}>अस्वीकरण</Text>
            </TouchableOpacity>
          </Link>
          <Link href="/delete-account" asChild>
            <TouchableOpacity style={common.ghostButton}>
              <Text style={common.ghostButtonText}>अकाउंट डिलीट करें</Text>
            </TouchableOpacity>
          </Link>
          <TouchableOpacity
            style={common.dangerOutline}
            onPress={() => Alert.alert('लॉगआउट करें?', '', [{ text: 'रद्द करें' }, { text: 'लॉगआउट', onPress: signOut }])}
          >
            <Text style={common.dangerOutlineText}>लॉगआउट</Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    backgroundColor: COLORS.navy,
    borderRadius: 999,
    height: 56,
    justifyContent: 'center',
    marginRight: 12,
    width: 56,
  },
  avatarRow: { alignItems: 'center', flexDirection: 'row', marginTop: 16 },
  avatarText: { color: COLORS.white, fontSize: 24, fontWeight: '800' },
  name: { color: COLORS.navy, fontSize: 20, fontWeight: '800' },
  switchRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
});
