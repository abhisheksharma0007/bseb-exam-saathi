// Devanagari Hindi-first labels — copied from the website
// (src/lib/labels.ts and the audit §1/§6). Never invent source labels:
// a question's source is shown exactly as the server stored it.

export const STREAM_LABEL: Record<string, string> = {
  science: 'विज्ञान (Science)',
  arts: 'कला (Arts)',
  commerce: 'वाणिज्य (Commerce)',
};

export const SOURCE_LABEL: Record<string, string> = {
  official_pyq: 'आधिकारिक PYQ',
  official_model: 'आधिकारिक मॉडल प्रश्न',
  practice: 'अभ्यास प्रश्न',
  ai_generated: 'AI-निर्मित अभ्यास',
  demo: 'डेमो',
};

export const DIFFICULTY_LABEL: Record<string, string> = {
  easy: 'आसान',
  medium: 'मध्यम',
  hard: 'कठिन',
};

export const ERROR_TYPE_LABEL: Record<string, string> = {
  concept: 'अवधारणा',
  calculation: 'गणना',
  memory: 'याद नहीं रहा',
  misread: 'प्रश्न गलत पढ़ा',
  formula: 'गलत सूत्र',
  incomplete: 'अधूरा उत्तर',
};

export const TEST_TYPE_LABEL: Record<string, string> = {
  full: 'फुल टेस्ट',
  subject: 'विषय टेस्ट',
  chapter: 'अध्याय टेस्ट',
  model: 'मॉडल पेपर',
  pyq: 'PYQ पेपर',
  custom: 'कस्टम टेस्ट',
};

export const NOTE_KIND_LABEL: Record<string, string> = {
  detailed: 'विस्तृत नोट्स',
  revision: 'रिविज़न नोट्स',
  definitions: 'परिभाषाएँ',
  formulas: 'सूत्र',
  key_facts: 'मुख्य तथ्य',
};

export const RESOURCE_KIND_LABEL: Record<string, string> = {
  syllabus: 'पाठ्यक्रम',
  sample: 'सैंपल पेपर',
  marking: 'हल-अंकन योजना',
  past_papers: 'पिछले वर्ष के पेपर',
  textbook: 'पाठ्यपुस्तक',
  video: 'वीडियो क्लास',
  notes: 'नोट्स',
};

export const TICKET_CATEGORY_LABEL: Record<string, string> = {
  general: 'सामान्य',
  content_correction: 'सामग्री सुधार',
  wrong_answer: 'गलत उत्तर',
  ai_feedback: 'AI फ़ीडबैक',
  account: 'अकाउंट',
  deletion_request: 'खाता हटाने का अनुरोध',
};

export const TICKET_STATUS_LABEL: Record<string, string> = {
  open: 'खुला',
  in_progress: 'प्रगति में',
  resolved: 'हल हुआ',
  reopened: 'फिर खोला',
};

export const DISCLAIMER =
  'Independent study app — not affiliated with or endorsed by BSEB, CBSE, any other education board or government body.';

export const DISCLAIMER_HI =
  'यह बोर्ड परीक्षा तैयारी के लिए एक स्वतंत्र शैक्षिक मंच है। यह BSEB, CBSE, किसी अन्य शिक्षा बोर्ड या सरकारी संस्था से संबद्ध, समर्थित या आधिकारिक रूप से जुड़ा नहीं है।';

export const SUPPORT_EMAIL = 'support@biharboardmaster.in';

export function classLabel(c?: number | null, s?: string | null): string {
  if (!c) return 'कक्षा चुनें';
  return `कक्षा ${c}${s ? ' · ' + (STREAM_LABEL[s] ?? s) : ''}`;
}

export function streamLabel(s?: string | null): string {
  if (!s) return '—';
  return STREAM_LABEL[s] ?? s;
}

export function mediumLabel(m?: string | null): string {
  if (m === 'english') return 'English';
  if (m === 'hindi') return 'हिंदी';
  return m ?? '—';
}
