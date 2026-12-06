export type BoardCode = string;

export type AcademicPrefs = {
  board_code: string;
  class_level: '10' | '12';
  stream: 'science' | 'arts' | 'commerce' | '';
  medium: 'hindi' | 'english';
  session_label: string;
};

export function validatePrefs(p: AcademicPrefs): string | null {
  if (!/^[A-Z][A-Z0-9_]{1,19}$/.test(p.board_code)) return 'Board chuno';
  if (!['10', '12'].includes(p.class_level)) return 'Class 10 ya 12 chuno';
  if (p.class_level === '12' && !['science', 'arts', 'commerce'].includes(p.stream))
    return 'Stream chuno';
  if (!['hindi', 'english'].includes(p.medium)) return 'Medium chuno';
  if (!/^20\d{2}-\d{2}$/.test(p.session_label)) return 'Session chuno';
  return null;
}
