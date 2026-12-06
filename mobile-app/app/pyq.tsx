// PYQ Bank — QuestionBrowser with mode='pyq' (official_pyq /
// official_model only) + past-papers resource shelf.
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import QuestionBrowser from '../src/components/QuestionBrowser';
import { EmptyCard, ErrorBox, LoadingView } from '../src/components/Ui';
import { fetchResources, fetchSubjects, getCurrentProfile, getCurrentUserId, type ProfileFull, type ResourceRow, type SubjectRow } from '../src/lib/data';
import { COLORS, common } from '../src/lib/theme';

export default function Pyq() {
  const [profile, setProfile] = useState<ProfileFull | null>(null);
  const [subjects, setSubjects] = useState<SubjectRow[]>([]);
  const [papers, setPapers] = useState<ResourceRow[]>([]);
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
      if (p) {
        setSubjects(await fetchSubjects(p));
        setPapers((await fetchResources(p, 'past_papers')).slice(0, 4));
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'PYQ लोड नहीं हुआ।');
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
      <Text style={common.title}>PYQ बैंक</Text>
      <Text style={common.body}>वर्ष और स्रोत के साथ साफ़ लेबल वाले पिछले वर्षों के प्रश्न।</Text>
      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : !profile || !profile.class_level ? (
        <EmptyCard title="प्रोफ़ाइल अधूरी है" body="पहले प्रोफ़ाइल में बोर्ड और कक्षा चुनें।" />
      ) : (
        <>
          <QuestionBrowser mode="pyq" profile={profile} uid={uid} subjects={subjects} />
          {papers.length > 0 ? (
            <View style={common.card}>
              <Text style={common.cardTitle}>बोर्ड के मूल प्रश्नपत्र</Text>
              {papers.map((r) => (
                <TouchableOpacity key={r.id} onPress={() => Linking.openURL(r.url)}>
                  <Text style={{ color: COLORS.primary, fontSize: 14, fontWeight: '700', marginTop: 8 }}>
                    {r.title} →
                  </Text>
                  <Text style={common.body}>{r.is_official ? 'आधिकारिक स्रोत' : 'साझा अध्ययन सामग्री'}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : null}
        </>
      )}
    </ScrollView>
  );
}
