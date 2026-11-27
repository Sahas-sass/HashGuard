// Short learning lessons with one knowledge-check question each.
// Text lives in the locale files under `lessons.<id>` so it follows the app
// language; this file keeps the structure (reading time, correct answer).
import i18n from '@/i18n';

export type Lesson = {
  id: string;
  readonly category: string;
  readonly title: string;
  readonly summary: string;
  minutes: number;
  readonly paragraphs: string[];
  readonly quiz: { question: string; options: string[]; answer: number; explanation: string };
};

function lesson(id: string, minutes: number, answer: number): Lesson {
  const t = (k: string) => i18n.t(`lessons.${id}.${k}`);
  return {
    id,
    minutes,
    get category() {
      return i18n.t('learn.category');
    },
    get title() {
      return t('title');
    },
    get summary() {
      return t('summary');
    },
    get paragraphs() {
      return [t('p0'), t('p1'), t('p2')];
    },
    get quiz() {
      return { question: t('q'), options: [t('o0'), t('o1'), t('o2')], answer, explanation: t('explain') };
    },
  };
}

export const lessons: Lesson[] = [
  lesson('recognizing-threats', 4, 1),
  lesson('protecting-privacy', 5, 2),
  lesson('social-media-habits', 3, 1),
  lesson('digital-evidence', 6, 1),
];
