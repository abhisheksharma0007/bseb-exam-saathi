import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, ChevronDown, Flame, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PublicLayout } from "@/components/site/PublicLayout";
import { ICONS3D } from "@/lib/icons3d";
import sMath from "@/assets/icons/sub-math.webp";
import sSci from "@/assets/icons/sub-science.webp";
import sSoc from "@/assets/icons/sub-social.webp";
import sHin from "@/assets/icons/sub-hindi.webp";
import sEng from "@/assets/icons/sub-english.webp";
import sSan from "@/assets/icons/sub-sanskrit.webp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bihar Board Exam Saathi — CBSE और BSEB 10वीं–12वीं की तैयारी" },
      { name: "description", content: "CBSE, BSEB और अन्य बोर्ड की कक्षा 10 और 12 (Science, Arts, Commerce) के लिए अध्याय-वार नोट्स, MCQ, PYQ, मॉक टेस्ट, Exam Mentor और हिंदी में AI Teacher।" },
      { property: "og:title", content: "Bihar Board Exam Saathi — पढ़ो स्मार्ट, बोर्ड में स्कोर करो" },
      { property: "og:description", content: "भारत के बोर्ड छात्रों के लिए हिंदी-प्रथम परीक्षा तैयारी ऐप — AI Teacher, MCQ, PYQ और मॉक टेस्ट।" },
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
  ["01", "बोर्ड और कक्षा चुनो", "अपना बोर्ड, कक्षा 10 या 12, स्ट्रीम और माध्यम।"],
  ["02", "रोज़ अभ्यास करो", "नोट्स पढ़ो, MCQ लगाओ, स्ट्रीक बनाओ।"],
  ["03", "कमज़ोरी सुधारो", "Mentor और रिविज़न सिस्टम गलतियों को दोहराता है।"],
  ["04", "बोर्ड में स्कोर करो", "मॉक टेस्ट से तैयारी परखो, आत्मविश्वास से परीक्षा दो।"],
];

const faqs = [
  ["क्या यह किसी बोर्ड की आधिकारिक वेबसाइट है?", "नहीं। Bihar Board Exam Saathi एक स्वतंत्र तैयारी मंच है, CBSE, BSEB, किसी अन्य बोर्ड या सरकारी संस्था से संबद्ध नहीं है। आधिकारिक सूचना के लिए अपने बोर्ड की वेबसाइट देखें।"],
  ["क्या यह मुफ़्त है?", "हाँ, फ्री प्लान में नोट्स, अभ्यास और रोज़ सीमित AI सवाल मिलते हैं। अतिरिक्त सुविधाओं के लिए प्लान पेज देखें।"],
  ["AI से बने प्रश्न कैसे पहचानें?", "हर प्रश्न पर स्रोत का लेबल होता है। अभ्यास या AI प्रश्नों को कभी आधिकारिक नहीं बताया जाता।"],
  ["क्या हिंदी माध्यम में पढ़ सकते हैं?", "बिल्कुल — पूरा ऐप हिंदी-प्रथम है, English माध्यम भी उपलब्ध है।"],
];

