import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { LegalPage } from "@/components/site/PublicLayout";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [
    { title: "संपर्क करें — Bihar Board Exam Saathi" }, { name: "description", content: "Bihar Board Exam Saathi टीम से संपर्क करें — सवाल, सुझाव या सामग्री सुधार।" },
    { property: "og:title", content: "संपर्क करें — Bihar Board Exam Saathi" }, { property: "og:description", content: "सवाल, सुझाव या सामग्री सुधार के लिए हमसे जुड़ें।" },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: () => (
    <LegalPage title="संपर्क करें">
      <p>सवाल, सुझाव, सामग्री में गलती या कॉपीराइट शिकायत — हमें बताएँ।</p>
      <p className="flex items-center gap-2"><Mail className="h-5 w-5 text-primary" /> <a className="text-primary underline" href="mailto:support@biharboardmaster.in">support@biharboardmaster.in</a></p>
      <p>लॉगिन किए हुए छात्र <Link to="/support" className="text-primary underline">सपोर्ट पेज</Link> से टिकट भी बना सकते हैं और उसका जवाब ऐप में देख सकते हैं।</p>
    </LegalPage>
  ),
});
