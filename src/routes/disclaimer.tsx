import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/PublicLayout";
import { DISCLAIMER, DISCLAIMER_HI } from "@/lib/labels";

export const Route = createFileRoute("/disclaimer")({
  head: () => ({ meta: [
    { title: "अस्वीकरण (Disclaimer) — Bihar Board Exam Saathi" }, { name: "description", content: "Bihar Board Exam Saathi CBSE, BSEB, किसी अन्य बोर्ड या सरकार से संबद्ध नहीं है।" },
    { property: "og:title", content: "अस्वीकरण (Disclaimer) — Bihar Board Exam Saathi" }, { property: "og:description", content: "Bihar Board Exam Saathi CBSE, BSEB, किसी अन्य बोर्ड या सरकार से संबद्ध नहीं है।" },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: () => (
    <LegalPage title="अस्वीकरण (Disclaimer)">
      <p><strong>{DISCLAIMER}</strong></p>
      <p>{DISCLAIMER_HI}</p>
      <h2>सामग्री के बारे में</h2>
      <p>AI द्वारा दिए गए उत्तर और अंक केवल सांकेतिक हैं, आधिकारिक बोर्ड अंक नहीं। परीक्षा तिथियाँ और परिणाम हमेशा अपने बोर्ड की आधिकारिक वेबसाइट से सत्यापित करें। कोई भी प्रश्न परीक्षा में आने की गारंटी नहीं है।</p>
      <h2>कॉपीराइट</h2>
      <p>हम केवल मौलिक, लाइसेंस प्राप्त, सार्वजनिक रूप से अनुमत या अनुमति से दी गई सामग्री प्रकाशित करते हैं। कॉपीराइट शिकायत के लिए सपोर्ट पेज या संपर्क ईमेल से लिखें, हम जाँच कर सामग्री हटा देंगे।</p>
    </LegalPage>
  ),
});
