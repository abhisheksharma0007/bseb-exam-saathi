// Plans / subscription — READ-ONLY (audit §7.7). No payment gateway
// is wired anywhere; no checkout, no payment SDK. Shows the current
// plan (or फ्री) and the plans grid with daily AI / MCQ limits.
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { EmptyCard, ErrorBox, LoadingView } from '../src/components/Ui';
import { fetchMySubscription, fetchPlans, getCurrentUserId, type PlanRow } from '../src/lib/data';
import { COLORS, common } from '../src/lib/theme';

export default function Subscription() {
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [current, setCurrent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setPlans(await fetchPlans());
      const uid = await getCurrentUserId();
      if (uid) {
        const sub = await fetchMySubscription(uid);
        setCurrent(sub?.plans?.name ?? null);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'प्लान लोड नहीं हुए।');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <ScrollView contentContainerStyle={common.container}>
      <Text style={common.title}>प्लान</Text>
      <Text style={common.body}>सरल प्लान — फ्री से शुरू करें। प्रीमियम भुगतान जल्द उपलब्ध होगा।</Text>
      <View style={common.card}>
        <Text style={common.cardTitle}>आपका मौजूदा प्लान: {current ?? 'फ्री'}</Text>
      </View>
      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : plans.length === 0 ? (
        <EmptyCard title="अभी कोई प्लान नहीं" body="प्लान की जानकारी अभी उपलब्ध नहीं है।" />
      ) : (
        plans.map((p) => {
          const features = Array.isArray(p.features) ? (p.features as string[]) : [];
          const premium = p.code !== 'free';
          return (
            <View
              key={p.id}
              style={[common.card, premium ? { backgroundColor: COLORS.navy, borderColor: COLORS.navy } : null]}
            >
              <Text style={[common.cardTitle, premium ? { color: COLORS.white } : null]}>{p.name}</Text>
              <Text style={[common.body, premium ? { color: '#c7d0f0' } : null]}>
                ₹{p.price_inr}
                {p.validity_days ? ` / ${p.validity_days} दिन` : ' — मुफ़्त'}
              </Text>
              <Text style={[common.body, premium ? { color: '#c7d0f0' } : null]}>
                रोज़ AI सीमा: {p.daily_ai_limit ?? '—'} · रोज़ MCQ सीमा:{' '}
                {p.daily_mcq_limit === null || p.daily_mcq_limit === undefined ? 'अनलिमिटेड' : p.daily_mcq_limit}
              </Text>
              {features.map((f) => (
                <Text key={f} style={[common.body, premium ? { color: COLORS.white } : null]}>
                  ✓ {f}
                </Text>
              ))}
            </View>
          );
        })
      )}
      <Text style={common.note}>
        ऑनलाइन भुगतान जल्द शुरू होगा। भुगतान तभी सफल माना जाएगा जब हमारा सर्वर उसकी पुष्टि कर
        ले। इस ऐप में कोई भुगतान नहीं लिया जाता।
      </Text>
    </ScrollView>
  );
}
