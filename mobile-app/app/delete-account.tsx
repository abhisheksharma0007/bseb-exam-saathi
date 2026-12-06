// Delete account — real request_account_deletion RPC (audit §6.31).
// The client only sends the request; the server processes it
// (account close -> student-data purge -> Auth deletion). Staff
// accounts are refused by the RPC. Existing request status is shown.
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { EmptyCard, ErrorBox, LoadingView } from '../src/components/Ui';
import { fetchDeletionRequest, getCurrentUserId, requestAccountDeletion } from '../src/lib/data';
import { COLORS, common } from '../src/lib/theme';

const DELETED_ITEMS = [
  'लॉगिन, ईमेल, नाम, मोबाइल और पढ़ाई की पसंद',
  'MCQ / टेस्ट उत्तर, XP, स्ट्रीक, प्रगति, बुकमार्क, गलतियाँ, रिवीजन',
  'AI बातचीत और उपयोग रिकॉर्ड',
  'रिपोर्ट और सपोर्ट टिकट',
  'अपलोड की हुई फ़ाइलें और प्लान रिकॉर्ड',
];

export default function DeleteAccount() {
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const uid = await getCurrentUserId();
      if (uid) {
        const req = await fetchDeletionRequest(uid);
        setStatus(req?.status ?? null);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'स्थिति लोड नहीं हुई।');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function requestDeletion() {
    Alert.alert(
      'अकाउंट डिलीट करना है?',
      'यह अनुरोध सर्वर पर जाएगा। प्रोसेसिंग के बाद आपका अकाउंट, अपलोड और स्टूडेंट डेटा डिलीट होगा। यह कदम वापस नहीं लिया जा सकता।',
      [
        { text: 'रद्द करें' },
        {
          text: 'हाँ, अनुरोध भेजें',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            try {
              await requestAccountDeletion();
              Alert.alert('अनुरोध भेजा गया', 'टीम जाँच के बाद अकाउंट डिलीट की प्रक्रिया चलाएगी।');
              await load();
            } catch (e: unknown) {
              Alert.alert('अनुरोध नहीं भेजा गया', e instanceof Error ? e.message : 'फिर से कोशिश करें।');
            } finally {
              setBusy(false);
            }
          },
        },
      ],
    );
  }

  return (
    <ScrollView contentContainerStyle={common.container}>
      <Text style={common.title}>अकाउंट डिलीट करें</Text>
      <Text style={common.body}>
        अकाउंट डिलीट करने का अनुरोध भेजने पर आपका अकाउंट बंद किया जाता है, फिर स्टूडेंट
        रिकॉर्ड, अपलोड और लॉगिन डिलीट होते हैं। असफल प्रक्रिया का अनुरोध retry के लिए बाकी
        रहता है।
      </Text>
      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : status ? (
        <EmptyCard
          title={`अनुरोध की स्थिति: ${status === 'requested' ? 'अनुरोध किया गया — टीम की जाँच बाकी' : status === 'processing' ? 'प्रोसेसिंग में' : 'असफल — फिर से अनुरोध भेजें'}`}
          body="प्रोसेसिंग शुरू होने पर अकाउंट बंद किया जाता है; सफल होने पर सर्विस के स्टूडेंट रिकॉर्ड, अपलोड और लॉगिन हटते हैं।"
        />
      ) : null}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>क्या-क्या डिलीट होगा</Text>
        {DELETED_ITEMS.map((item) => (
          <Text key={item} style={common.body}>
            • {item}
          </Text>
        ))}
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>गोपनीयता नीति और संपर्क</Text>
        <Text style={common.body}>
          डिलीट करने से पहले गोपनीयता नीति पढ़ें। मदद के लिए सहायता पेज देखें।
        </Text>
      </View>
      <TouchableOpacity style={common.dangerButton} onPress={requestDeletion} disabled={busy || status === 'requested' || status === 'processing'}>
        <Text style={common.dangerButtonText}>
          {busy ? 'रुकें…' : status === 'requested' || status === 'processing' ? 'अनुरोध पहले से भेजा गया है' : 'डिलीट अनुरोध भेजें'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 16,
    padding: 16,
  },
  cardTitle: { color: COLORS.navy, fontSize: 16, fontWeight: '700' },
});
