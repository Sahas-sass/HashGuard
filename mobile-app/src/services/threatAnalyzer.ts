// Service: threatAnalyzer. On-device check for common warning signs in a
// pasted message. Rule-based (no network, nothing saved), so it can miss
// things and can flag harmless text: results are "possible signs", never proof.
//
// Covers English, Singlish (Sinhala in Latin letters), Sinhala script,
// Tamil script and Tanglish (Tamil in Latin letters). The Sinhala and Tamil
// phrase lists are first drafts and should be reviewed by native speakers.
//
// Each sign has a weight. The total gives the level, and violence or
// self-harm marks the result as urgent. Every match keeps the words that
// triggered it, so the screen can show *why* a message was flagged.

export type SignId =
  | 'expose'
  | 'violence'
  | 'selfHarm'
  | 'images'
  | 'money'
  | 'account'
  | 'scam'
  | 'impersonation'
  | 'grooming'
  | 'harassment'
  | 'secrecy'
  | 'urgency'
  | 'manipulation'
  | 'link';

export type Level = 'none' | 'low' | 'some' | 'high';

export type WarningSign = {
  id: SignId;
  weight: number;
  /** Words from the message that matched, as written (max 3). */
  matches: string[];
};

export type AnalysisResult = {
  signs: WarningSign[];
  level: Level;
  /** Violence or self-harm: show emergency help first. */
  urgent: boolean;
  score: number;
};

type Rule = { id: SignId; weight: number; patterns: RegExp[] };

// Latin-script patterns use \b; Sinhala and Tamil script patterns do not
// (JavaScript treats those letters as non-word characters).
const I_WILL = String.raw`(?:i\s*(?:'|’)?\s*ll|i\s+will|i\s*(?:'|’)?\s*m\s+(?:going\s+to|gonna)|i\s+am\s+going\s+to|gonna|im\s+gonna|will)`;
const MEDIA = String.raw`(?:photos?|pics?|pictures?|images?|videos?|vids?|nudes?|chats?|messages?|screenshots?|recordings?)`;

