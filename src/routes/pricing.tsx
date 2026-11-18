import { createFileRoute, Link } from "@tanstack/react-router";
import { PublicLayout } from "@/components/site/PublicLayout";
import { Button } from "@/components/ui/button";
import { PlansGrid } from "@/components/site/PlansGrid";

export const Route = createFileRoute("/pricing")({
  head: () => ({ meta: [
    { title: "प्लान और कीमत — Bihar Board Exam Saathi" }, { name: "description", content: "फ्री और प्रीमियम प्लान — MCQ, मॉक टेस्ट, AI Teacher और उत्तर जाँच।" },
    { property: "og:title", content: "प्लान और कीमत — Bihar Board Exam Saathi" }, { property: "og:description", content: "फ्री से शुरू करें, ज़रूरत हो तो प्रीमियम लें।" },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Pricing,
});

function Pricing() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-4xl font-extrabold text-navy">सरल प्लान</h1>
        <p className="mt-2 text-muted-foreground">फ्री से शुरू करें। प्रीमियम भुगतान जल्द उपलब्ध होगा।</p>
        <div className="mt-8"><PlansGrid /></div>
        <Button asChild size="lg" variant="saffron" className="mt-8"><Link to="/register">मुफ़्त शुरू करें</Link></Button>
      </div>
    </PublicLayout>
  );
}
