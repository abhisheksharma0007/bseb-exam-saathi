// Onboarding — board / class / stream / medium / session.
// Fixes the audit §7.9 bug: the save now sets onboarded: true (the
// website gates the whole app shell on it) and collects full_name.
// Session comes from the academic_sessions table (fallback 2026-27).
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { fetchBoards } from '../../src/lib/api';
import { fetchSessions, getCurrentUserId, updateProfile } from '../../src/lib/data';
import { COLORS, common } from '../../src/lib/theme';
import { validatePrefs, type AcademicPrefs } from '../../src/lib/types';

// Board picker: BSEB and CBSE first, then every other active board from
// education_boards. Never hard-code a syllabus here - content is served
// from the server, scoped to the chosen board/class/stream/medium.
const FALLBACK_BOARDS = [
  { code: 'BSEB', name_en: 'Bihar School Examination Board (BSEB)' },
  { code: 'CBSE', name_en: 'Central Board of Secondary Education (CBSE)' },
  { code: 'CISCE', name_en: 'Council for the Indian School Certificate Examinations (CISCE)' },
  { code: 'NIOS', name_en: 'National Institute of Open Schooling (NIOS)' },
];

export default function Onboarding() {
  const [boards, setBoards] = useState(FALLBACK_BOARDS);
  const [sessions, setSessions] = useState<string[]>(['2026-27', '2025-26']);
  const [fullName, setFullName] = useState('');
  const [prefs, setPrefs] = useState<AcademicPrefs>({
    board_code: 'BSEB',
    class_level: '10',
    stream: '',
    medium: 'hindi',
    session_label: '2026-27',
  });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchBoards()
      .then((rows) => {
        if (rows.length) setBoards(rows.map((r) => ({ code: r.code, name_en: r.name_en })));
      })
      .catch(() => {
        // Keep the fallback list; the server list is a nice-to-have here.
      });
    fetchSessions()
      .then((labels) => {
        if (labels.length) {
          setSessions(labels);
          setPrefs((p) => ({ ...p, session_label: labels[0] }));
        }
      })
      .catch(() => undefined);
  }, []);

  function pick<K extends keyof AcademicPrefs>(key: K, value: AcademicPrefs[K]) {
    setPrefs((p) => ({ ...p, [key]: value }));
  }

  async function save() {
    const err = validatePrefs(prefs);
    if (err) {
      Alert.alert(err);
      return;
    }
    if (fullName.trim().length < 2) {
      Alert.alert('अपना पूरा नाम लिखें');
      return;
    }
    setBusy(true);
    const uid = await getCurrentUserId();
    if (!uid) {
      setBusy(false);
      Alert.alert('पहले लॉगिन करें');
      return;
    }
    try {
      await updateProfile(uid, {
        full_name: fullName.trim(),
        board_code: prefs.board_code,
        class_level: Number(prefs.class_level),
        stream: prefs.class_level === '12' ? prefs.stream : null,
        medium: prefs.medium,
        session_label: prefs.session_label,
        onboarded: true,
      });
    } catch (e: unknown) {
      setBusy(false);
      Alert.alert('सेव नहीं हुआ', e instanceof Error ? e.message : 'फिर से कोशिश करें।');
      return;
    }
    setBusy(false);
    router.replace('/(tabs)');
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={common.title}>अपना बोर्ड और कक्षा चुनें</Text>
      <Text style={common.body}>यह जानकारी आपकी पढ़ाई की सामग्री तय करती है।</Text>

      <Text style={common.label}>पूरा नाम</Text>
      <TextInput style={common.input} placeholder="अपना पूरा नाम लिखें" value={fullName} onChangeText={setFullName} />

      <Text style={common.label}>बोर्ड</Text>
      <View style={styles.row}>
        {boards.slice(0, 8).map((b) => (
          <TouchableOpacity
            key={b.code}
            style={[styles.chip, prefs.board_code === b.code && styles.chipActive]}
            onPress={() => pick('board_code', b.code)}
          >
            <Text style={prefs.board_code === b.code ? styles.chipTextActive : styles.chipText}>
              {b.code}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={common.label}>कक्षा</Text>
      <View style={styles.row}>
        {(['10', '12'] as const).map((c) => (
          <TouchableOpacity
            key={c}
            style={[styles.chip, prefs.class_level === c && styles.chipActive]}
            onPress={() => pick('class_level', c)}
          >
            <Text style={prefs.class_level === c ? styles.chipTextActive : styles.chipText}>
              कक्षा {c}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {prefs.class_level === '12' && (
        <>
          <Text style={common.label}>स्ट्रीम (कक्षा 12)</Text>
          <View style={styles.row}>
            {(['science', 'arts', 'commerce'] as const).map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.chip, prefs.stream === s && styles.chipActive]}
                onPress={() => pick('stream', s)}
              >
                <Text style={prefs.stream === s ? styles.chipTextActive : styles.chipText}>
                  {s === 'science' ? 'विज्ञान' : s === 'arts' ? 'कला' : 'वाणिज्य'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      <Text style={common.label}>माध्यम</Text>
      <View style={styles.row}>
        {(['hindi', 'english'] as const).map((m) => (
          <TouchableOpacity
            key={m}
            style={[styles.chip, prefs.medium === m && styles.chipActive]}
            onPress={() => pick('medium', m)}
          >
            <Text style={prefs.medium === m ? styles.chipTextActive : styles.chipText}>
              {m === 'hindi' ? 'हिंदी' : 'English'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={common.label}>सत्र</Text>
      <View style={styles.row}>
        {sessions.map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.chip, prefs.session_label === s && styles.chipActive]}
            onPress={() => pick('session_label', s)}
          >
            <Text style={prefs.session_label === s ? styles.chipTextActive : styles.chipText}>{s}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={common.primaryButton} onPress={save} disabled={busy}>
        <Text style={common.primaryButtonText}>{busy ? 'सेव हो रहा है…' : 'सेव करें और शुरू करें'}</Text>
      </TouchableOpacity>
      <Text style={common.note}>
        सामग्री की उपलब्धता बोर्ड और कक्षा के अनुसार अलग है। केवल प्रकाशित, स्रोत-लेबल वाली
        सामग्री दिखाई जाती है।
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  chip: { borderColor: COLORS.borderStrong, borderRadius: 999, borderWidth: 1, marginRight: 8, marginTop: 8, paddingHorizontal: 14, paddingVertical: 10 },
  chipActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  chipText: { color: COLORS.navy, fontWeight: '700' },
  chipTextActive: { color: COLORS.white, fontWeight: '700' },
  container: { backgroundColor: COLORS.background, flexGrow: 1, padding: 24, paddingTop: 64 },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
});
