export const STREAM_LABEL: Record<string, string> = { science: "विज्ञान (Science)", arts: "कला (Arts)", commerce: "वाणिज्य (Commerce)" };
export const STATUS_LABEL: Record<string, string> = { draft: "ड्राफ्ट", under_review: "समीक्षा में", verified: "सत्यापित", published: "प्रकाशित", rejected: "अस्वीकृत", archived: "संग्रहीत" };
export const SOURCE_LABEL: Record<string, { label: string; tone: string }> = {
  official_pyq: { label: "आधिकारिक PYQ", tone: "bg-leaf-soft text-leaf" },
  official_model: { label: "आधिकारिक मॉडल प्रश्न", tone: "bg-leaf-soft text-leaf" },
  practice: { label: "अभ्यास प्रश्न", tone: "bg-primary-soft text-primary" },
  ai_generated: { label: "AI-निर्मित अभ्यास", tone: "bg-saffron-soft text-saffron-foreground" },
  demo: { label: "डेमो", tone: "bg-muted text-muted-foreground" },
};
export const DISCLAIMER =
  "This is an independent educational platform for Bihar Board examination preparation. It is not affiliated with, endorsed by, or officially connected with the Bihar School Examination Board or Government of Bihar.";
export const DISCLAIMER_HI = "यह बिहार बोर्ड परीक्षा तैयारी के लिए एक स्वतंत्र शैक्षिक मंच है। यह बिहार विद्यालय परीक्षा समिति या बिहार सरकार से संबद्ध, समर्थित या आधिकारिक रूप से जुड़ा नहीं है।";
export const classLabel = (c?: number | null, s?: string | null) =>
  c ? `कक्षा ${c}${s ? " · " + (STREAM_LABEL[s] ?? s) : ""}` : "कक्षा चुनें";
