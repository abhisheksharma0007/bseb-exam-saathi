import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { fetchBoards } from '../../src/lib/api';
import { supabase } from '../../src/lib/supabase';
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
    setBusy(true);
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      setBusy(false);
      Alert.alert('Pehle login karo');
      return;
    }
    const { error } = await supabase
      .from('profiles')
      .update({
        board_code: prefs.board_code,
        class_level: Number(prefs.class_level),
        stream: prefs.class_level === '12' ? prefs.stream : null,
        medium: prefs.medium,
        session_label: prefs.session_label,
      })
      .eq('id', data.user.id);
    setBusy(false);
    if (error) {
      Alert.alert('Save nahi hua', error.message);
      return;
    }
    router.replace('/(tabs)');
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Apna board aur class chuno</Text>
      <Text style={styles.label}>Board</Text>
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

      <Text style={styles.label}>Class</Text>
      <View style={styles.row}>
        {(['10', '12'] as const).map((c) => (
          <TouchableOpacity
            key={c}
            style={[styles.chip, prefs.class_level === c && styles.chipActive]}
            onPress={() => pick('class_level', c)}
          >
            <Text style={prefs.class_level === c ? styles.chipTextActive : styles.chipText}>
              Class {c}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {prefs.class_level === '12' && (
        <>
          <Text style={styles.label}>Stream (Class 12)</Text>
          <View style={styles.row}>
            {(['science', 'arts', 'commerce'] as const).map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.chip, prefs.stream === s && styles.chipActive]}
                onPress={() => pick('stream', s)}
              >
                <Text style={prefs.stream === s ? styles.chipTextActive : styles.chipText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      <Text style={styles.label}>Medium</Text>
      <View style={styles.row}>
        {(['hindi', 'english'] as const).map((m) => (
          <TouchableOpacity
            key={m}
            style={[styles.chip, prefs.medium === m && styles.chipActive]}
            onPress={() => pick('medium', m)}
          >
            <Text style={prefs.medium === m ? styles.chipTextActive : styles.chipText}>{m}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.primary} onPress={save} disabled={busy}>
        <Text style={styles.primaryText}>{busy ? 'Save ho raha hai…' : 'Save karo aur shuru karo'}</Text>
      </TouchableOpacity>
      <Text style={styles.note}>
        Content ki uplabdhata board aur class ke hisab se alag hai. Sirf
        published, source-label wali content dikhayi jaati hai.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  chip: { borderColor: '#cbd5e1', borderRadius: 999, borderWidth: 1, marginRight: 8, marginTop: 8, paddingHorizontal: 14, paddingVertical: 10 },
  chipActive: { backgroundColor: '#1e2a5e', borderColor: '#1e2a5e' },
  chipText: { color: '#1e2a5e', fontWeight: '700' },
  chipTextActive: { color: '#fff', fontWeight: '700' },
  container: { backgroundColor: '#fbfcfe', flexGrow: 1, padding: 24, paddingTop: 64 },
  label: { color: '#1e2a5e', fontSize: 15, fontWeight: '700', marginTop: 24 },
  note: { color: '#64748b', fontSize: 13, lineHeight: 19, marginTop: 20 },
  primary: { alignItems: 'center', backgroundColor: '#1e2a5e', borderRadius: 12, marginTop: 32, padding: 16 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  title: { color: '#1e2a5e', fontSize: 26, fontWeight: '800' },
});
