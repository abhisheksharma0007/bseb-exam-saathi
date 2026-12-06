// Leaderboard — leaderboard RPC (top 50), class filter, own XP +
// badges. leaderboard_visible=false hides the user (server-side).
import { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View, StyleSheet } from 'react-native'
import { EmptyCard, ErrorBox, LoadingView } from '../src/components/Ui';
import { fetchLeaderboard, getCurrentProfile } from '../src/lib/data';
import { COLORS, common } from '../src/lib/theme';

export default function Leaderboard() {
  const [rows, setRows] = useState<Array<{ rank: number; display_name: string; xp: number; streak: number }>>([]);
  const [myXp, setMyXp] = useState<number | null>(null);
  const [myClass, setMyClass] = useState<number | null>(null);
  const [filter, setFilter] = useState<'mine' | 'all'>('mine');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const p = await getCurrentProfile();
      setMyXp(p?.xp ?? null);
      setMyClass(p?.class_level ?? null);
      setRows(await fetchLeaderboard(filter === 'mine' ? (p?.class_level ?? null) : null));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'लीडरबोर्ड लोड नहीं हुआ।');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const badge = myXp === null ? null : myXp >= 2000 ? '🥇 टॉपर (2000+ XP)' : myXp >= 500 ? '🥈 मेहनती (500+ XP)' : myXp >= 100 ? '🥉 शुरुआती (100+ XP)' : 'अभी कोई बैज नहीं — 100 XP पर 🥉 शुरुआती मिलेगा';

  return (
    <ScrollView contentContainerStyle={common.container}>
      <Text style={common.title}>लीडरबोर्ड</Text>
      <Text style={common.body}>टॉप छात्र — XP और स्ट्रीक के हिसाब से।</Text>
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.chip, filter === 'mine' ? styles.chipActive : null]}
          onPress={() => setFilter('mine')}
        >
          <Text style={filter === 'mine' ? styles.chipTextActive : styles.chipText}>मेरी कक्षा</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.chip, filter === 'all' ? styles.chipActive : null]}
          onPress={() => setFilter('all')}
        >
          <Text style={filter === 'all' ? styles.chipTextActive : styles.chipText}>सभी</Text>
        </TouchableOpacity>
      </View>
      {myXp !== null ? (
        <View style={common.card}>
          <Text style={common.cardTitle}>आपका XP: {myXp}</Text>
          <Text style={common.body}>{badge}</Text>
          <Text style={common.note}>
            लीडरबोर्ड में दिखना प्रोफ़ाइल से बंद किया जा सकता है (leaderboard_visible)।
          </Text>
        </View>
      ) : null}
      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : rows.length === 0 ? (
        <EmptyCard
          title="अभी कोई रैंकिंग नहीं"
          body={myClass ? `कक्षा ${myClass} के लिए अभी कोई लीडरबोर्ड डेटा नहीं है।` : 'अभी कोई लीडरबोर्ड डेटा नहीं है।'}
        />
      ) : (
        rows.map((r) => (
          <View key={r.rank} style={common.card}>
            <Text style={common.cardTitle}>
              {r.rank <= 3 ? '🏆 ' : ''}#{r.rank} · {r.display_name}
            </Text>
            <Text style={common.body}>
              {r.xp} XP · 🔥 {r.streak} दिन की स्ट्रीक
            </Text>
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
  row: { flexDirection: 'row', flexWrap: 'wrap' },
});
