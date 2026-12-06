// Study planner + Pomodoro — study_tasks table (own rows) + a local
// 25-min focus / 5-min break timer. Daily goal + streak come from
// the profile (read-only — XP/streak are server-managed).
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { EmptyCard, ErrorBox, LoadingView } from '../src/components/Ui';
import {
  createStudyTask,
  deleteStudyTask,
  fetchStudyTasks,
  getCurrentProfile,
  getCurrentUserId,
  setStudyTaskDone,
  todayKey,
  type StudyTaskRow,
} from '../src/lib/data';
import { COLORS, common } from '../src/lib/theme';

function fmt(sec: number): string {
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}

export default function Planner() {
  const [tasks, setTasks] = useState<StudyTaskRow[]>([]);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(todayKey());
  const [uid, setUid] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dailyGoal, setDailyGoal] = useState<number | null>(null);
  const [streak, setStreak] = useState<number | null>(null);

  // Pomodoro (local timer only)
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const userId = await getCurrentUserId();
      setUid(userId);
      const p = await getCurrentProfile();
      setDailyGoal(p?.daily_goal_minutes ?? null);
      setStreak(p?.current_streak ?? null);
      if (userId) setTasks(await fetchStudyTasks(userId));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'प्लानर लोड नहीं हुआ।');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  useEffect(() => {
    if (!running) return;
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [running]);

  useEffect(() => {
    if (secondsLeft === 0 && running) {
      setRunning(false);
      if (mode === 'focus') {
        Alert.alert('बढ़िया! 5 मिनट का ब्रेक लें');
        setMode('break');
        setSecondsLeft(5 * 60);
      } else {
        Alert.alert('ब्रेक खत्म, फिर से पढ़ाई!');
        setMode('focus');
        setSecondsLeft(25 * 60);
      }
    }
  }, [secondsLeft, running, mode]);

  async function addTask() {
    const t = title.trim();
    if (t.length === 0 || t.length > 200) {
      Alert.alert('काम का नाम 1 से 200 अक्षर का होना चाहिए');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
      Alert.alert('तारीख YYYY-MM-DD के रूप में डालें (जैसे 2026-12-08)');
      return;
    }
    if (!uid) return;
    try {
      await createStudyTask(uid, t, dueDate);
      setTitle('');
      await load();
    } catch (e: unknown) {
      Alert.alert('काम नहीं जुड़ा', e instanceof Error ? e.message : 'फिर से कोशिश करें।');
    }
  }

  const today = todayKey();
  const todaysTasks = tasks.filter((t) => t.due_date === today);
  const overdue = tasks.filter((t) => t.due_date && t.due_date < today && !t.done);
  const upcoming = tasks.filter((t) => t.due_date && t.due_date > today);

  return (
    <ScrollView contentContainerStyle={common.container}>
      <Text style={common.title}>स्टडी प्लानर</Text>
      <Text style={common.body}>
        रोज़ का लक्ष्य: {dailyGoal ?? 60} मिनट · स्ट्रीक: 🔥 {streak ?? 0} दिन
      </Text>

      <View style={common.card}>
        <Text style={common.cardTitle}>
          पोमोडोरो — {mode === 'focus' ? 'फोकस (25 मिनट)' : 'ब्रेक (5 मिनट)'}
        </Text>
        <Text style={{ color: COLORS.navy, fontSize: 40, fontWeight: '800', marginTop: 8 }}>{fmt(secondsLeft)}</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity style={common.primaryButton} onPress={() => setRunning((r) => !r)}>
            <Text style={common.primaryButtonText}>{running ? 'रोकें' : 'शुरू करें'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={common.ghostButton}
            onPress={() => {
              setRunning(false);
              setMode('focus');
              setSecondsLeft(25 * 60);
            }}
          >
            <Text style={common.ghostButtonText}>रीसेट</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={common.label}>नया काम जोड़ें</Text>
      <TextInput style={common.input} placeholder="काम का नाम (जैसे: गणित अध्याय 3 पढ़ना)" value={title} onChangeText={setTitle} maxLength={200} />
      <TextInput
        style={common.input}
        placeholder="तारीख — YYYY-MM-DD (जैसे 2026-12-08)"
        value={dueDate}
        onChangeText={setDueDate}
      />
      <TouchableOpacity style={common.primaryButton} onPress={addTask}>
        <Text style={common.primaryButtonText}>काम जोड़ें</Text>
      </TouchableOpacity>

      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : (
        <>
          {overdue.length > 0 ? (
            <View>
              <Text style={common.sectionTitle}>पिछले काम (बाकी)</Text>
              {overdue.map((t) => (
                <TaskRow key={t.id} task={t} onChange={load} />
              ))}
            </View>
          ) : null}
          <Text style={common.sectionTitle}>आज के काम ({todaysTasks.filter((t) => t.done).length}/{todaysTasks.length} पूरे)</Text>
          {todaysTasks.length === 0 ? (
            <EmptyCard title="आज कोई काम नहीं" body="ऊपर से आज का काम जोड़ें।" />
          ) : (
            todaysTasks.map((t) => <TaskRow key={t.id} task={t} onChange={load} />)
          )}
          {upcoming.length > 0 ? (
            <View>
              <Text style={common.sectionTitle}>आने वाले काम</Text>
              {upcoming.map((t) => (
                <TaskRow key={t.id} task={t} onChange={load} />
              ))}
            </View>
          ) : null}
        </>
      )}
    </ScrollView>
  );
}

function TaskRow({ task, onChange }: { task: StudyTaskRow; onChange: () => void }) {
  return (
    <View style={common.card}>
      <TouchableOpacity
        onPress={async () => {
          await setStudyTaskDone(task.id, !task.done).catch(() => undefined);
          onChange();
        }}
      >
        <Text style={[common.cardTitle, task.done ? { textDecorationLine: 'line-through', color: COLORS.mutedText } : null]}>
          {task.done ? '✓ ' : '○ '}
          {task.title}
        </Text>
      </TouchableOpacity>
      <Text style={common.body}>तारीख: {task.due_date ?? '—'}</Text>
      <TouchableOpacity
        onPress={() =>
          Alert.alert('काम हटाएँ?', task.title, [
            { text: 'रद्द करें' },
            {
              text: 'हटाएँ',
              style: 'destructive',
              onPress: async () => {
                await deleteStudyTask(task.id).catch(() => undefined);
                onChange();
              },
            },
          ])
        }
      >
        <Text style={{ color: COLORS.danger, fontWeight: '700', marginTop: 8 }}>हटाएँ</Text>
      </TouchableOpacity>
    </View>
  );
}
