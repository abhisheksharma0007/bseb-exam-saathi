import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Brain, ClipboardCheck, FileText, Flame, GraduationCap, ListChecks, Sparkles as Star, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PublicLayout } from "@/components/site/PublicLayout";
import hero from "@/assets/hero-student.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bihar Board Exam Saathi — मैट्रिक और इंटर की स्मार्ट तैयारी" },
      { name: "description", content: "BSEB कक्षा 10 और 12 (Science, Arts, Commerce) के लिए अध्याय-वार नोट्स, MCQ, PYQ, मॉक टेस्ट और हिंदी में AI Teacher।" },
      { property: "og:title", content: "Bihar Board Exam Saathi — पढ़ो स्मार्ट, बोर्ड में स्कोर करो" },
      { property: "og:description", content: "बिहार बोर्ड छात्रों के लिए हिंदी-प्रथम परीक्षा तैयारी मंच।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const features = [
  { icon: BookOpen, t: "अध्याय-वार नोट्स", d: "विस्तृत नोट्स, रिविज़न नोट्स, सूत्र और परिभाषाएँ" },
  { icon: ListChecks, t: "MCQ अभ्यास", d: "तुरंत उत्तर, व्याख्या और गलत प्रश्नों का दोहराव" },
  { icon: FileText, t: "PYQ और VVI", d: "स्रोत और वर्ष के साथ साफ़ लेबल वाले प्रश्न" },
  { icon: ClipboardCheck, t: "मॉक टेस्ट", d: "टाइमर, रिव्यू मार्क और विस्तृत रिज़ल्ट" },
  { icon: Brain, t: "AI Teacher", d: "हिंदी/हिंग्लिश में डाउट पूछें, फ़ोटो से सवाल हल करें" },
  { icon: Target, t: "स्टडी प्लानर", d: "रोज़ के लक्ष्य, कमज़ोर अध्याय और पोमोडोरो" },
];

function Home() {
  return (
    <PublicLayout>
      <section className="bg-hero text-navy-foreground">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-navy-foreground/10 px-3 py-1 text-xs font-semibold">
              <GraduationCap className="h-4 w-4 text-saffron" /> BSEB कक्षा 10 · कक्षा 12
            </span>
            <h1 className="mt-4 text-4xl font-extrabold md:text-6xl">
              पढ़ो स्मार्ट.<br />प्रैक्टिस डेली.<br /><span className="text-saffron">बोर्ड में स्कोर करो.</span>
            </h1>
            <p className="mt-5 max-w-md text-base opacity-85">
              बिहार बोर्ड मैट्रिक और इंटर (Science, Arts, Commerce) के लिए एक जगह — नोट्स, MCQ, मॉक टेस्ट और आपका अपना AI Teacher।
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="saffron"><Link to="/register">मुफ़्त शुरू करें</Link></Button>
              <Button asChild size="lg" variant="heroOutline"><Link to="/features">सुविधाएँ देखें</Link></Button>
            </div>
            <div className="mt-8 flex gap-6 text-sm opacity-80">
              <span className="flex items-center gap-1"><Flame className="h-4 w-4 text-saffron" /> डेली स्ट्रीक</span>
              <span className="flex items-center gap-1"><Star className="h-4 w-4 text-saffron" /> हिंदी + English</span>
            </div>
          </div>
          <div className="relative">
            <img src={hero} alt="बिहार की एक छात्रा पढ़ाई करते हुए" width={1024} height={1152} className="aspect-[4/4.2] w-full rounded-3xl object-cover shadow-lift" />
            <div className="absolute -bottom-5 left-4 rounded-2xl bg-card p-4 text-card-foreground shadow-lift">
              <p className="text-xs text-muted-foreground">आज का लक्ष्य</p>
              <p className="font-display text-lg font-bold text-navy">20 MCQ · 1 अध्याय</p>
              <div className="mt-2 h-2 w-40 rounded-full bg-muted"><div className="h-2 w-3/5 rounded-full bg-leaf" /></div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-bold text-navy">बिहार बोर्ड के लिए ही बना है</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">कोई जेनेरिक कोर्स नहीं — कक्षा, स्ट्रीम और माध्यम के हिसाब से सिर्फ़ आपके काम की सामग्री।</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.t} className="rounded-2xl border bg-card p-5 shadow-card">
              <f.icon className="h-6 w-6 text-primary" />
              <h3 className="mt-3 text-lg font-bold">{f.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <div className="grid gap-4 md:grid-cols-4">
          {[["कक्षा 10", "मैट्रिक"], ["12 Science", "PCM / PCB"], ["12 Arts", "मानविकी"], ["12 Commerce", "लेखा · व्यवसाय"]].map(([a, b]) => (
            <div key={a} className="rounded-2xl bg-primary-soft p-5">
              <p className="font-display text-2xl font-bold text-navy">{a}</p>
              <p className="text-sm text-muted-foreground">{b}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 rounded-3xl bg-navy p-8 text-navy-foreground md:flex md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold">आज से तैयारी शुरू करें</h2>
            <p className="mt-1 opacity-80">फ्री प्लान में नोट्स, अभ्यास और रोज़ AI सवाल।</p>
          </div>
          <Button asChild size="lg" variant="saffron" className="mt-4 md:mt-0"><Link to="/register">अकाउंट बनाएँ</Link></Button>
        </div>
      </section>
    </PublicLayout>
  );
}
