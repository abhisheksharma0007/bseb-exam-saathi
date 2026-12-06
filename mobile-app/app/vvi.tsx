// VVI questions — QuestionBrowser with mode='vvi' (is_vvi = true).
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity } from 'react-native';
import QuestionBrowser from '../src/components/QuestionBrowser';
import { EmptyCard, ErrorBox, LoadingView } from '../src/components/Ui';
import { fetchSubjects, getCurrentProfile, getCurrentUserId, type ProfileFull, type SubjectRow } from '../src/lib/data';
import { COLORS, common } from '../src/lib/theme';

export default function Vvi() {
  const [profile, setProfile] = useState<ProfileFull | null>(null);
  const [subjects, setSubjects] = useState<SubjectRow[]>([]);
  const [uid, setUid] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const p = await getCurrentProfile();
      setProfile(p);
      setUid((await getCurrentUserId()) ?? '');
      if (p) setSubjects(await fetchSubjects(p));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'VVI प्रश्न लोड नहीं हुए।');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <ScrollView contentContainerStyle={common.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={{ color: COLORS.navy, fontWeight: '700' }}>← वापस</Text>
      </TouchableOpacity>
      <Text style={common.title}>VVI प्रश्न</Text>
      <Text style={common.body}>
        परीक्षा से पहले सबसे ज़रूरी प्रश्नों का तेज़ रिविज़न। महत्वपूर्ण प्रश्न अभ्यास के लिए
        हैं — किसी भी प्रश्न के परीक्षा में आने की गारंटी नहीं है।
      </Text>
      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : !profile || !profile.class_level ? (
        <EmptyCard title="प्रोफ़ाइल अधूरी है" body="पहले प्रोफ़ाइल में बोर्ड और कक्षा चुनें।" />
      ) : (
        <QuestionBrowser mode="vvi" profile={profile} uid={uid} subjects={subjects} />
      )}
    </ScrollView>
  );
}
