// Small shared UI pieces: loading / error / empty states, badges,
// progress bar. Every data screen uses these so empty states stay
// honest and consistent.
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../lib/theme';

export function LoadingView({ label = 'लोड हो रहा है…' }: { label?: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={COLORS.navy} />
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={styles.errorBox}>
      <Text style={styles.errorText}>{message}</Text>
      {onRetry ? (
        <Text style={styles.retry} onPress={onRetry}>
          फिर से कोशिश करें
        </Text>
      ) : null}
    </View>
  );
}

export function EmptyCard({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
    </View>
  );
}

export function Badge({ text, tone = 'blue' }: { text: string; tone?: 'blue' | 'green' | 'saffron' | 'grey' | 'red' }) {
  const bg =
    tone === 'green' ? COLORS.leafSoft : tone === 'saffron' ? COLORS.saffronSoft : tone === 'grey' ? COLORS.muted : tone === 'red' ? COLORS.dangerSoft : COLORS.primarySoft;
  const fg =
    tone === 'green' ? COLORS.leaf : tone === 'saffron' ? COLORS.saffronText : tone === 'grey' ? COLORS.mutedText : tone === 'red' ? COLORS.danger : COLORS.primary;
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color: fg }]}>{text}</Text>
    </View>
  );
}

export function ProgressBar({ value, total }: { value: number; total: number }) {
  const pct = total > 0 ? Math.max(0, Math.min(100, Math.round((value / total) * 100))) : 0;
  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${pct}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  body: { color: COLORS.bodyText, fontSize: 14, lineHeight: 20, marginTop: 6 },
  center: { alignItems: 'center', marginTop: 32 },
  empty: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 16,
    padding: 16,
  },
  emptyTitle: { color: COLORS.navy, fontSize: 16, fontWeight: '700' },
  errorBox: {
    backgroundColor: COLORS.dangerSoft,
    borderColor: '#fecaca',
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 12,
    padding: 14,
  },
  errorText: { color: COLORS.danger, fontSize: 14, lineHeight: 20 },
  fill: { backgroundColor: COLORS.leaf, borderRadius: 999, height: 8 },
  muted: { color: COLORS.mutedText, fontSize: 14, marginTop: 10 },
  retry: { color: COLORS.navy, fontSize: 14, fontWeight: '700', marginTop: 8 },
  track: { backgroundColor: COLORS.muted, borderRadius: 999, height: 8, marginTop: 8, overflow: 'hidden' },
});
