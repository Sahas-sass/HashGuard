// Short learning lessons with one knowledge-check question each.

export type Lesson = {
  id: string;
  category: string;
  title: string;
  summary: string;
  minutes: number;
  paragraphs: string[];
  quiz: { question: string; options: string[]; answer: number; explanation: string };
};

export const lessons: Lesson[] = [
  {
    id: 'recognizing-threats',
    category: 'Online safety',
    title: 'Recognizing Online Threats',
    summary: 'Learn common warning signs.',
    minutes: 4,
    paragraphs: [
      'Online threats often start small: a stranger who is very friendly very fast, or a request to move to a private app.',
      'Warning signs include pressure to keep secrets, requests for images, and threats to share something unless you do what they say.',
      'If something feels wrong, it is okay to stop replying and talk to someone you trust.',
    ],
    quiz: {
      question: 'Someone you just met online asks you to keep your chats a secret. What is this?',
      options: ['A normal request', 'A common warning sign', 'A sign they are a friend'],
      answer: 1,
      explanation: 'Asking for secrecy early on is a common warning sign.',
    },
  },
  {
    id: 'protecting-privacy',
    category: 'Online safety',
    title: 'Protecting Your Privacy',
    summary: 'Simple settings that make a difference.',
    minutes: 5,
    paragraphs: [
      'Set your profiles to private so only people you approve can see your posts.',
      'Turn off location sharing in apps that do not need it.',
      'Use a different password for every account, and turn on two-step sign-in where you can.',
    ],
    quiz: {
      question: 'Which of these helps protect your privacy?',
      options: ['Using one password everywhere', 'Sharing your live location', 'Setting your profile to private'],
      answer: 2,
      explanation: 'A private profile limits who can see what you share.',
    },
  },
  {
    id: 'social-media-habits',
    category: 'Online safety',
    title: 'Safe Social Media Habits',
    summary: 'Share thoughtfully and safely.',
    minutes: 3,
    paragraphs: [
      'Before posting, ask: would I be okay with anyone seeing this?',
      'Avoid sharing your school, address or daily routine in public posts.',
      'You can always remove followers or block accounts that make you uncomfortable.',
    ],
    quiz: {
      question: 'Which detail is safest to leave out of a public post?',
      options: ['Your favourite film', 'Your home address', 'A photo of the sunset'],
      answer: 1,
      explanation: 'Your address can help someone find you offline.',
    },
  },
  {
    id: 'digital-evidence',
    category: 'Online safety',
    title: 'Understanding Digital Evidence',
    summary: 'What to preserve and why.',
    minutes: 6,
    paragraphs: [
      'Evidence can help platforms and support services act. Useful details include usernames, links, dates and a description of what happened.',
      'Do not forward or share sensitive images, even to report them. Describe them instead.',
      'HashGuard creates a fingerprint of each record so you can show later that it has not been changed.',
    ],
    quiz: {
      question: 'What should you do with a sensitive image you want to report?',
      options: ['Forward it to friends', 'Describe it without sharing it', 'Post it publicly'],
      answer: 1,
      explanation: 'Describing it protects you and avoids spreading it further.',
    },
  },
];
