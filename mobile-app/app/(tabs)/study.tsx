// Study — subjects grid, board/class/stream-scoped (audit §6.7).
// Tapping a subject opens its chapter list.
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { EmptyCard, ErrorBox, LoadingView } from '../../src/components/Ui';
import { fetchResources, fetchSubjects, getCurrentProfile, type ProfileFull, type ResourceRow, type SubjectRow } from '../../src/lib/data';
import { COLORS, common } from '../../src/lib/theme';

export default function Study() {
  const [profile, setProfile] = useState<ProfileFull | null>(null);
  const [subjects, setSubjects] = useState<SubjectRow[]>([]);
  const [videos, setVideos] = useState<ResourceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const p = await getCurrentProfile();
      setProfile(p);
      if (!p || !p.class_level) {
        setLoading(false);
        return;
      }
      setSubjects(await fetchSubjects(p));
      setVideos((await fetchResources(p, 'video')).slice(0, 4));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'विषय लोड नहीं हुए।');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <ScrollView contentContainerStyle={common.container}>
      <Text style={common.title}>पढ़ाई</Text>
      <Text style={common.body}>
        अपने बोर्ड, कक्षा और स्ट्रीम के हिसाब से अध्याय-वार नोट्स और सामग्री यहाँ दिखेगी।
      </Text>
      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : !profile || !profile.class_level ? (
        <EmptyCard
          title="प्रोफ़ाइल अधूरी है"
          body="पहले प्रोफ़ाइल में बोर्ड और कक्षा चुनें, फिर विषय यहाँ दिखेंगे।"
        />
      ) : subjects.length === 0 ? (
        <EmptyCard
          title="अभी कोई विषय नहीं मिला"
          body={`${profile.board_code ?? ''} के इस चयन के लिए विषय और सत्यापित सामग्री अभी प्रकाशित नहीं हैं।`}
        />
      ) : (
        <>
          <View style={styles.grid}>
            {subjects.map((s) => (
              <TouchableOpacity
                key={s.id}
                style={styles.card}
                onPress={() => router.push({ pathname: '/subject/[id]', params: { id: s.id } })}
              >
                <Text style={styles.cardTitle}>{s.name_hi}</Text>
                <Text style={styles.cardDesc}>{s.name_en}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {profile.board_code === 'CBSE' ? (
            <View style={common.card}>
              <Text style={common.cardTitle}>CBSE सूचना</Text>
              <Text style={common.body}>
                आधिकारिक पाठ्यक्रम CBSE की वेबसाइट पर देखें: cbseacademic.nic.in/curriculum_2027.html
              </Text>
            </View>
          ) : null}
          {videos.length > 0 ? (
            <View style={common.card}>
              <Text style={common.cardTitle}>वीडियो क्लास</Text>
              {videos.map((v) => (
                <Text key={v.id} style={styles.videoItem}>
                  • {v.title}
                </Text>
              ))}
              <TouchableOpacity onPress={() => router.push('/resources')}>
                <Text style={styles.link}>सारी अध्ययन सामग्री देखें →</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </>
      )}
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
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 8 },
  link: { color: COLORS.navy, fontSize: 14, fontWeight: '700', marginTop: 10 },
  videoItem: { color: COLORS.bodyText, fontSize: 14, lineHeight: 21, marginTop: 6 },
});
