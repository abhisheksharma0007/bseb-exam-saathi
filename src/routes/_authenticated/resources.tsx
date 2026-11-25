import { createFileRoute, Link } from "@tanstack/react-router";
import { ResourceLibrary } from "@/components/app/ResourceLibrary";
import { PageHeader } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { RESOURCE_KINDS } from "@/lib/resources";

export const Route = createFileRoute("/_authenticated/resources")({
  validateSearch: (s: Record<string, unknown>): { subject?: string; kind?: string } => ({ ...(typeof s.subject === "string" ? { subject: s.subject } : {}), ...(typeof s.kind === "string" && s.kind in RESOURCE_KINDS ? { kind: s.kind } : {}) }),
  head: () => ({ meta: [{ title: "स्रोत लाइब्रेरी — Bihar Board Exam Saathi" }, { name: "description", content: "CBSE और आपके बोर्ड के स्रोत-सहित पाठ्यक्रम, सैंपल पेपर, अंकन योजनाएँ और सार्वजनिक वीडियो क्लास।" }, { property: "og:title", content: "स्रोत लाइब्रेरी — Bihar Board Exam Saathi" }, { property: "og:description", content: "बोर्ड, कक्षा, विषय और सत्र के अनुसार स्रोत-सहित अध्ययन सामग्री।" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Resources,
});

function Resources() {
  const { profile } = useAuth();
  const search = Route.useSearch();
  return <div><PageHeader title="स्रोत लाइब्रेरी" subtitle={`${profile?.board_code ?? "BSEB"} · कक्षा ${profile?.class_level ?? "—"} · स्रोत-सहित पढ़ाई`} action={<Button asChild variant="outline" size="sm"><Link to="/profile">बोर्ड / कक्षा बदलें</Link></Button>} /><ResourceLibrary key={`${profile?.board_code}:${profile?.class_level}:${profile?.stream}:${profile?.session_label}:${search.subject}:${search.kind}`} initialSubject={search.subject} initialKind={search.kind} /></div>;
}