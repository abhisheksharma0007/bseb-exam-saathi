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
    </LegalPage>
  ),
});
