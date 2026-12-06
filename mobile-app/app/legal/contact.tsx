// Contact — ported from the website /contact.
import { Linking, Text, TouchableOpacity } from 'react-native';
import { LegalPage } from '../../src/components/Legal';
import { SUPPORT_EMAIL } from '../../src/lib/labels';
import { COLORS } from '../../src/lib/theme';

export default function Contact() {
  return (
    <LegalPage
      title="संपर्क करें"
      sections={[
        {
          p: 'सवाल, सुझाव, सामग्री में गलती या कॉपीराइट शिकायत — हमें बताएँ।',
        },
        {
          p: `ईमेल: ${SUPPORT_EMAIL} (यह ईमेल अभी वेरिफ़ाई नहीं है — Play Store रिलीज़ से पहले वेरिफ़ाई किया हुआ सपोर्ट ईमेल देना होगा।)`,
        },
        {
          p: 'लॉगिन किए हुए छात्र Support पेज से टिकट भी बना सकते हैं और उसका जवाब ऐप में देख सकते हैं।',
        },
      ]}
    />
  );
}

// Keep the mailto affordance available via the shared footer link style.
export function ContactEmailLink() {
  return (
    <TouchableOpacity onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}>
      <Text style={{ color: COLORS.primary, fontWeight: '700' }}>{SUPPORT_EMAIL}</Text>
    </TouchableOpacity>
  );
}
