import { createFileRoute } from "@tanstack/react-router";
import { SubjectsGrid } from "@/components/app/SubjectsGrid";
export const Route = createFileRoute("/_authenticated/subjects/")({
  head: () => ({ meta: [{"title": "विषय — Bihar Board Exam Saathi"}, {"name": "description", "content": "आपकी कक्षा के सभी विषय"}, {"property": "og:title", "content": "विषय — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "आपकी कक्षा के सभी विषय"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: () => <SubjectsGrid title="विषय" />,
});
