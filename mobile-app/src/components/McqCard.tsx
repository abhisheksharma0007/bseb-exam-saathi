// McqCard — the website's McqCard.tsx behaviour, ported to React Native.
// The client NEVER receives correct_index / explanation in advance: it
// shows the question, collects one tap, and only then calls the
// server-side check_answer RPC, which returns the verdict + explanation.
// Bookmark toggle + wrong-question report included (same tables as web).
import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { checkAnswer, optionsOf, reportQuestion, setBookmark, type QuestionRow } from '../lib/data';
import { DIFFICULTY_LABEL, SOURCE_LABEL } from '../lib/labels';
import { COLORS } from '../lib/theme';
import { Badge } from './Ui';

const LETTERS = ['A', 'B', 'C', 'D'];

export type McqCardProps = {
  question: QuestionRow;
  uid: string;
  reason?: string | null;
  bookmarked?: boolean;
  onAnswered?: (correct: boolean) => void;
  onBookmarkChange?: (questionId: string, on: boolean) => void;
};

export default function McqCard({ question, uid, reason, bookmarked, onAnswered, onBookmarkChange }: McqCardProps) {
  const options = optionsOf(question);
  const [selected, setSelected] = useState<number | null>(null);
  const [verdict, setVerdict] = useState<{ correct: boolean; correct_index: number; explanation: string | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [marked, setMarked] = useState(!!bookmarked);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState('');

  async function answer(idx: number) {
    if (selected !== null || busy) return;
    setSelected(idx);
    setBusy(true);
    try {
      const v = await checkAnswer(question.id, idx);
      setVerdict(v);
      onAnswered?.(v.correct);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'उत्तर जाँच नहीं हो पाया।';
      Alert.alert('गलती हुई', msg);
      setSelected(null);
    } finally {
      setBusy(false);
    }
  }

  async function toggleBookmark() {
    const next = !marked;
    setMarked(next);
    onBookmarkChange?.(question.id, next);
    try {
      await setBookmark(uid, question.id, next);
    } catch (e: unknown) {
      setMarked(!next);
      Alert.alert('बुकमार्क नहीं हुआ', e instanceof Error ? e.message : 'फिर से कोशिश करें।');
    }
  }

  async function sendReport() {
    const reasonText = reportText.trim();
    if (reasonText.length < 3) {
      Alert.alert('कारण लिखें', 'रिपोर्ट का कारण कम से कम 3 अक्षर का होना चाहिए।');
      return;
    }
    try {
      await reportQuestion(uid, question.id, reasonText);
      setReportOpen(false);
      setReportText('');
      Alert.alert('रिपोर्ट भेजी गई', 'धन्यवाद — टीम इसकी समीक्षा करेगी।');
    } catch (e: unknown) {
      Alert.alert('रिपोर्ट नहीं भेजी गई', e instanceof Error ? e.message : 'फिर से कोशिश करें।');
    }
  }

  const sourceTone: 'green' | 'blue' | 'saffron' | 'grey' =
    question.source_type === 'official_pyq' || question.source_type === 'official_model'
      ? 'green'
      : question.source_type === 'ai_generated'
        ? 'saffron'
        : question.source_type === 'demo'
          ? 'grey'
          : 'blue';

  return (
    <View style={styles.card}>
      <View style={styles.badges}>
        <Badge text={SOURCE_LABEL[question.source_type] ?? question.source_type} tone={sourceTone} />
        <Badge text={DIFFICULTY_LABEL[question.difficulty] ?? question.difficulty} tone="grey" />
        {question.year ? <Badge text={`${question.year}`} tone="grey" /> : null}
        {question.is_vvi ? <Badge text="VVI" tone="saffron" /> : null}
      </View>
      {reason ? <Text style={styles.reason}>💡 {reason}</Text> : null}
      <Text style={styles.qtext}>{question.question_text}</Text>
      {question.source_reference ? (
        <Text style={styles.meta}>स्रोत: {question.source_reference}</Text>
      ) : null}
      {options.map((opt, i) => {
        const isSelected = selected === i;
        const isCorrectOption = verdict !== null && verdict.correct_index === i;
        const isWrongPick = verdict !== null && isSelected && !verdict.correct;
        return (
          <TouchableOpacity
            key={i}
            style={[
              styles.option,
              isSelected && verdict === null ? styles.optionPicked : null,
              isCorrectOption ? styles.optionCorrect : null,
              isWrongPick ? styles.optionWrong : null,
              verdict !== null ? styles.optionDisabled : null,
            ]}
            onPress={() => answer(i)}
            disabled={verdict !== null || busy}
          >
            <Text style={styles.letter}>{LETTERS[i] ?? String(i + 1)}</Text>
            <Text style={styles.optionText}>{opt}</Text>
          </TouchableOpacity>
        );
      })}
      {verdict ? (
        <View style={styles.verdict}>
          <Text style={[styles.verdictTitle, { color: verdict.correct ? COLORS.leaf : COLORS.danger }]}>
            {verdict.correct ? 'सही उत्तर! 🎉' : `गलत — सही उत्तर: ${LETTERS[verdict.correct_index] ?? ''}`}
          </Text>
          {verdict.explanation ? <Text style={styles.explanation}>{verdict.explanation}</Text> : null}
        </View>
      ) : null}
      <View style={styles.actions}>
        <TouchableOpacity onPress={toggleBookmark}>
          <Text style={styles.actionText}>{marked ? '★ बुकमार्क हटाएँ' : '☆ बुकमार्क करें'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setReportOpen((v) => !v)}>
          <Text style={styles.actionText}>⚑ गलत प्रश्न की रिपोर्ट</Text>
        </TouchableOpacity>
      </View>
      {reportOpen ? (
        <View style={styles.reportBox}>
          <TextInput
            style={styles.reportInput}
            placeholder="क्या गलत है? (कम से कम 3 अक्षर)"
            value={reportText}
            onChangeText={setReportText}
            multiline
          />
          <TouchableOpacity style={styles.reportBtn} onPress={sendReport}>
            <Text style={styles.reportBtnText}>रिपोर्ट भेजें</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  actionText: { color: COLORS.navy, fontSize: 13, fontWeight: '700' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 12 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  card: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 12,
    padding: 16,
  },
  explanation: { color: COLORS.bodyText, fontSize: 14, lineHeight: 21, marginTop: 6 },
  letter: { color: COLORS.navy, fontWeight: '800', marginRight: 10 },
  meta: { color: COLORS.mutedText, fontSize: 12, marginTop: 6 },
  option: {
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderColor: COLORS.border,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 8,
    padding: 12,
  },
  optionCorrect: { backgroundColor: COLORS.leafSoft, borderColor: COLORS.leaf },
  optionDisabled: { opacity: 0.95 },
  optionPicked: { borderColor: COLORS.navy },
  optionText: { color: COLORS.darkText, flex: 1, fontSize: 15, lineHeight: 21 },
  optionWrong: { backgroundColor: COLORS.dangerSoft, borderColor: COLORS.danger },
  qtext: { color: COLORS.darkText, fontSize: 16, fontWeight: '600', lineHeight: 23, marginTop: 10 },
  reason: { color: COLORS.saffronText, fontSize: 13, fontWeight: '700', marginTop: 8 },
  reportBox: { marginTop: 12 },
  reportBtn: { alignItems: 'center', backgroundColor: COLORS.navy, borderRadius: 10, marginTop: 8, padding: 12 },
  reportBtnText: { color: COLORS.white, fontWeight: '700' },
  reportInput: {
    backgroundColor: COLORS.background,
    borderColor: COLORS.borderStrong,
    borderRadius: 10,
    borderWidth: 1,
    minHeight: 64,
    padding: 10,
    textAlignVertical: 'top',
  },
  verdict: { borderTopColor: COLORS.border, borderTopWidth: 1, marginTop: 12, paddingTop: 10 },
  verdictTitle: { fontSize: 15, fontWeight: '800' },
});
