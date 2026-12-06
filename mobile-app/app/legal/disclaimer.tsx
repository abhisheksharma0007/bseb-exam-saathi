// Disclaimer — ported from the website /disclaimer.
import { LegalPage } from '../../src/components/Legal';
import { DISCLAIMER, DISCLAIMER_HI } from '../../src/lib/labels';

export default function Disclaimer() {
  return (
    <LegalPage
      title="अस्वीकरण (Disclaimer)"
      sections={[
        { p: DISCLAIMER },
        { p: DISCLAIMER_HI },
        {
          h: 'सामग्री के बारे में',
          p: 'AI द्वारा दिए गए उत्तर और अंक केवल सांकेतिक हैं, आधिकारिक बोर्ड अंक नहीं। परीक्षा तिथियाँ और परिणाम हमेशा अपने बोर्ड की आधिकारिक वेबसाइट से सत्यापित करें। कोई भी प्रश्न परीक्षा में आने की गारंटी नहीं है।',
        },
        {
          h: 'कॉपीराइट',
          p: 'हम केवल मौलिक, लाइसेंस प्राप्त, सार्वजनिक रूप से अनुमत या अनुमति से दी गई सामग्री प्रकाशित करते हैं। कॉपीराइट शिकायत के लिए सपोर्ट पेज या संपर्क ईमेल से लिखें, हम जाँच कर सामग्री हटा देंगे।',
        },
      ]}
    />
  );
}
