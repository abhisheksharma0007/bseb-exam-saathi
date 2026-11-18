import { createFileRoute } from "@tanstack/react-router";
import { SubjectsGrid } from "@/components/app/SubjectsGrid";
export const Route = createFileRoute("/_authenticated/study")({
  head: () => ({ meta: [{"title": "अध्ययन सामग्री — Bihar Board Exam Saathi"}, {"name": "description", "content": "आपकी कक्षा के विषय और अध्याय"}, {"property": "og:title", "content": "अध्ययन सामग्री — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "आपकी कक्षा के विषय और अध्याय"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: () => <SubjectsGrid />,
});
