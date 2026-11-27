// Service: threatAnalyzer. Simple on-device check for common warning signs
// in a pasted message. Prototype only: keyword rules, no network calls.
// It can miss things and can flag harmless text, so results are framed as
// "possible signs", never as proof.

export type WarningSign = {
  id: 'threat' | 'images' | 'secrecy' | 'urgency' | 'money';
  label: string;
  explanation: string;
};

const rules: { sign: WarningSign; patterns: RegExp[] }[] = [
  {
    sign: {
      id: 'threat',
      label: 'Threat to share or expose',
      explanation: 'The message may threaten to share something unless you do what they ask.',
    },
    patterns: [/\b(i('| wi)ll|gonna|going to)\s+(share|post|send|leak|show)\b/i, /\bor else\b/i, /\beveryone will see\b/i, /\bexpose you\b/i],
  },
  {
    sign: {
      id: 'images',
      label: 'Request for images',
      explanation: 'Asking for photos or videos, especially private ones, is a common warning sign.',
    },
    patterns: [/\b(send|share)\b.{0,20}\b(pic|pics|photo|photos|picture|video|nudes?)\b/i],
  },
  {
    sign: {
      id: 'secrecy',
      label: 'Pressure to keep it secret',
      explanation: 'Being told not to tell anyone can be a way to stop you getting help.',
    },
    patterns: [/\b(don'?t|do not)\s+tell\b/i, /\bour (little )?secret\b/i, /\bkeep (this|it) (between us|secret)\b/i],
  },
  {
    sign: {
      id: 'urgency',
      label: 'Time pressure',
      explanation: 'Deadlines like "now" or "tonight" can be used to rush you.',
    },
    patterns: [/\b(right now|tonight|within \d+ (minutes?|hours?)|last chance|immediately)\b/i],
  },
  {
    sign: {
      id: 'money',
      label: 'Demand for money or gifts',
      explanation: 'Asking for money, gift cards or payment is a sign of possible blackmail.',
    },
    patterns: [/\b(pay|money|gift ?cards?|transfer|bitcoin|crypto)\b/i],
  },
];

export type AnalysisResult = {
  signs: WarningSign[];
  level: 'none' | 'some' | 'high';
};

export function analyzeMessage(text: string): AnalysisResult {
  const signs = rules.filter((r) => r.patterns.some((p) => p.test(text))).map((r) => r.sign);
  const level = signs.length === 0 ? 'none' : signs.some((s) => s.id === 'threat') || signs.length >= 2 ? 'high' : 'some';
  return { signs, level };
}
