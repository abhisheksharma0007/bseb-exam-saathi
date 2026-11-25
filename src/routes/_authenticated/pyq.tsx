import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app/ui";
import { QuestionBrowser } from "@/components/app/QuestionList";
import { ResourceShelf } from "@/components/app/ResourceLibrary";
export const Route = createFileRoute("/_authenticated/pyq")({
  head: () => ({ meta: [{"title": "पिछले वर्ष के प्रश्न — Bihar Board Exam Saathi"}, {"name": "description", "content": "वर्ष-वार और विषय-वार PYQ"}, {"property": "og:title", "content": "पिछले वर्ष के प्रश्न — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "वर्ष-वार और विषय-वार PYQ"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: () => (
    <div>
      <PageHeader title="पिछले वर्ष के प्रश्न (PYQ)" subtitle="केवल आधिकारिक PYQ और आधिकारिक मॉडल प्रश्न — स्रोत और वर्ष के साथ।" />
      <ResourceShelf kind="past_papers" />
      <QuestionBrowser filter={{ sourceTypes: ["official_pyq", "official_model"] }} />
    </div>
  ),
});