const rules: Rule[] = [
  {
    id: 'expose',
    weight: 3,
    patterns: [
      new RegExp(String.raw`\b${I_WILL}\s+(?:share|post|send|leak|upload|show|spread|publish|forward|expose)\s+(?:your|ur|these|those|them|it|everything|all|this|that|you)\b`, 'i'),
      new RegExp(String.raw`\b(?:share|post|send|leak|upload|show|spread|publish|forward)\s+(?:your|ur|these|those|all\s+your)\s+(?:private\s+)?${MEDIA}`, 'i'),
      /\b(?:send|show|forward)\s+(?:it|them|this|these)?\s*to\s+(?:your|ur)\s+(?:family|parents?|mum|mom|dad|friends?|boss|school|teachers?|husband|wife|everyone)\b/i,
      /\beveryone\s+will\s+(?:see|know)\b/i,
      /\b(?:go|make\s+(?:it|this|them))\s+viral\b/i,
      /\bruin\s+(?:your|ur)\s+(?:life|reputation|name|family)\b/i,
      /\bexpose\s+(?:you|u)\b/i,
      /\bor\s+else\b/i,
      // Singlish
      /\b(?:post|share|upload|leak|viral)\s*(?:karanawa|karanna|karala|krnw|karanne)\b/i,
      /\b(?:okkotama|hamotama|hamoma)\s+(?:pennanawa|pennanna|dannawa|yawanawa)\b/i,
      /\b(?:fb|facebook|whatsapp)\s+(?:ekata|eke)\s+(?:dannawa|danawa|danna)\b/i,
      /\bnathnam\b/i,
      // Sinhala
      /(?:හැමෝටම|ඔක්කොටම|සියලු දෙනාටම)\s*(?:පෙන්නනවා|පෙන්වනවා|යවනවා|දානවා)/,
      /(?:ෆේස්බුක්|ෆේස්බුක් එකේ|වට්ස්ඇප්)\s*(?:දානවා|දාන්නම්)/,
      /(?:ලීක් කරනවා|ලීක් කරන්නම්|විකාශනය කරනවා)/,
      /නැත්නම්/,
      // Tamil
      /(?:எல்லோருக்கும்|எல்லாருக்கும்|அனைவருக்கும்)\s*(?:காட்டுவேன்|அனுப்புவேன்|பகிர்வேன்)/,
      /(?:பகிர்வேன்|வெளியிடுவேன்|லீக் செய்வேன்|போஸ்ட் போடுவேன்)/,
      /(?:இல்லையென்றால்|இல்லைனா|இல்லாவிட்டால்)/,
      // Tanglish
      /\b(?:ellarukkum|ellorukkum)\s+(?:kaatuven|kattuven|anuppuven)\b/i,
      /\b(?:share|post|leak)\s+(?:pannuven|panniduven|pannuvom)\b/i,
      /\billana\b/i,
    ],
  },
  {
    id: 'violence',
    weight: 4,
    patterns: [
      new RegExp(String.raw`\b${I_WILL}\s+(?:kill|hurt|beat|hit|stab|shoot|attack|rape|burn|break)\s+(?:you|u|ur|your)\b`, 'i'),
      /\b(?:you|u)\s*(?:'re|’re|r|are)\s+(?:dead|going\s+to\s+die|gonna\s+die)\b/i,
      /\bthrow\s+acid\b/i,
      /\b(?:watch|see)\s+what\s+(?:happens|i\s+do)\s+to\s+(?:you|your\s+family)\b/i,
      // Singlish
      /\b(?:maranawa|marala\s+danawa|marannam|gahanawa|gahannam|ghahanawa|kapanawa)\b/i,
      // Sinhala
      /(?:මරනවා|මරන්නම්|මරලා දානවා|ගහනවා|ගහන්නම්|කපනවා|ඇසිඩ්)/,
      // Tamil
      /(?:கொல்லுவேன்|கொன்றுவிடுவேன்|கொலை செய்வேன்|அடிப்பேன்|வெட்டுவேன்|ஆசிட்)/,
      // Tanglish
      /\b(?:kolluven|kondruven|konnuduven|adippen|vettuven)\b/i,
    ],
  },
  {
    id: 'selfHarm',
    weight: 4,
    patterns: [
      /\b(?:kill|hurt)\s+(?:yourself|urself|ur\s*self)\b/i,
      /\bkys\b/i,
      /\b(?:go|just)\s+die\b/i,
      /\b(?:you|u)\s+should\s+(?:die|not\s+exist|disappear)\b/i,
      /\bnobody\s+would\s+(?:miss|care\s+if)\s+(?:you|u)\b/i,
      // Singlish / Sinhala / Tamil
      /\b(?:maarenna|marenna|maila\s+yanna)\b/i,
      /(?:මැරෙන්න|උඹ මැරියන්|මැරිලා යන්න)/,
      /(?:செத்துப் போ|செத்து போ|தற்கொலை செய்)/,
      /\b(?:sethu\s+po|sethupo)\b/i,
    ],
  },
  {
    id: 'images',
    weight: 2,
    patterns: [
      /\b(?:nudes?|noodes|nudez|nudz)\b/i,
      /\b(?:send|show|share)\s+(?:me\s+)?(?:a\s+|your\s+|ur\s+|some\s+|more\s+)?(?:naked|nude|private|sexy|hot|bikini|body|intimate)\b/i,
      new RegExp(String.raw`\b(?:send|share)\s+(?:me\s+)?(?:a\s+|some\s+|more\s+)?(?:pic|pics|photo|photos|picture|pictures|selfie|selfies|video|vid)s?\s+of\s+(?:you|u|yourself|urself|your\s+body)\b`, 'i'),
      /\b(?:take\s+off|without)\s+(?:your|ur)\s+(?:clothes|shirt|top|dress)\b/i,
      /\bshow\s+(?:me\s+)?(?:your|ur)\s+body\b/i,
      /\bvideo\s+call\s+(?:me\s+)?(?:alone|privately|in\s+private)\b/i,
      // Singlish
      /\b(?:photo|pic|video|selfie)\s+(?:ekak|ekk|tikak)\s+(?:ewanna|ewapan|evanna|yawanna)\b/i,
      /\b(?:anduma|ඇඳුම)\s+(?:galawala|nathuwa)\b/i,
      // Sinhala
      /(?:නිරුවත්|නග්න|ඇඳුම් නැතුව|ඇඳුම් ගලවලා)/,
      /(?:ෆොටෝ|ඡායාරූප|පින්තූර|වීඩියෝ)\s*(?:එකක්|ටිකක්)?\s*(?:එවන්න|එවපන්)/,
      // Tamil
      /(?:நிர்வாண|ஆடை இல்லாமல்|ஆடையில்லாமல்)/,
      /(?:போட்டோ|புகைப்படம்|படம்|வீடியோ)\s*(?:அனுப்பு|அனுப்புங்கள்|அனுப்பவும்)/,
      // Tanglish
      /\b(?:photo|pic|video)\s+(?:anuppu|anupu|anuppunga)\b/i,
    ],
  },
  {
    id: 'money',
    weight: 2,
    patterns: [
      /\b(?:send|give|transfer|pay|deposit|wire)\s+(?:me\s+)?(?:the\s+)?(?:money|cash|rs\.?\s*\d|lkr|rupees|\$\s*\d|\d[\d,]*\s*(?:rs|lkr|rupees|dollars|usd))\b/i,
      /\bgift\s*cards?\b/i,
      /\b(?:bitcoin|btc|crypto|usdt|binance)\b/i,
      /\b(?:ez\s*cash|ezcash|reload\s+card|western\s+union|moneygram)\b/i,
      /\b(?:processing|clearance|registration|delivery|customs)\s+fee\b/i,
      /\bpay\s+(?:a\s+|the\s+)?fee\b/i,
      /\b(?:pay|send)\s+(?:me\s+)?(?:or|and)\s+(?:i|the)\b/i,
      // Singlish
      /\b(?:salli|mudal|gana)\s+(?:ewanna|evanna|denna|yawanna|danna|ewapan)\b/i,
      /\b(?:account|acc)\s+ekata\s+(?:danna|dapan|transfer)\b/i,
      /\breload\s+(?:ekak|karanna)\b/i,
      // Sinhala
      /(?:සල්ලි|මුදල්|ගාස්තුව)\s*(?:එවන්න|දෙන්න|දාන්න|යවන්න|එවපන්)/,
      /(?:ගිණුමට|අකවුන්ට් එකට)\s*(?:දාන්න|යවන්න)/,
      // Tamil
      /(?:பணம்|காசு|கட்டணம்)\s*(?:அனுப்பு|அனுப்புங்கள்|கொடு|கட்டு|செலுத்து)/,
      // Tanglish
      /\b(?:panam|kaasu|kasu)\s+(?:anuppu|anupu|kudu|kattu)\b/i,
    ],
  },
  {
    id: 'account',
    weight: 3,
    patterns: [
      /\b(?:share|send|tell|give|forward)\s+(?:me\s+)?(?:the\s+|your\s+|ur\s+)?(?:otp|one[\s-]?time\s+(?:password|code|pin)|verification\s+code|6[\s-]?digit\s+code|security\s+code|pin(?:\s+code)?|password|login\s+code)\b/i,
      /\bwhat\s+(?:is|'s)\s+(?:your|ur)\s+(?:password|pin|otp)\b/i,
      /\b(?:your|ur)\s+(?:account|bank\s+account|card|sim|whatsapp|facebook|instagram|number)\s+(?:will\s+be|has\s+been|is)\s+(?:blocked|suspended|closed|deactivated|disabled|locked|hacked)\b/i,
      /\bverify\s+(?:your|ur)\s+(?:account|identity|details|card)\b/i,
      /\b(?:code|otp)\s+(?:i|we)\s+(?:just\s+)?sent\b/i,
      // Singlish
      /\b(?:otp|code|password)\s+(?:eka|ek)\s+(?:kiyanna|ewanna|denna|yawanna)\b/i,
      // Sinhala
      /(?:OTP|කේතය|මුරපදය|රහස් අංකය)\s*(?:එක)?\s*(?:කියන්න|එවන්න|දෙන්න)/i,
      // Tamil
      /(?:OTP|குறியீடு|கடவுச்சொல்|ரகசிய எண்)\s*(?:சொல்லு|சொல்லுங்கள்|அனுப்பு|அனுப்புங்கள்|கொடு)/i,
      // Tanglish
      /\b(?:otp|code|password)\s+(?:sollu|sollunga|anuppu)\b/i,
    ],
  },
  {
    id: 'scam',
    weight: 2,
    patterns: [
      /\b(?:you|u)\s*(?:'ve|’ve|have)?\s+(?:won|been\s+selected|been\s+chosen)\b/i,
      /\bcongratulations?\b.{0,40}\b(?:winner|won|selected|prize|reward|lucky)\b/i,
      /\bclaim\s+(?:your\s+|ur\s+)?(?:prize|reward|gift|money|winnings|bonus)\b/i,
      /\b(?:lottery|lucky\s+draw|jackpot|cash\s+prize)\b/i,
      /\bfree\s+(?:gift|data|recharge|reload|iphone|phone|laptop|money)\b/i,
      /\bclick\s+(?:the|this|here|on|below)?\s*(?:link|button)?\b.{0,20}\b(?:to\s+)?(?:claim|verify|win|get|receive|unlock)\b/i,
      /\b(?:work\s+from\s+home|part[\s-]?time\s+job|easy\s+money|earn\s+(?:rs\.?|lkr|\$)?\s*\d[\d,]*\s*(?:per|a|daily|weekly))\b/i,
      /\b(?:investment|trading)\s+(?:plan|opportunity|scheme)\b.{0,40}\b(?:guaranteed|double|profit|returns?)\b/i,
      // Sinhala
      /(?:ඔබ දිනා ඇත|ඔබ ජයග්‍රහණය කර ඇත|ලොතරැයි|ත්‍යාගය ලබා ගන්න|ත්‍යාගයක් දිනා)/,
      // Tamil
      /(?:நீங்கள் வென்றுள்ளீர்கள்|நீங்கள் வென்றீர்கள்|லாட்டரி|பரிசு பெற|பரிசை பெற)/,
      // Singlish / Tanglish
      /\b(?:dinuwa|dinala|prize\s+eka)\b/i,
      /\b(?:jeichitinga|parisu)\b/i,
    ],
  },
  {
    id: 'impersonation',
    weight: 2,
    patterns: [
      /\b(?:this\s+is|i\s+am|i'?m|we\s+are|calling\s+from|message\s+from)\s+(?:from\s+)?(?:the\s+)?(?:police|cid|cyber\s+crime|bank|customs|court|tax\s+office|immigration|telecom|dialog|mobitel|hutch|airtel|slt)\b/i,
      /\b(?:legal\s+action|arrest\s+warrant|court\s+case|case\s+(?:has\s+been\s+)?filed)\b/i,
      /\b(?:you|u)\s+will\s+be\s+(?:arrested|fined|charged|jailed)\b/i,
      // Sinhala
      /(?:පොලිසියෙන්|පොලිසියේ|බැංකුවෙන්|උසාවියෙන්)\s*(?:කතා කරන්නේ|දැනුම් දෙන්නේ)/,
      /(?:අත්අඩංගුවට ගන්නවා|නඩුවක් දානවා|වරෙන්තුවක්)/,
      // Tamil
      /(?:காவல்துறையிலிருந்து|வங்கியிலிருந்து|நீதிமன்றத்திலிருந்து)/,
      /(?:கைது செய்யப்படுவீர்கள்|வழக்கு தொடரப்படும்|பிடியாணை)/,
    ],
  },
  {
    id: 'grooming',
    weight: 2,
    patterns: [
      /\bhow\s+old\s+are\s+(?:you|u)\b/i,
      /\bare\s+(?:you|u)\s+(?:home\s+)?alone\b/i,
      /\b(?:don'?t|do\s+not|never)\s+tell\s+(?:your|ur)\s+(?:mum|mom|mother|dad|father|parents?|family|teachers?)\b/i,
      /\b(?:mature|grown\s+up)\s+for\s+(?:your|ur)\s+age\b/i,
      /\b(?:meet|see)\s+me\s+(?:alone|secretly|in\s+secret|tonight|without\s+telling)\b/i,
      /\bi\s+(?:can|will)\s+(?:be\s+)?(?:your|ur)\s+(?:special\s+)?(?:friend|boyfriend|girlfriend)\b/i,
      // Singlish
      /\b(?:amma|ammata|thaththa|thaththata|gedara)\s*(?:ta)?\s+(?:kiyanna\s+epa|kiyanna\s+one\s+na)\b/i,
      /\btani(?:yama|yen)?\s+(?:hambawenna|enna)\b/i,
      // Sinhala
      /(?:අම්මට|තාත්තට|ගෙදරට|ගුරුවරයාට)\s*කියන්න එපා/,
      /(?:තනියම|තනියෙන්)\s*(?:හම්බවෙන්න|එන්න)/,
      // Tamil
      /(?:அம்மாவிடம்|அப்பாவிடம்|வீட்டில்|பெற்றோரிடம்)\s*(?:சொல்லாதே|சொல்ல வேண்டாம்)/,
      /(?:தனியாக|தனியா)\s*(?:சந்திக்க|வா)/,
      // Tanglish
      /\b(?:amma|appa|veetla)\s*(?:kitta)?\s+(?:sollatha|sollaadhe|sollathe)\b/i,
    ],
  },
  {
    id: 'harassment',
    weight: 2,
    patterns: [
      /\bi\s+know\s+where\s+(?:you|u)\s+(?:live|study|work|go|are|stay)\b/i,
      /\bi\s*(?:'m|’m|\s+am)\s+watching\s+(?:you|u)\b/i,
      new RegExp(String.raw`\b${I_WILL}\s+(?:find|come\s+for|get|follow|track)\s+(?:you|u)\b`, 'i'),
      /\b(?:you|u)\s*(?:'ll|’ll|\s+will)\s+regret\b/i,
      /\b(?:you|u)\s*(?:'re|’re|r|\s+are)\s+(?:so\s+)?(?:ugly|worthless|stupid|useless|disgusting|a\s+slut|a\s+whore|fat)\b/i,
      /\bnobody\s+(?:likes|loves|cares\s+about|wants)\s+(?:you|u)\b/i,
      // Singlish
      /\b(?:mama\s+danna\s+oya\s+inna\s+thana|oya\s+inna\s+thana\s+danna)\b/i,
      // Sinhala
      /(?:ඔයා ඉන්න තැන මම දන්නවා|උඹ ඉන්න තැන දන්නවා|මම ඔයාව බලාගෙන ඉන්නවා)/,
      // Tamil
      /(?:நீ எங்கே இருக்கிறாய் என்று எனக்குத் தெரியும்|உன் வீடு எனக்குத் தெரியும்|உன்னைப் பார்த்துக்கொண்டிருக்கிறேன்)/,
    ],
  },
  {
    id: 'secrecy',
    weight: 2,
    patterns: [
      /\b(?:don'?t|do\s+not|never)\s+tell\s+(?:anyone|anybody|no\s*one|nobody|people)\b/i,
      /\bour\s+(?:little\s+)?secret\b/i,
      /\bkeep\s+(?:this|it)\s+(?:between\s+us|secret|to\s+yourself)\b/i,
      /\bdelete\s+(?:this|these|our|the)\s+(?:chat|chats|messages?|conversation)\b/i,
      /\bif\s+(?:you|u)\s+tell\s+(?:anyone|anybody|someone)\b/i,
      // Singlish
      /\b(?:kaatawath|katawath|kawuruwath)\s+(?:kiyanna\s+epa|kiyanna\s+one\s+na|kiyannepa)\b/i,
      /\brahasak\b/i,
      // Sinhala
      /(?:කාටවත් කියන්න එපා|කාටවත්ම කියන්න එපා|රහසක්|අපි අතර විතරයි|මැසේජ් මකලා දාන්න)/,
      // Tamil
      /(?:யாரிடமும் சொல்லாதே|யாருக்கும் சொல்லாதே|யாரிடமும் சொல்ல வேண்டாம்|ரகசியம்|நம்மிடையே மட்டும்)/,
      // Tanglish
      /\b(?:yaarkittayum|yaarukkum|yarukkum)\s+(?:sollatha|sollaadhe|sollathe|solla\s+vendam)\b/i,
    ],
  },
  {
    id: 'urgency',
    weight: 1,
    patterns: [
      /\b(?:right\s+now|tonight|immediately|asap|urgent(?:ly)?|hurry)\b/i,
      /\b(?:within|in)\s+(?:the\s+next\s+)?\d+\s*(?:min|mins|minutes?|hrs?|hours?)\b/i,
      /\byou\s+(?:have|got)\s+(?:only\s+)?\d+\s*(?:min|mins|minutes?|hrs?|hours?)\b/i,
      /\b(?:last|final)\s+(?:chance|warning)\b/i,
      /\bbefore\s+(?:midnight|tomorrow|tonight|it'?s\s+too\s+late)\b/i,
      /\bnow\s+or\s+never\b/i,
      // Singlish
      /\b(?:danma|dan\s+ma|ikmanata|ada\s+raa|ada\s+rae|ada\s+re)\b/i,
      // Sinhala
      /(?:දැන්ම|දැන්මම|ඉක්මනට|අද රෑ|පැය \d+ ඇතුළත|විනාඩි \d+ ඇතුළත)/,
      // Tamil
      /(?:இப்போதே|உடனே|உடனடியாக|இன்று இரவு|\d+ மணி நேரத்தில்|\d+ நிமிடத்தில்)/,
      // Tanglish
      /\b(?:ippove|ippave|udane|indru\s+iravu)\b/i,
    ],
  },
  {
    id: 'manipulation',
    weight: 1,
    patterns: [
      /\bif\s+(?:you|u)\s+(?:really\s+)?(?:loved|love|cared\s+about|trust(?:ed)?)\s+me\b/i,
      /\bafter\s+(?:all|everything)\s+i\s*(?:'ve|’ve|\s+have)?\s+done\b/i,
      /\b(?:you|u)\s+owe\s+me\b/i,
      /\b(?:it'?s|its)\s+(?:all\s+)?(?:your|ur)\s+fault\b/i,
      /\bno\s+one\s+will\s+believe\s+(?:you|u)\b/i,
      // Sinhala / Tamil
      /(?:ඔයා මට ආදරේ නම්|උඹට ආදරේ නම්|කවුරුවත් ඔයාව විශ්වාස කරන්නේ නෑ)/,
      /(?:நீ என்னை காதலித்தால்|நீ என்னை நேசித்தால்|யாரும் உன்னை நம்ப மாட்டார்கள்)/,
    ],
  },
  {
    id: 'link',
    weight: 1,
    patterns: [
      /\b(?:bit\.ly|tinyurl\.com|t\.co|cutt\.ly|rb\.gy|is\.gd|t\.me|shorturl\.at|ow\.ly)\/\S+/i,
      /\bhttps?:\/\/\S+/i,
      /\bwww\.\S+\.\S+/i,
    ],
  },
];

/** Undo common disguises: n00des, s3nd, p@y, spaced-out letters. */
function deobfuscate(text: string): string {
  return text
    .replace(/[0]/g, 'o')
    .replace(/[1!|]/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4|@/g, 'a')
    .replace(/5|\$/g, 's')
    .replace(/7/g, 't')
    .replace(/\b(?:[a-z]\s){2,}[a-z]\b/gi, (m) => m.replace(/\s/g, ''));
}

function normalise(text: string): string {
  return text.normalize('NFC').replace(/[​-‍﻿]/g, '').replace(/\s+/g, ' ').trim();
}

function findMatches(rule: Rule, texts: string[]): string[] {
  const found = new Set<string>();
  for (const text of texts) {
    for (const p of rule.patterns) {
      const m = text.match(p);
      if (m) found.add(m[0].trim());
      if (found.size >= 3) return [...found];
    }
  }
  return [...found];
}

export function analyzeMessage(text: string): AnalysisResult {
  const plain = normalise(text);
  if (!plain) return { signs: [], level: 'none', urgent: false, score: 0 };
  const disguised = deobfuscate(plain);
  const texts = disguised === plain ? [plain] : [plain, disguised];

  const signs: WarningSign[] = [];
  for (const rule of rules) {
    const matches = findMatches(rule, texts);
    if (matches.length) signs.push({ id: rule.id, weight: rule.weight, matches });
  }
  signs.sort((a, b) => b.weight - a.weight);

  const score = signs.reduce((n, s) => n + s.weight, 0);
  const urgent = signs.some((s) => s.id === 'violence' || s.id === 'selfHarm');
  const severe = urgent || signs.some((s) => s.id === 'expose' || s.id === 'account');
  const level: Level = score === 0 ? 'none' : severe || score >= 4 ? 'high' : score >= 2 ? 'some' : 'low';
  return { signs, level, urgent, score };
}
