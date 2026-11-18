import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/PublicLayout";
import { DISCLAIMER, DISCLAIMER_HI } from "@/lib/labels";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({ meta: [
    { title: "गोपनीयता नीति (Privacy Policy) — Bihar Board Exam Saathi" }, { name: "description", content: "Bihar Board Exam Saathi आपकी जानकारी कैसे इकट्ठा, उपयोग और सुरक्षित करता है।" },
    { property: "og:title", content: "गोपनीयता नीति (Privacy Policy) — Bihar Board Exam Saathi" }, { property: "og:description", content: "Bihar Board Exam Saathi आपकी जानकारी कैसे इकट्ठा, उपयोग और सुरक्षित करता है।" },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: () => (
    <LegalPage title="गोपनीयता नीति (Privacy Policy)">
      <p>हम केवल वही जानकारी लेते हैं जो सेवा के लिए ज़रूरी है: नाम, ईमेल, वैकल्पिक मोबाइल नंबर, कक्षा, स्ट्रीम, माध्यम और आपकी पढ़ाई की प्रगति।</p>
      <h2>उपयोग</h2><ul><li>आपके लिए सही सामग्री दिखाना</li><li>प्रगति और रिपोर्ट बनाना</li><li>AI Teacher के उत्तर देना (आपके सवाल AI सेवा को भेजे जाते हैं)</li></ul>
      <h2>सुरक्षा</h2><p>पासवर्ड कभी सादे रूप में स्टोर नहीं होते। हर छात्र केवल अपना डेटा देख सकता है। लीडरबोर्ड पर केवल पहला नाम और आद्याक्षर दिखता है, और आप इसे प्रोफ़ाइल से छुपा सकते हैं।</p>
      <h2>डेटा हटाना</h2><p>प्रोफ़ाइल → “अकाउंट हटाने का अनुरोध” से आप अपना अकाउंट और डेटा हटाने का अनुरोध कर सकते हैं। हम 30 दिनों के भीतर इसे पूरा करते हैं।</p>
    </LegalPage>
  ),
});
