// Answer evaluation (उत्तर लेखन लैब) — honest disabled state.
// The evaluation itself needs the AI endpoint (mode=evaluate), which is
// blocked by the missing provider key (audit §7.1). The question picker
// below still works off the real questions table (non-MCQ by subject),
// so the student can see which questions are available; the "उत्तर
// जाँचें" action stays disabled with the honest reason until the key
// exists. No canned/AI-looking feedback is ever shown.
import { useEffect, useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View, StyleSheet } from 'react-native'
import { EmptyCard, LoadingView } from '../src/components/Ui';
import { fetchQuestions, fetchSubjects, getCurrentProfile, type QuestionRow, type SubjectRow } from '../src/lib/data';
import { COLORS, common } from '../src/lib/theme';

export default function AnswerEvaluation() {
  const [subjects, setSubjects] = useState<SubjectRow[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [selectedQ, setSelectedQ] = useState<QuestionRow | null>(null);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const p = await getCurrentProfile();
      if (p) setSubjects(await fetchSubjects(p).catch(() => []));
    })();
  }, []);

  async function loadQuestions(subjectId: string) {
    setSelectedSubject(subjectId);
    setSelectedQ(null);
    setLoading(true);
    try {
      const rows = await fetchQuestions({ subjectIds: [subjectId], limit: 100 });
      setQuestions(rows.filter((r) => r.qtype !== 'mcq'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={common.container}>
      <Text style={common.title}>उत्तर लेखन लैब</Text>
      <Text style={common.body}>
        अपना लिखा उत्तर AI से जाँचवाएँ — अवधारणा, संरचना और सांकेतिक अंक के साथ।
      </Text>
      <View style={common.card}>
        <Text style={common.cardTitle}>उत्तर जाँच अभी बंद है</Text>
        <Text style={common.body}>
          उत्तर जाँच AI से होती है, और AI Teacher का सर्वर-की उपलब्ध नहीं है। इसलिए अभी कोई
          उत्तर जाँचा नहीं जा सकता। कुंजी मिलते ही यह सुविधा चालू हो जाएगी।
        </Text>
        <Text style={common.body}>
          ⚠️ AI द्वारा दिया गया स्कोर केवल सांकेतिक है, आधिकारिक बोर्ड अंक नहीं।
        </Text>
      </View>

      <Text style={common.label}>विषय चुनें</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {subjects.map((s) => (
          <TouchableOpacity
            key={s.id}
            style={[styles.chip, selectedSubject === s.id ? styles.chipActive : null]}
            onPress={() => loadQuestions(s.id)}
          >
            <Text style={selectedSubject === s.id ? styles.chipTextActive : styles.chipText}>{s.name_hi}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <LoadingView />
      ) : selectedSubject && questions.length === 0 ? (
        <EmptyCard title="कोई लघु/दीर्घ प्रश्न नहीं" body="इस विषय के गैर-MCQ प्रश्न अभी प्रकाशित नहीं हैं।" />
      ) : (
        questions.map((q) => (
          <TouchableOpacity
            key={q.id}
            style={[common.card, selectedQ?.id === q.id ? styles.selected : null]}
            onPress={() => setSelectedQ(q)}
          >
            <Text style={common.cardTitle}>{q.question_text}</Text>
            <Text style={common.body}>{q.marks ?? 1} अंक</Text>
          </TouchableOpacity>
        ))
      )}

      {selectedQ ? (
        <View>
          <Text style={common.label}>आपका उत्तर (कम से कम 20 अक्षर)</Text>
          <TextInput
            style={[common.input, { minHeight: 120, textAlignVertical: 'top' }]}
            placeholder="अपना उत्तर यहाँ लिखें…"
            value={answer}
            onChangeText={setAnswer}
            multiline
          />
          <TouchableOpacity style={[common.primaryButton, { opacity: 0.5 }]} disabled>
            <Text style={common.primaryButtonText}>उत्तर जाँचें — AI बंद है</Text>
          </TouchableOpacity>
          <Text style={common.note}>
            यह बटन AI की कुंजी मिलते ही चालू होगा। तब आपका उत्तर और चुना हुआ प्रश्न सर्वर को
            भेजा जाएगा और रूब्रिक के हिसाब से फीडबैक मिलेगा।
          </Text>
        </View>
      ) : null}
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
  selected: { borderColor: COLORS.navy, borderWidth: 2 },
});
