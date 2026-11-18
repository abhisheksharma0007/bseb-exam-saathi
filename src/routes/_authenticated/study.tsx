import { createFileRoute } from "@tanstack/react-router";
import { SubjectsGrid } from "@/components/app/SubjectsGrid";
export const Route = createFileRoute("/_authenticated/study")({
  head: () => ({ meta: [{ title: "अध्ययन सामग्री — Bihar Board Exam Saathi" }, { name: "description", content: "आपकी कक्षा के विषय और अध्याय" }] }),
  component: () => <SubjectsGrid />,
});
