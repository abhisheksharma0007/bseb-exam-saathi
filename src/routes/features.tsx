import { createFileRoute, Link } from "@tanstack/react-router";
import { PublicLayout } from "@/components/site/PublicLayout";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/features")({
  head: () => ({ meta: [
    { title: "सुविधाएँ — Bihar Board Exam Saathi" }, { name: "description", content: "नोट्स, MCQ इंजन, PYQ, VVI, मॉक टेस्ट, AI Teacher, उत्तर जाँच और स्टडी प्लानर।" },
    { property: "og:title", content: "सुविधाएँ — Bihar Board Exam Saathi" }, { property: "og:description", content: "बोर्ड परीक्षा तैयारी की हर ज़रूरी सुविधा एक जगह।" },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Features,
});

const groups = [
  ["अध्याय-वार पढ़ाई", ["ओवरव्यू और लक्ष्य", "विस्तृत व रिविज़न नोट्स", "सूत्र और परिभाषाएँ", "फ़्लैशकार्ड", "अध्याय टेस्ट"]],
  ["अभ्यास इंजन", ["अध्याय/विषय/मिक्स अभ्यास", "कठिनाई फ़िल्टर", "बुकमार्क", "गलत प्रश्न की रिपोर्ट", "तुरंत व्याख्या"]],
  ["परीक्षा सिम्युलेटर", ["टाइमर और ऑटो-सबमिट", "रिव्यू के लिए मार्क", "विस्तृत रिज़ल्ट", "सर्वर पर स्कोरिंग"]],
  ["AI Teacher", ["हिंदी/हिंग्लिश बातचीत", "फ़ोटो से प्रश्न", "चरण-दर-चरण हल", "उत्तर लेखन मदद", "बोलकर सुनें"]],
  ["प्रगति और प्रेरणा", ["डेली स्ट्रीक और XP", "कमज़ोर अध्याय", "लीडरबोर्ड (छुपाने का विकल्प)", "स्टडी प्लानर व पोमोडोरो"]],
  ["भरोसा", ["हर प्रश्न पर स्रोत लेबल", "आधिकारिक बनाम AI-निर्मित अलग", "सत्यापन के बाद ही प्रकाशन"]],
] as const;

function Features() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-4xl font-extrabold text-navy">सब कुछ जो बोर्ड तैयारी में चाहिए</h1>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {groups.map(([t, items]) => (
            <div key={t} className="rounded-2xl border bg-card p-6 shadow-card">
              <h2 className="text-xl font-bold text-navy">{t}</h2>
              <ul className="mt-3 space-y-1.5 text-sm">{items.map((i) => <li key={i} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 rounded-full bg-saffron" />{i}</li>)}</ul>
            </div>
          ))}
        </div>
        <Button asChild size="lg" variant="saffron" className="mt-10"><Link to="/register">मुफ़्त शुरू करें</Link></Button>
      </div>
    </PublicLayout>
  );
}
