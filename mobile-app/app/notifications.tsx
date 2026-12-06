// Notifications — announcements (published, class-scoped) with
// read state via announcement_reads.
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Linking, ScrollView, Text, TouchableOpacity } from 'react-native';
import { EmptyCard, ErrorBox, LoadingView } from '../src/components/Ui';
import {
  fetchAnnouncementReads,
  fetchAnnouncements,
  formatDateHi,
  getCurrentProfile,
  getCurrentUserId,
  markAnnouncementRead,
  type AnnouncementRow,
} from '../src/lib/data';
import { COLORS, common } from '../src/lib/theme';

export default function Notifications() {
  const [items, setItems] = useState<AnnouncementRow[]>([]);
  const [read, setRead] = useState<Set<string>>(new Set());
  const [uid, setUid] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const userId = await getCurrentUserId();
      setUid(userId);
      const p = await getCurrentProfile();
      setItems(await fetchAnnouncements(p, 50));
      if (userId) setRead(new Set(await fetchAnnouncementReads(userId)));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'सूचनाएँ लोड नहीं हुईं।');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function markAllRead() {
    if (!uid) return;
    for (const a of items) {
      await markAnnouncementRead(uid, a.id).catch(() => undefined);
    }
    setRead(new Set(items.map((a) => a.id)));
  }

  async function openItem(a: AnnouncementRow) {
    if (uid && !read.has(a.id)) {
      await markAnnouncementRead(uid, a.id).catch(() => undefined);
      setRead((r) => new Set(r).add(a.id));
    }
  }

  return (
    <ScrollView contentContainerStyle={common.container}>
      <Text style={common.title}>सूचनाएँ</Text>
      {items.length > 0 ? (
        <TouchableOpacity style={common.ghostButton} onPress={markAllRead}>
          <Text style={common.ghostButtonText}>सभी पढ़े हुए चिह्नित करें</Text>
        </TouchableOpacity>
      ) : null}
      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : items.length === 0 ? (
        <EmptyCard title="अभी कोई सूचना नहीं" body="नई सूचनाएँ यहाँ दिखेंगी।" />
      ) : (
        items.map((a) => (
          <TouchableOpacity key={a.id} style={common.card} onPress={() => openItem(a)}>
            <Text style={common.cardTitle}>
              {!read.has(a.id) ? '● ' : ''}
              {a.title}
            </Text>
            {a.is_official ? (
              <Text style={{ color: COLORS.leaf, fontWeight: '700', marginTop: 4 }}>✓ आधिकारिक स्रोत</Text>
            ) : null}
            <Text style={common.body}>{a.body}</Text>
            <Text style={common.note}>{formatDateHi(a.publish_at ?? a.created_at)}</Text>
            {a.source_url ? (
              <TouchableOpacity onPress={() => Linking.openURL(a.source_url as string)}>
                <Text style={{ color: COLORS.primary, fontWeight: '700', marginTop: 8 }}>स्रोत देखें →</Text>
              </TouchableOpacity>
            ) : null}
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}
