import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app/ui";
import { QuestionBrowser } from "@/components/app/QuestionList";
export const Route = createFileRoute("/_authenticated/vvi")({
  head: () => ({ meta: [{"title": "VVI प्रश्न — Bihar Board Exam Saathi"}, {"name": "description", "content": "महत्वपूर्ण प्रश्न और लास्ट-मिनट रिविज़न"}, {"property": "og:title", "content": "VVI प्रश्न — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "महत्वपूर्ण प्रश्न और लास्ट-मिनट रिविज़न"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: () => (
    <div>
      <PageHeader title="VVI प्रश्न" subtitle="महत्वपूर्ण प्रश्न अभ्यास के लिए हैं — किसी भी प्रश्न के परीक्षा में आने की गारंटी नहीं है।" />
      <QuestionBrowser filter={{ vvi: true }} />
    </div>
  ),
});
