import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/PublicLayout";
import { DeleteAccountPanel } from "@/components/app/DeleteAccountPanel";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/delete-account")({
  head: () => ({ meta: [
    { title: "Delete Account — Bihar Board Exam Saathi" },
    { name: "description", content: "Bihar Board Exam Saathi का अकाउंट और उससे जुड़ा छात्र डेटा हटाने का अनुरोध करें।" },
    { property: "og:title", content: "Delete Account — Bihar Board Exam Saathi" },
    { property: "og:description", content: "अकाउंट और पढ़ाई का डेटा हटाने का सुरक्षित अनुरोध।" },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }), component: DeleteAccount,
});

function DeleteAccount() {
  const { user, loading } = useAuth();
  return <LegalPage title="अकाउंट और डेटा हटाएँ">
    <p>Bihar Board Exam Saathi का अकाउंट हटाने के लिए इसी पेज या Profile में अनुरोध भेजें। पहचान की सुरक्षा के लिए अपने अकाउंट में लॉगिन करना ज़रूरी है। ऐप को दोबारा इंस्टॉल करना ज़रूरी नहीं है।</p>
    <h2>क्या हटेगा?</h2>
    <ul><li>लॉगिन अकाउंट, ईमेल, नाम, मोबाइल और पढ़ाई की पसंद</li><li>MCQ उत्तर, टेस्ट के उत्तर/नतीजे, XP, streak, प्रगति, bookmarks, गलतियाँ और revision</li><li>AI बातचीत, उपयोग के रिकॉर्ड, आपके reports और support tickets</li><li>इस सेवा में आपके अकाउंट के नाम पर अपलोड की गई फ़ाइलें और plan संबंधी रिकॉर्ड</li></ul>
    <p>टीम अनुरोध की जाँच करके हटाने की प्रक्रिया चलाती है। प्रक्रिया शुरू होने पर अकाउंट बंद हो जाता है। किसी चरण में समस्या आए तो अनुरोध बाकी रहता है और टीम दोबारा पूरा करती है। अभी कोई निश्चित completion अवधि घोषित नहीं है। पूरा होने पर अकाउंट और डेटा वापस नहीं मिलेगा।</p>
    <p>दूसरे छात्रों की सामग्री नहीं हटेगी। Staff अकाउंट के लिए पहले जिम्मेदारी हस्तांतरण ज़रूरी है। AI प्रदाता के स्वतंत्र रिकॉर्ड और पहले से बने सुरक्षा backups उनकी अपनी retention प्रक्रिया के अनुसार समाप्त होते हैं; इस सेवा से बाहर के भुगतान रिकॉर्ड यहाँ से नहीं हटाए जा सकते।</p>
    <div className="not-prose my-6 border-y py-6">{loading ? <p role="status">अकाउंट की स्थिति देख रहे हैं…</p> : user ? <DeleteAccountPanel /> : <Button asChild><Link to="/login">लॉगिन करके अनुरोध भेजें</Link></Button>}</div>
    <p>लॉगिन नहीं हो रहा? <Link to="/forgot-password" className="text-primary underline">पासवर्ड रीसेट करें</Link>। सहायता के लिए <Link to="/contact" className="text-primary underline">Contact</Link> देखें।</p>
  </LegalPage>;
}