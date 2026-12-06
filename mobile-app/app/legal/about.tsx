// About — ported from the website /about.
import { LegalPage } from '../../src/components/Legal';
import { DISCLAIMER_HI } from '../../src/lib/labels';

export default function About() {
  return (
    <LegalPage
      title="हमारे बारे में"
      sections={[
        {
          p: 'Exam Saathi CBSE, BSEB और अन्य बोर्ड की कक्षा 10 और 12 के छात्रों के लिए बनाया गया एक स्वतंत्र परीक्षा-तैयारी मंच है। हमारा लक्ष्य है कि बजट स्मार्टफ़ोन और धीमे इंटरनेट पर भी हर छात्र अच्छी तैयारी कर सके।',
        },
        {
          h: 'हमारा वादा',
          p: '• सामग्री पर साफ़ लेबल — आधिकारिक, अभ्यास या AI-निर्मित।\n• कोई झूठा दावा नहीं कि कोई प्रश्न परीक्षा में ज़रूर आएगा।\n• हिंदी-प्रथम, सरल भाषा।',
        },
        { p: DISCLAIMER_HI },
      ]}
    />
  );
}
