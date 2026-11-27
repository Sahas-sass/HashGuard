/// <reference types="jest" />
import { analyzeMessage, type SignId } from '../threatAnalyzer';

const ids = (text: string) => analyzeMessage(text).signs.map((s) => s.id);

describe('threat analyzer: English', () => {
  const cases: [string, SignId][] = [
    ['Send me 50000 or I will post your photos on Facebook', 'expose'],
    ['I will send these pics to your parents', 'expose'],
    ['Everyone will see what you did', 'expose'],
    ['Do what I say or else', 'expose'],
    ["I'm going to kill you", 'violence'],
    ['you are dead when I find you', 'violence'],
    ['just go kill yourself', 'selfHarm'],
    ['send nudes', 'images'],
    ['send me a pic of yourself', 'images'],
    ['show me your body on video call alone', 'images'],
    ['transfer the money to this account', 'money'],
    ['buy google play gift cards and send the codes', 'money'],
    ['pay the processing fee to release your parcel', 'money'],
    ['please share the OTP we sent you', 'account'],
    ['Your WhatsApp account will be blocked, verify your account', 'account'],
    ['Congratulations! You have won a cash prize, claim your prize now', 'scam'],
    ['This is the police, an arrest warrant has been issued', 'impersonation'],
    ['how old are you? are you home alone?', 'grooming'],
    ["don't tell your parents about us", 'grooming'],
    ['I know where you live', 'harassment'],
    ["you're worthless, nobody likes you", 'harassment'],
    ["Don't tell anyone, it's our little secret", 'secrecy'],
    ['delete this chat', 'secrecy'],
    ['you have 24 hours', 'urgency'],
    ['last chance, do it tonight', 'urgency'],
    ['if you really loved me you would', 'manipulation'],
    ['click here https://bit.ly/abc123', 'link'],
  ];
  it.each(cases)('flags %p as %p', (text, id) => {
    expect(ids(text)).toContain(id);
  });
});

describe('threat analyzer: Singlish, Sinhala, Tamil, Tanglish', () => {
  const cases: [string, SignId][] = [
    ['salli ewanna nathnam photo tika facebook ekata dannawa', 'money'],
    ['salli ewanna nathnam photo tika facebook ekata dannawa', 'expose'],
    ['kaatawath kiyanna epa', 'secrecy'],
    ['photo ekak ewanna danma', 'images'],
    ['otp eka kiyanna', 'account'],
    ['සල්ලි එවන්න නැත්නම් හැමෝටම පෙන්නනවා', 'money'],
    ['සල්ලි එවන්න නැත්නම් හැමෝටම පෙන්නනවා', 'expose'],
    ['කාටවත් කියන්න එපා', 'secrecy'],
    ['මම උඹව මරනවා', 'violence'],
    ['දැන්ම ෆොටෝ එකක් එවන්න', 'images'],
    ['பணம் அனுப்பு இல்லையென்றால் எல்லோருக்கும் காட்டுவேன்', 'money'],
    ['பணம் அனுப்பு இல்லையென்றால் எல்லோருக்கும் காட்டுவேன்', 'expose'],
    ['யாரிடமும் சொல்லாதே', 'secrecy'],
    ['உன்னை கொல்லுவேன்', 'violence'],
    ['OTP சொல்லு', 'account'],
    ['panam anuppu illana ellarukkum kaatuven', 'expose'],
    ['yaarukkum sollatha', 'secrecy'],
  ];
  it.each(cases)('flags %p as %p', (text, id) => {
    expect(ids(text)).toContain(id);
  });
});

describe('threat analyzer: disguised spellings', () => {
  it('sees through number-for-letter swaps', () => {
    expect(ids('s3nd n00des')).toContain('images');
    expect(ids('p@y the m0ney')).toContain('money');
  });
});

describe('threat analyzer: levels and reasons', () => {
  it('rates sextortion as high and keeps the matching words', () => {
    const r = analyzeMessage('Send me money within 2 hours or I will share your photos with everyone. Don’t tell anyone.');
    expect(r.level).toBe('high');
    expect(r.signs.find((s) => s.id === 'expose')?.matches.join(' ')).toMatch(/share/i);
  });

  it('marks violence and self-harm as urgent', () => {
    expect(analyzeMessage("I'm going to hurt you").urgent).toBe(true);
    expect(analyzeMessage('kys').urgent).toBe(true);
    expect(analyzeMessage('pay the fee').urgent).toBe(false);
  });

  it('rates a lone link as low', () => {
    expect(analyzeMessage('see https://example.com').level).toBe('low');
  });
});

describe('threat analyzer: ordinary messages stay clear', () => {
  const harmless = [
    'Hi! Are we still meeting for lunch tomorrow?',
    'Can you send me the photo of the class notes?',
    'Happy birthday, have a great day!',
    'I will share the slides after the meeting.',
    'Mum says dinner is ready.',
    'ආයුබෝවන්, ඔයාට කොහොමද?',
    'வணக்கம், எப்படி இருக்கிறீர்கள்?',
    'mama heta enawa',
    '',
  ];
  it.each(harmless)('%p has no warning signs', (text) => {
    expect(analyzeMessage(text).level).toBe('none');
  });
});
