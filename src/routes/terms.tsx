import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/PublicLayout";
import { DISCLAIMER, DISCLAIMER_HI } from "@/lib/labels";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [
    { title: "नियम और शर्तें (Terms) — Bihar Board Exam Saathi" }, { name: "description", content: "Bihar Board Exam Saathi के उपयोग के नियम और शर्तें।" },
    { property: "og:title", content: "नियम और शर्तें (Terms) — Bihar Board Exam Saathi" }, { property: "og:description", content: "Bihar Board Exam Saathi के उपयोग के नियम और शर्तें।" },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: () => (
    <LegalPage title="नियम और शर्तें (Terms)">
      <ul><li>यह मंच केवल शैक्षिक तैयारी के लिए है।</li><li>एक अकाउंट एक ही छात्र के लिए है; अकाउंट साझा न करें।</li><li>लीडरबोर्ड या टेस्ट में धोखाधड़ी करने पर अकाउंट निलंबित हो सकता है।</li><li>AI के उत्तर गलत हो सकते हैं; महत्वपूर्ण बातें पाठ्यपुस्तक से जाँचें।</li><li>भुगतान केवल तभी सफल माना जाएगा जब हमारा सर्वर भुगतान गेटवे से पुष्टि कर ले।</li></ul>
      <p className="text-sm text-muted-foreground">{DISCLAIMER}</p>
      <h2>AI और सामग्री की सुरक्षा</h2><p>AI उत्तर और दिए गए अंक केवल सांकेतिक हैं। Verified material से महत्वपूर्ण जानकारी जाँचें। गलत या असुरक्षित AI उत्तर पर Report answer और Notes/MCQ पर रिपोर्ट भेजें; टीम समीक्षा करेगी। हिंसा, शोषण, घृणा, व्यक्तिगत जानकारी का दुरुपयोग और परीक्षा में धोखाधड़ी के लिए सेवा का उपयोग न करें।</p>
      <h2>अकाउंट हटाना</h2><p>Profile या public Delete Account पेज से अपने अकाउंट के deletion का अनुरोध किया जा सकता है। टीम जाँच के बाद स्थायी प्रक्रिया चलाती है। किसी और का अकाउंट हटाने का अनुरोध न करें।</p>
    </LegalPage>
  ),
});
