import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/PublicLayout";
import { DISCLAIMER, DISCLAIMER_HI } from "@/lib/labels";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({ meta: [
    { title: "गोपनीयता नीति (Privacy Policy) — Bihar Board Exam Saathi" }, { name: "description", content: "Bihar Board Exam Saathi आपकी जानकारी कैसे इकट्ठा, उपयोग और सुरक्षित करता है।" },
    { property: "og:title", content: "गोपनीयता नीति (Privacy Policy) — Bihar Board Exam Saathi" }, { property: "og:description", content: "Bihar Board Exam Saathi आपकी जानकारी कैसे इकट्ठा, उपयोग और सुरक्षित करता है।" },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: () => (
    <LegalPage title="गोपनीयता नीति (Privacy Policy)">
      <p>यह नीति Bihar Board Exam Saathi की वर्तमान वेबसाइट और इसी सेवा से जुड़ने वाले student accounts पर लागू है। Native Android app अभी जारी नहीं हुआ है; उसके अंतिम device permissions और SDK disclosures रिलीज़ से पहले जोड़े जाएँगे।</p>
      <h2>अकाउंट और पढ़ाई का डेटा</h2><p>हम नाम, ईमेल, वैकल्पिक मोबाइल नंबर, कक्षा, stream, medium, session, आपकी पढ़ाई की पसंद, MCQ उत्तर, टेस्ट, प्रगति, bookmarks, revision, AI बातचीत, reports, support requests और plan status रखते हैं। इसका उपयोग login, सही सामग्री, प्रगति, limits और सहायता के लिए होता है। यह डेटा Lovable Cloud पर रखा जाता है। पासवर्ड सादे पाठ में नहीं रखे जाते। अधिकृत staff support, moderation और account administration के लिए ज़रूरी डेटा देख सकते हैं।</p>
      <h2>Login और device storage</h2><p>ईमेल/password login उपलब्ध है। Google login चुनने पर Google और Lovable sign-in service से पहचान की पुष्टि होती है। वेबसाइट आपके browser में session token और cached पढ़ाई संबंधी preferences रखती है ताकि login जारी रहे। लॉगआउट पर app का user-specific cache साफ़ होता है। Google Fonts से font files आने पर Google को network request मिलती है।</p>
      <h2>AI, फ़ोटो और आवाज़</h2><p>आपके सवाल, बातचीत का चुना हुआ हिस्सा, भेजी गई image/PDF और ज़रूरी study context Lovable AI Gateway के माध्यम से configured AI provider को भेजे जाते हैं। उत्तर और usage/error records सेवा में रखे जाते हैं। AI provider की स्वतंत्र retention उसकी नीति पर निर्भर है। संवेदनशील व्यक्तिगत जानकारी, पहचान पत्र या पासवर्ड न भेजें। फ़ोटो तभी पढ़ी जाती है जब आप उसे चुनते हैं। आवाज़ पहचान आपके browser/device की speech service पर निर्भर है; आवाज़ उस सेवा को भेजी जा सकती है। बोलकर पढ़ना device/browser की speech synthesis service उपयोग करता है।</p>
      <h2>Reports, leaderboard और भुगतान</h2><p>Report भेजने पर content reference, reason और AI answer का दिया गया अंश staff review के लिए रखा जाता है। Leaderboard में सार्वजनिक profile का नाम/आद्याक्षर और XP दिख सकता है; Profile से visibility बंद की जा सकती है। वेबसाइट पर अभी online checkout जुड़ा नहीं है; plan और subscription records सेवा में रखे जाते हैं।</p>
      <h2>वेबसाइट का visitor counting</h2><p>इस वेबसाइट पर page visits, time on page, page speed, errors और buttons/links के clicks सभी visitors के लिए दर्ज होते हैं। कोई consent banner वर्तमान में जुड़ा नहीं है। Lovable की analytics cookies का उपयोग नहीं करती, device में कुछ नहीं रखती, IP addresses नहीं रखती और visitors की पहचान नहीं करती। यह केवल analytics के लिए है; ऊपर बताया login storage अलग है।</p>
      <p>यह pages visited, visitors कहाँ से आए, country, browser, operating system, device type, visit duration, page loading speed, errors और clicks दर्ज करती है। Detailed data 90 दिनों और daily summaries एक साल तक रहते हैं। Lovable collects this data for us. <a href="https://lovable.dev/privacy" target="_blank" rel="noreferrer" className="text-primary underline">Lovable's privacy policy</a> explains how it handles it.</p>
      <h2>बच्चे और सुरक्षित उपयोग</h2><p>यह Class 10/12 की पढ़ाई के लिए है और छात्र नाबालिग हो सकते हैं। अपनी परिस्थिति में आवश्यक हो तो अभिभावक की अनुमति और सहायता लें। AI official शिक्षक/board का विकल्प नहीं है। असुरक्षित उत्तर को Report answer से बताएँ। Target audience और लागू privacy नियमों की अंतिम समीक्षा संचालक को अपने क्षेत्र के जानकार से करानी चाहिए।</p>
      <h2>डेटा हटाना और retention</h2><p>Student data अकाउंट सक्रिय रहने तक सेवा के लिए रखा जाता है। <Link to="/delete-account" className="text-primary underline">Delete Account</Link> या Profile से अपने अकाउंट और जुड़े डेटा को हटाने का अनुरोध भेजें। Processing शुरू होने पर अकाउंट बंद किया जाता है; सफल completion पर service के student records, owned uploads और login हटते हैं। असफल प्रक्रिया का request retry के लिए बाकी रहता है। कोई निश्चित processing अवधि अभी घोषित नहीं है। Service के बाहर AI provider records, security backups या स्वतंत्र payment records की retention अलग हो सकती है।</p>
      <h2>संपर्क</h2><p><Link to="/contact" className="text-primary underline">Contact</Link> देखें या login करके <Link to="/support" className="text-primary underline">Support</Link> ticket भेजें।</p>
    </LegalPage>
  ),
});
