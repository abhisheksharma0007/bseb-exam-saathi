// Resource library — academic_resources (board + class, published)
// with kind / medium filters. Links are external HTTPS — opened in
// the browser. Official vs shared-material badges, like the website.
import { useEffect, useState } from 'react';
import { Linking, ScrollView, Text, TouchableOpacity, View, StyleSheet } from 'react-native'
import { Badge, EmptyCard, ErrorBox, LoadingView } from '../src/components/Ui';
import { fetchResources, getCurrentProfile, type ProfileFull, type ResourceRow } from '../src/lib/data';
import { RESOURCE_KIND_LABEL } from '../src/lib/labels';
import { COLORS, common } from '../src/lib/theme';

export default function Resources() {
  const [profile, setProfile] = useState<ProfileFull | null>(null);
  const [rows, setRows] = useState<ResourceRow[]>([]);
  const [kind, setKind] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const p = await getCurrentProfile();
      setProfile(p);
      setRows(await fetchResources(p, kind));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'अध्ययन सामग्री लोड नहीं हुई।');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  return (
    <ScrollView contentContainerStyle={common.container}>
      <Text style={common.title}>अध्ययन सामग्री</Text>
      <Text style={common.body}>
        पाठ्यक्रम, सैंपल पेपर, हल-अंकन योजना, पिछले वर्ष के पेपर, पाठ्यपुस्तक और वीडियो —
        आपके बोर्ड और कक्षा के हिसाब से।
      </Text>
      <Text style={common.label}>सामग्री का प्रकार</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <TouchableOpacity
          style={[styles.chip, kind === null ? styles.chipActive : null]}
          onPress={() => setKind(null)}
        >
          <Text style={kind === null ? styles.chipTextActive : styles.chipText}>सभी</Text>
        </TouchableOpacity>
        {Object.entries(RESOURCE_KIND_LABEL).map(([k, label]) => (
          <TouchableOpacity
            key={k}
            style={[styles.chip, kind === k ? styles.chipActive : null]}
            onPress={() => setKind(k)}
          >
            <Text style={kind === k ? styles.chipTextActive : styles.chipText}>{label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : rows.length === 0 ? (
        <EmptyCard
          title="अभी कोई सामग्री नहीं"
          body={`${profile?.board_code ?? ''} के इस चयन के लिए अभी कोई सत्यापित अध्ययन सामग्री प्रकाशित नहीं है।`}
        />
      ) : (
        rows.map((r) => (
          <View key={r.id} style={common.card}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              <Badge text={RESOURCE_KIND_LABEL[r.kind] ?? r.kind} tone="blue" />
              <Badge text={r.is_official ? 'आधिकारिक स्रोत' : 'साझा अध्ययन सामग्री'} tone={r.is_official ? 'green' : 'grey'} />
              {r.session_label ? <Badge text={r.session_label} tone="grey" /> : null}
            </View>
            <Text style={[common.cardTitle, { marginTop: 8 }]}>{r.title}</Text>
            <Text style={common.body}>
              {r.subject_name ? `${r.subject_name} · ` : ''}
              {r.medium === 'hindi' ? 'हिंदी' : r.medium === 'english' ? 'English' : r.medium === 'publisher' ? 'प्रकाशक का संस्करण' : r.medium ?? ''}
              {r.publisher ? ` · ${r.publisher}` : ''}
            </Text>
            <TouchableOpacity onPress={() => Linking.openURL(r.url)}>
              <Text style={{ color: COLORS.primary, fontWeight: '700', marginTop: 10 }}>
                {r.kind === 'video' ? 'क्लास देखें →' : r.kind === 'marking' ? 'हल खोलें →' : 'खोलें →'}
              </Text>
            </TouchableOpacity>
            {r.source_url ? (
              <TouchableOpacity onPress={() => Linking.openURL(r.source_url as string)}>
                <Text style={{ color: COLORS.navy, fontSize: 13, fontWeight: '700', marginTop: 6 }}>मूल स्रोत →</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ))
      )}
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
});
