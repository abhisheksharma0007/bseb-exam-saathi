// Privacy Policy — ported from the website /privacy-policy (same
// sections and wording). One factual adaptation: the app keeps the
// session token in encrypted on-device storage (SecureStore), not in a
// browser; the website's Lovable Cloud hosting note is kept as-is
// because the backend still runs there / on the VPS gateway.
import { LegalPage } from '../../src/components/Legal';

export default function Privacy() {
  return (
    <LegalPage
      title="गोपनीयता नीति (Privacy Policy)"
      sections={[
        {
          p: 'यह नीति Exam Saathi की वेबसाइट और इसी सेवा से जुड़ने वाले student accounts पर लागू है। ऐप में session token डिवाइस के सुरक्षित स्टोरेज (SecureStore) में रखा जाता है।',
        },
        {
          h: 'अकाउंट और पढ़ाई का डेटा',
          p: 'हम नाम, ईमेल, वैकल्पिक मोबाइल नंबर, कक्षा, stream, medium, session, आपकी पढ़ाई की पसंद, MCQ उत्तर, टेस्ट, प्रगति, bookmarks, revision, AI बातचीत, reports, support requests और plan status रखते हैं। इसका उपयोग login, सही सामग्री, प्रगति, limits और सहायता के लिए होता है। यह डेटा Lovable Cloud पर रखा जाता है। पासवर्ड सादे पाठ में नहीं रखे जाते। अधिकृत staff support, moderation और account administration के लिए ज़रूरी डेटा देख सकते हैं।',
        },
        {
          h: 'Login और device storage',
          p: 'ईमेल/password login उपलब्ध है। ऐप आपके डिवाइस में session token और cached पढ़ाई संबंधी preferences रखता है ताकि login जारी रहे। लॉगआउट पर ऐप का user-specific cache साफ़ होता है।',
        },
        {
          h: 'AI, फ़ोटो और आवाज़',
          p: 'आपके सवाल, बातचीत का चुना हुआ हिस्सा, भेजी गई image/PDF और ज़रूरी study context AI Gateway के माध्यम से configured AI provider को भेजे जाते हैं। उत्तर और usage/error records सेवा में रखे जाते हैं। AI provider की स्वतंत्र retention उसकी नीति पर निर्भर है। संवेदनशील व्यक्तिगत जानकारी, पहचान पत्र या पासवर्ड न भेजें। फ़ोटो तभी पढ़ी जाती है जब आप उसे चुनते हैं। आवाज़ पहचान आपके डिवाइस की speech service पर निर्भर है; आवाज़ उस सेवा को भेजी जा सकती है। बोलकर पढ़ना डिवाइस की speech synthesis service उपयोग करता है।',
        },
        {
          h: 'Reports, leaderboard और भुगतान',
          p: 'Report भेजने पर content reference, reason और AI answer का दिया गया अंश staff review के लिए रखा जाता है। Leaderboard में सार्वजनिक profile का नाम/आद्याक्षर और XP दिख सकता है; Profile से visibility बंद की जा सकती है। वेबसाइट पर अभी online checkout जुड़ा नहीं है; plan और subscription records सेवा में रखे जाते हैं।',
        },
        {
          h: 'बच्चे और सुरक्षित उपयोग',
          p: 'यह Class 10/12 की पढ़ाई के लिए है और छात्र नाबालिग हो सकते हैं। अपनी परिस्थिति में आवश्यक हो तो अभिभावक की अनुमति और सहायता लें। AI official शिक्षक/board का विकल्प नहीं है। असुरक्षित उत्तर को Report answer से बताएँ। Target audience और लागू privacy नियमों की अंतिम समीक्षा संचालक को अपने क्षेत्र के जानकार से करानी चाहिए।',
        },
        {
          h: 'डेटा हटाना और retention',
          p: 'Student data अकाउंट सक्रिय रहने तक सेवा के लिए रखा जाता है। Delete Account या Profile से अपने अकाउंट और जुड़े डेटा को हटाने का अनुरोध भेजें। Processing शुरू होने पर अकाउंट बंद किया जाता है; सफल completion पर service के student records, owned uploads और login हटते हैं। असफल प्रक्रिया का request retry के लिए बाकी रहता है। कोई निश्चित processing अवधि अभी घोषित नहीं है। Service के बाहर AI provider records, security backups या स्वतंत्र payment records की retention अलग हो सकती है।',
        },
        {
          h: 'संपर्क',
          p: 'संपर्क पेज देखें या login करके Support से ticket भेजें।',
        },
      ]}
    />
  );
}