function Home() {
  return (
    <PublicLayout>
      {/* HERO */}
      <section className="hx">
        <div className="hx-ruled" aria-hidden />
        <div className="hx-ticker" aria-hidden>
          <div className="hx-ticker-track">
            {Array.from({ length: 2 }).map((_, k) => (
              <span key={k}>CBSE · BSEB · कक्षा 10 · 12 Science · 12 Arts · 12 Commerce · नोट्स · MCQ · PYQ · VVI · मॉक टेस्ट · AI Teacher · Exam Mentor · हिंदी + English ·&nbsp;</span>
            ))}
          </div>
        </div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-8 md:grid-cols-[1.15fr_1fr] md:pt-14">
          <div>
            <span className="hx-stamp">CBSE + BSEB · कक्षा 10 &amp; 12</span>
            <h1 className="hx-title mt-5">
              रट्टा नहीं,<br />
              <span className="hx-under">सही तैयारी</span>
              <svg viewBox="0 0 300 20" className="hx-scribble" aria-hidden><path d="M4 14 C 70 2, 150 2, 296 10" /></svg>
              <span className="hx-title-sm">आपके बोर्ड के लिए।</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">
              अध्याय-वार नोट्स, असली PYQ, मॉक टेस्ट और आपका अपना <b className="text-navy">AI Teacher</b> — जो आपकी गलतियों से सीखकर बताता है कि आज क्या पढ़ना है।
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/register" className="hx-btn">मुफ़्त शुरू करें <ArrowRight className="h-5 w-5" /></Link>
              <Link to="/features" className="hx-btn-ghost">सारी सुविधाएँ</Link>
            </div>
            <div className="mt-8 grid max-w-md grid-cols-3 gap-2">
              {[["4", "स्ट्रीम"], ["3", "भाषा मोड"], ["24×7", "AI डाउट"]].map(([n, l]) => (
                <div key={l} className="hx-fact"><p className="hx-fact-n">{n}</p><p className="text-xs font-semibold text-muted-foreground">{l}</p></div>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[320px]">
            <div className="hx-blob" aria-hidden />
            <div className="hx-phone" aria-label="ऐप की झलक">
              <div className="hx-notch" />
              <div className="hx-screen">
                <div className="hx-scr-head">
                  <div><p className="text-[10px] opacity-80">नमस्ते 👋</p><p className="text-sm font-extrabold">आज का प्लान तैयार है</p></div>
                  <span className="hx-streak"><Flame className="h-3.5 w-3.5" />7</span>
                </div>
                <div className="hx-goal">
                  <div className="flex items-center justify-between text-[11px] font-bold text-navy"><span>आज का लक्ष्य</span><span>12/20 MCQ</span></div>
                  <div className="mt-1.5 h-2 rounded-full bg-muted"><div className="hx-goal-bar" /></div>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[[ICONS3D.study, "पढ़ाई"], [ICONS3D.mcq, "MCQ"], [ICONS3D.pyq, "PYQ"], [ICONS3D.ai, "AI"]].map(([img, l], i) => (
                    <div key={l} className="hx-tile" data-c={i}><img src={img} alt="" width={160} height={160} /><span>{l}</span></div>
                  ))}
                </div>
                <div className="hx-chat">
                  <img src={ICONS3D.ai} alt="" width={160} height={160} className="h-7 w-7 shrink-0" />
                  <p>न्यूटन का दूसरा नियम: <b>F = m × a</b>। उदाहरण से समझो…</p>
                </div>
                <div className="hx-weak"><span>कमज़ोर अध्याय</span><b>प्रकाश · 42%</b></div>
              </div>
            </div>
            <img src={ICONS3D.vvi} alt="" width={160} height={160} className="hx-sticker hx-s1" />
            <img src={ICONS3D.mentor} alt="" width={160} height={160} className="hx-sticker hx-s2" />
            <div className="hx-badge"><ShieldCheck className="h-4 w-4 text-leaf" /> स्रोत-लेबल प्रश्न</div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl border-b px-4 py-8">
        <p className="lp-kicker">अपना बोर्ड चुनें</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {["CBSE", "BSEB", "CISCE", "NIOS", "State Boards"].map((b) => <Button key={b} asChild variant="outline" size="lg"><Link to="/register">{b} <ArrowRight className="h-4 w-4" /></Link></Button>)}
        </div>
        <p className="mt-4 text-sm text-muted-foreground">सामग्री की उपलब्धता बोर्ड और कक्षा के अनुसार अलग है। केवल प्रकाशित, स्रोत-लेबल वाली सामग्री दिखाई जाती है।</p>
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
        <p className="mt-3 max-w-2xl text-muted-foreground">कोई जेनेरिक कोर्स नहीं — आपके बोर्ड, कक्षा, स्ट्रीम और माध्यम के हिसाब से, सिर्फ़ आपके काम की चीज़ें।</p>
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
