import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, ChevronDown, Flame, Languages, ShieldCheck, Sparkles, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PublicLayout } from "@/components/site/PublicLayout";
import { ICONS3D } from "@/lib/icons3d";
import hero from "@/assets/hero-student.jpg";
import sMath from "@/assets/icons/sub-math.webp";
import sSci from "@/assets/icons/sub-science.webp";
import sSoc from "@/assets/icons/sub-social.webp";
import sHin from "@/assets/icons/sub-hindi.webp";
import sEng from "@/assets/icons/sub-english.webp";
import sSan from "@/assets/icons/sub-sanskrit.webp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bihar Board Exam Saathi — मैट्रिक और इंटर की स्मार्ट तैयारी" },
      { name: "description", content: "BSEB कक्षा 10 और 12 (Science, Arts, Commerce) के लिए अध्याय-वार नोट्स, MCQ, PYQ, मॉक टेस्ट, Exam Mentor और हिंदी में AI Teacher।" },
      { property: "og:title", content: "Bihar Board Exam Saathi — पढ़ो स्मार्ट, बोर्ड में स्कोर करो" },
      { property: "og:description", content: "बिहार बोर्ड छात्रों के लिए हिंदी-प्रथम परीक्षा तैयारी ऐप — AI Teacher, MCQ, PYQ और मॉक टेस्ट।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const subjects = [[sMath, "गणित"], [sSci, "विज्ञान"], [sSoc, "सामाजिक विज्ञान"], [sHin, "हिंदी"], [sEng, "English"], [sSan, "संस्कृत"]] as const;

const features = [
  { img: ICONS3D.ai, t: "AI Teacher", d: "हिंदी, हिंग्लिश या English में डाउट पूछो। सवाल की फ़ोटो खींचो, बोलकर पूछो — स्टेप-बाय-स्टेप हल पाओ।", big: true },
  { img: ICONS3D.mentor, t: "Exam Mentor", d: "आपके असली उत्तरों से कमज़ोर अध्याय पहचान कर बताता है आज क्या पढ़ना है।" },
  { img: ICONS3D.mcq, t: "स्मार्ट MCQ", d: "तुरंत उत्तर, व्याख्या, और गलत सवाल अपने-आप Mistake Notebook में।" },
  { img: ICONS3D.pyq, t: "PYQ बैंक", d: "वर्ष और स्रोत के साथ साफ़ लेबल वाले पिछले वर्षों के प्रश्न।" },
  { img: ICONS3D.mock, t: "मॉक टेस्ट", d: "असली परीक्षा जैसा टाइमर, रिव्यू मार्क और विस्तृत रिज़ल्ट।" },
  { img: ICONS3D.vvi, t: "VVI प्रश्न", d: "परीक्षा से पहले सबसे ज़रूरी प्रश्नों का तेज़ रिविज़न।" },
];

const steps = [
  ["01", "कक्षा चुनो", "कक्षा 10 या 12, स्ट्रीम और माध्यम — बस एक बार।"],
  ["02", "रोज़ अभ्यास करो", "नोट्स पढ़ो, MCQ लगाओ, स्ट्रीक बनाओ।"],
  ["03", "कमज़ोरी सुधारो", "Mentor और रिविज़न सिस्टम गलतियों को दोहराता है।"],
  ["04", "बोर्ड में स्कोर करो", "मॉक टेस्ट से तैयारी परखो, आत्मविश्वास से परीक्षा दो।"],
];

const faqs = [
  ["क्या यह बिहार बोर्ड की आधिकारिक वेबसाइट है?", "नहीं। Bihar Board Exam Saathi एक स्वतंत्र तैयारी मंच है, BSEB या किसी सरकारी संस्था से संबद्ध नहीं है। आधिकारिक सूचना के लिए हमेशा BSEB की वेबसाइट देखें।"],
  ["क्या यह मुफ़्त है?", "हाँ, फ्री प्लान में नोट्स, अभ्यास और रोज़ सीमित AI सवाल मिलते हैं। अतिरिक्त सुविधाओं के लिए प्लान पेज देखें।"],
  ["AI से बने प्रश्न कैसे पहचानें?", "हर प्रश्न पर स्रोत का लेबल होता है। अभ्यास या AI प्रश्नों को कभी आधिकारिक नहीं बताया जाता।"],
  ["क्या हिंदी माध्यम में पढ़ सकते हैं?", "बिल्कुल — पूरा ऐप हिंदी-प्रथम है, English माध्यम भी उपलब्ध है।"],
];

function Home() {
  return (
    <PublicLayout>
      {/* HERO */}
      <section className="lp-hero">
        <div className="lp-grid-bg" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-10 md:grid-cols-[1.1fr_1fr] md:pt-16">
          <div>
            <span className="lp-pill"><span className="lp-dot" /> BSEB मैट्रिक · इंटर 2026-27 की तैयारी</span>
            <h1 className="lp-title mt-5">
              बोर्ड की तैयारी,<br />
              <span className="lp-mark">बिहार के अंदाज़</span> में।
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed opacity-90 md:text-lg">
              नोट्स, MCQ, PYQ, मॉक टेस्ट और 24×7 AI Teacher — कक्षा 10 और 12 (Science, Arts, Commerce) के हर छात्र के लिए, एक ही ऐप में।
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="saffron" className="lp-cta"><Link to="/register">मुफ़्त शुरू करें <ArrowRight className="h-4 w-4" /></Link></Button>
              <Button asChild size="lg" variant="heroOutline"><Link to="/features">सारी सुविधाएँ</Link></Button>
            </div>
            <ul className="mt-8 grid max-w-md grid-cols-2 gap-3 text-sm">
              {[[Languages, "हिंदी + English"], [Flame, "डेली स्ट्रीक व XP"], [WifiOff, "कम नेट में भी"], [ShieldCheck, "स्रोत-लेबल प्रश्न"]].map(([I, t]) => {
                const Icon = I as typeof Flame;
                return <li key={t as string} className="flex items-center gap-2"><span className="lp-tick"><Icon className="h-4 w-4" /></span>{t as string}</li>;
              })}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-sm">
            <div className="lp-orbit" aria-hidden />
            <img src={hero} alt="बिहार की एक छात्रा पढ़ाई करते हुए" width={1024} height={1152} className="lp-photo" />
            <img src={ICONS3D.ai} alt="" width={160} height={160} className="lp-float lp-f1" />
            <img src={ICONS3D.vvi} alt="" width={160} height={160} className="lp-float lp-f2" />
            <div className="lp-card lp-c1">
              <img src={ICONS3D.mcq} alt="" width={160} height={160} className="h-10 w-10" />
              <div><p className="text-[11px] text-muted-foreground">आज का लक्ष्य</p><p className="font-bold text-navy">20 MCQ · 1 अध्याय</p>
                <div className="mt-1.5 h-1.5 w-32 rounded-full bg-muted"><div className="h-1.5 w-3/5 rounded-full bg-leaf" /></div></div>
            </div>
            <div className="lp-card lp-c2">
              <Sparkles className="h-4 w-4 text-saffron" />
              <p className="text-xs font-semibold text-navy">AI: “प्रकाश का परावर्तन ऐसे समझो…”</p>
            </div>
          </div>
        </div>
        <svg className="lp-wave" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden><path d="M0 40 C 240 90 480 0 720 30 S 1200 80 1440 20 V80 H0Z" /></svg>
      </section>

      {/* SUBJECT MARQUEE */}
      <section className="overflow-hidden py-8">
        <div className="lp-marquee">
          {[...subjects, ...subjects].map(([img, n], i) => (
            <span key={i} className="lp-subject" data-c={i % 6}><img src={img} alt="" width={160} height={160} loading="lazy" />{n}</span>
          ))}
        </div>
      </section>

      {/* BENTO FEATURES */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <p className="lp-kicker">क्या-क्या मिलेगा</p>
        <h2 className="lp-h2">एक ऐप। <span className="text-saffron">पूरी तैयारी।</span></h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">कोई जेनेरिक कोर्स नहीं — आपकी कक्षा, स्ट्रीम और माध्यम के हिसाब से, सिर्फ़ आपके काम की चीज़ें।</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <article key={f.t} className={`lp-feature ${f.big ? "lp-feature-big sm:col-span-2 lg:row-span-2 lg:col-span-1" : ""}`} data-c={i % 6}>
              <img src={f.img} alt="" width={160} height={160} loading="lazy" className={f.big ? "h-28 w-28" : "h-16 w-16"} />
              <h3 className={`mt-4 font-display font-extrabold ${f.big ? "text-2xl" : "text-lg"}`}>{f.t}</h3>
              <p className="mt-2 text-sm leading-relaxed opacity-85">{f.d}</p>
              {f.big && <ul className="mt-5 space-y-2 text-sm">{["फ़ोटो से सवाल हल", "आवाज़ से पूछो, सुनो", "उत्तर-पुस्तिका जाँच (सांकेतिक अंक)"].map((x) => <li key={x} className="flex items-center gap-2"><Check className="h-4 w-4" />{x}</li>)}</ul>}
            </article>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="lp-steps">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <p className="lp-kicker text-saffron">4 कदम</p>
          <h2 className="lp-h2 text-navy-foreground">टॉपर बनने का रास्ता</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-4">
            {steps.map(([n, t, d]) => (
              <li key={n} className="lp-step"><span className="lp-step-n">{n}</span><h3 className="mt-3 text-lg font-bold">{t}</h3><p className="mt-1 text-sm opacity-80">{d}</p></li>
            ))}
          </ol>
        </div>
      </section>

      {/* STREAMS */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <p className="lp-kicker">आपकी कक्षा</p>
        <h2 className="lp-h2">हर स्ट्रीम के लिए तैयार</h2>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[["कक्षा 10", "मैट्रिक", ICONS3D.study], ["12 Science", "PCM / PCB", ICONS3D.progress], ["12 Arts", "मानविकी", ICONS3D.paper], ["12 Commerce", "लेखा · व्यवसाय", ICONS3D.mock]].map(([a, b, img], i) => (
            <Link key={a} to="/register" className="lp-stream" data-c={i}>
              <img src={img} alt="" width={160} height={160} loading="lazy" className="h-12 w-12" />
              <p className="mt-3 font-display text-xl font-extrabold">{a}</p>
              <p className="text-sm opacity-85">{b}</p>
              <ArrowRight className="lp-stream-arrow h-5 w-5" />
            </Link>
          ))}
        </div>
      </section>

      {/* TRUST + FAQ */}
      <section className="mx-auto grid max-w-6xl gap-8 px-4 pb-16 md:grid-cols-[1fr_1.3fr]">
        <div className="lp-trust">
          <ShieldCheck className="h-10 w-10 text-leaf" />
          <h2 className="mt-4 text-2xl font-extrabold text-navy">ईमानदार तैयारी, बिना झूठे वादे</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">हर प्रश्न पर स्रोत लिखा होता है। AI या अभ्यास प्रश्नों को कभी "बोर्ड का आधिकारिक" नहीं बताया जाता। आपकी प्रगति सिर्फ़ आपके असली उत्तरों से गिनी जाती है।</p>
        </div>
        <div className="space-y-3">
          {faqs.map(([q, a]) => (
            <details key={q} className="lp-faq group">
              <summary>{q}<ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="lp-final">
          <img src={ICONS3D.vvi} alt="" width={160} height={160} className="lp-final-img" />
          <div className="relative">
            <h2 className="text-3xl font-extrabold md:text-4xl">आज से शुरू करो,<br />बोर्ड में चमको।</h2>
            <p className="mt-2 opacity-90">फ्री अकाउंट — 30 सेकंड में।</p>
            <Button asChild size="lg" variant="saffron" className="lp-cta mt-6"><Link to="/register">अकाउंट बनाएँ <ArrowRight className="h-4 w-4" /></Link></Button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
