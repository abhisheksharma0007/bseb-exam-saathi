import { createFileRoute } from "@tanstack/react-router";
import { SubjectsGrid } from "@/components/app/SubjectsGrid";
export const Route = createFileRoute("/_authenticated/subjects/")({
  head: () => ({ meta: [{ title: "विषय — Bihar Board Exam Saathi" }, { name: "description", content: "आपकी कक्षा के सभी विषय" }] }),
  component: () => <SubjectsGrid title="विषय" />,
});
