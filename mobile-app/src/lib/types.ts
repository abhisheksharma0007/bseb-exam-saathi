export type BoardCode = string;

export type AcademicPrefs = {
  board_code: string;
  class_level: '10' | '12';
  stream: 'science' | 'arts' | 'commerce' | '';
  medium: 'hindi' | 'english';
  session_label: string;
};

export function validatePrefs(p: AcademicPrefs): string | null {
  if (!/^[A-Z][A-Z0-9_]{1,19}$/.test(p.board_code)) return 'बोर्ड चुनें';
  if (!['10', '12'].includes(p.class_level)) return 'कक्षा 10 या 12 चुनें';
  if (p.class_level === '12' && !['science', 'arts', 'commerce'].includes(p.stream))
    return 'स्ट्रीम चुनें';
  if (!['hindi', 'english'].includes(p.medium)) return 'माध्यम चुनें';
  if (!/^20\d{2}-\d{2}$/.test(p.session_label)) return 'सत्र चुनें';
  return null;
}

export function validateMobile(mobile: string): string | null {
  if (!mobile.trim()) return null; // mobile is optional on the website
  if (!/^[6-9]\d{9}$/.test(mobile.trim())) return 'सही 10 अंकों का मोबाइल नंबर डालें (6–9 से शुरू)';
  return null;
}
