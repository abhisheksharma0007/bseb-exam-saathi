import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/PublicLayout";
import { DISCLAIMER, DISCLAIMER_HI } from "@/lib/labels";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [
    { title: "हमारे बारे में — Bihar Board Exam Saathi" }, { name: "description", content: "Bihar Board Exam Saathi एक स्वतंत्र शैक्षिक मंच है जो CBSE, BSEB और अन्य बोर्ड के छात्रों की तैयारी के लिए बना है।" },
    { property: "og:title", content: "हमारे बारे में — Bihar Board Exam Saathi" }, { property: "og:description", content: "Bihar Board Exam Saathi एक स्वतंत्र शैक्षिक मंच है जो CBSE, BSEB और अन्य बोर्ड के छात्रों की तैयारी के लिए बना है।" },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: () => (
    <LegalPage title="हमारे बारे में">
      <p>Bihar Board Exam Saathi CBSE, BSEB और अन्य बोर्ड की कक्षा 10 और 12 के छात्रों के लिए बनाया गया एक स्वतंत्र परीक्षा-तैयारी मंच है। हमारा लक्ष्य है कि बजट स्मार्टफ़ोन और धीमे इंटरनेट पर भी हर छात्र अच्छी तैयारी कर सके।</p>
      <h2>हमारा वादा</h2>
      <ul><li>सामग्री पर साफ़ लेबल — आधिकारिक, अभ्यास या AI-निर्मित।</li><li>कोई झूठा दावा नहीं कि कोई प्रश्न परीक्षा में ज़रूर आएगा।</li><li>हिंदी-प्रथम, सरल भाषा।</li></ul>
      <p className="text-sm text-muted-foreground">{DISCLAIMER_HI}</p>
    </LegalPage>
  ),
});
