import { Lang } from '../i18n/translations.ts';

export interface LocalizedSecurityTip {
  id: string;
  title: Record<Lang, string>;
  category: Record<Lang, string>;
  summary: Record<Lang, string>;
  points: Record<Lang, string[]>;
  highlight?: boolean;
}

export const SECURITY_TIPS: LocalizedSecurityTip[] = [
  {
    id: 'telegram-hijack-defense',
    title: {
      en: 'Stopping Telegram Account Takeovers',
      am: 'የቴሌግራም አካውንት ጠለፋን መከላከል',
    },
    category: {
      en: 'Telegram Safety',
      am: 'የቴሌግራም ደህንነት',
    },
    summary: {
      en: 'Fake voting contests, free Telegram Premium/Stars gifts, and tg://login QR codes let attackers hijack your account and spam all your groups.',
      am: 'ሐሰተኛ የድምጽ መስጫ ውድድሮች፣ ነጻ የቴሌግራም ፕሪሚየም ስጦታዎች እና የtg://login QR ኮዶች አካውንትዎን በመጥለፍ ወደ ሁሉም ቡድኖችዎ ማጭበርበር እንዲላክ ያደርጋሉ።',
    },
    points: {
      en: [
        'Never scan a QR code or open a tg://login link sent by a stranger, bot, or hacked friend.',
        'Official Telegram never asks you to enter your 5-digit login code on a "vote", "gift", or "verify" page.',
        'Enable Two-Step Verification (Settings → Privacy & Security) so a stolen SMS code alone cannot unlock your account.',
      ],
      am: [
        'በማያውቁት ሰው፣ ቦት ወይም በተጠለፈ ጓደኛ የተላከ የQR ኮድ ወይም tg://login ሊንክ በፍጹም አይክፈቱ።',
        'ትክክለኛው ቴሌግራም ባለ 5-አሃዝ የመግቢያ ኮድዎን በድምጽ መስጫ ወይም በስጦታ ገጽ ላይ እንዲያስገቡ በፍጹም አይጠይቅም።',
        'ሁለት-ደረጃ ማረጋገጫ (2FA) ያብሩ፤ ይህ በSMS የተሰረቀ ኮድ ብቻ አካውንትዎን እንዳይከፍት ይከላከላል።',
      ],
    },
    highlight: true,
  },
  {
    id: 'phishing-awareness',
    title: {
      en: 'Recognizing Phishing Messages',
      am: 'የማጭበርበር መልዕክቶችን መለየት',
    },
    category: {
      en: 'Awareness',
      am: 'ግንዛቤ',
    },
    summary: {
      en: 'Phishing links often imitate banks, universities, mobile money services, or government portals to create urgency.',
      am: 'የማጭበርበር ሊንኮች ባንኮችን፣ ዩኒቨርሲቲዎችን፣ የሞባይል ገንዘብ አገልግሎቶችን ወይም የመንግስት ገጾችን በመምሰል አስቸኳይ እርምጃ እንዲወስዱ ያስገድዳሉ።',
    },
    points: {
      en: [
        'Be cautious when a message demands immediate action or threatens account suspension.',
        'Watch for prize giveaways, scholarships, or reward claims sent unexpectedly on Telegram, WhatsApp, or SMS.',
        'Contact the organization through a known phone number or official website rather than tapping the message link.',
      ],
      am: [
        'አንድ መልዕክት አስቸኳይ እርምጃ ሲጠይቅ ወይም አካውንትዎ ይዘጋል ብሎ ሲያስፈራራ ጥንቃቄ ያድርጉ።',
        'በቴሌግራም፣ በዋትስአፕ ወይም በSMS ያልተጠበቁ ሽልማቶች፣ ስኮላርሺፖች ወይም ቦነሶች ሲላኩ ይጠርጥሩ።',
        'ሊንኩን ከመጫንዎ በፊት ተቋሙን በታወቀ ስልክ ቁጥር ወይም በዋናው ድህረ-ገጽ ያረጋግጡ።',
      ],
    },
  },
  {
    id: 'suspicious-urls',
    title: {
      en: 'How to Read a Website Address',
      am: 'የድህረ-ገጽ አድራሻን እንዴት ማንበብ ይቻላል',
    },
    category: {
      en: 'URL Inspection',
      am: 'የሊንክ ምርመራ',
    },
    summary: {
      en: 'Always read the domain name located right before the first single slash (/) and after any @ symbol.',
      am: 'ሁልጊዜም ከመጀመሪያው ነጠላ ሰያፍ መስመር (/) በፊት እና ከ@ ምልክት በኋላ ያለውን ትክክለኛ የዶሜይን ስም ያንብቡ።',
    },
    points: {
      en: [
        'Misspelled lookalikes (like te1egram) or Punycode domains (starting with xn--) mimic legitimate brands.',
        'Excessive subdomains may place a trusted name on the left while the real owner appears on the right.',
        'Shortened links hide the destination until opened, so check who sent them first.',
      ],
      am: [
        'የተሳሳተ ፊደል ያላቸው (እንደ te1egram) ወይም በxn-- የሚጀምሩ ዶሜይኖች ታማኝ ብራንዶችን ያስመስላሉ።',
        'ብዙ ንዑስ-ዶሜይኖች የታወቀ ስም በግራ አስቀምጠው ትክክለኛውን የአጥቂው ዶሜይን በቀኝ ሊደብቁ ይችላሉ።',
        'አጭር ሊንኮች (shorteners) የመጨረሻውን አድራሻ ስለሚደብቁ መጀመሪያ የላከውን ሰው ያረጋግጡ።',
      ],
    },
  },
  {
    id: 'otp-safety',
    title: {
      en: 'Keep One-Time Passwords Private',
      am: 'የአንድ ጊዜ ኮዶችን (OTP) በሚስጥር ይያዙ',
    },
    category: {
      en: 'OTP Safety',
      am: 'የOTP ደህንነት',
    },
    summary: {
      en: 'A one-time password (OTP) or Telegram login code acts like a temporary key to your account or wallet.',
      am: 'የአንድ ጊዜ የይለፍ ቃል (OTP) ወይም የቴሌግራም መግቢያ ኮድ ለአካውንትዎ ወይም ለቦርሳዎ እንደ ቁልፍ ነው።',
    },
    points: {
      en: [
        'Legitimate support staff will never ask you to read out or forward an SMS verification code.',
        'Never enter an OTP on a page linked from an unexpected prize or confirmation message.',
        'If you receive an unrequested code, do not share it and review your recent account activity.',
      ],
      am: [
        'ትክክለኛ የድጋፍ ሰራተኞች የSMS ማረጋገጫ ኮድ እንዲያነቡ ወይም እንዲልኩ በፍጹም አይጠይቁም።',
        'ባልተጠበቀ የሽልማት ወይም የማረጋገጫ መልዕክት በተላከ ገጽ ላይ OTP አያስገቡ።',
        'ያልጠየቁት ኮድ ከደረሰዎት ለማንም ሳያጋሩ የአካውንትዎን የቅርብ ጊዜ እንቅስቃሴ ይፈትሹ።',
      ],
    },
  },
  {
    id: 'http-vs-https',
    title: {
      en: 'HTTP vs. HTTPS Explained',
      am: 'የHTTP እና HTTPS ልዩነት',
    },
    category: {
      en: 'Encryption',
      am: 'ምስጠራ',
    },
    summary: {
      en: 'HTTPS encrypts data moving between your phone and a website using TLS, while HTTP sends it in plain text.',
      am: 'HTTPS በስልክዎ እና በድህረ-ገጹ መካከል የሚላከውን መረጃ ይመሰጥራል፤ HTTP ግን በግልጽ ይልካል።',
    },
    points: {
      en: [
        'Avoid entering personal details or credentials on HTTP websites without encryption.',
        'HTTPS only secures the connection — a deceptive phishing site can still use HTTPS.',
        'Check both the encryption indicator and the exact domain spelling before trusting a page.',
      ],
      am: [
        'በHTTP ድህረ-ገጾች ላይ የግል መረጃ ወይም የይለፍ ቃል ከማስገባት ይቆጠቡ።',
        'HTTPS ግንኙነቱን ብቻ ነው የሚጠብቀው፤ የማጭበርበር ገጾችም HTTPS ሊጠቀሙ ይችላሉ።',
        'አንድን ገጽ ከማመንዎ በፊት የHTTPS ምልክቱንና ትክክለኛውን የዶሜይን ስም በአንድነት ያረጋግጡ።',
      ],
    },
  },
  {
    id: 'safe-browsing',
    title: {
      en: 'Everyday Safe Browsing Habits',
      am: 'የዕለት ተዕለት ደህንነቱ የተጠበቀ የአጠቃቀም ልምድ',
    },
    category: {
      en: 'Best Practices',
      am: 'ምርጥ ልምዶች',
    },
    summary: {
      en: 'A few calm habits reduce everyday risk when browsing links shared across social platforms.',
      am: 'ቀላል ጥንቃቄዎች በማህበራዊ ሚዲያ የሚጋሩ አጠራጣሪ ሊንኮች የሚያመጡትን አደጋ በእጅጉ ይቀንሳሉ።',
    },
    points: {
      en: [
        'Keep your phone operating system, Telegram app, and browser updated to receive security patches.',
        'Download apps only from trusted official stores rather than APK files posted in channels.',
        'When unsure about a link, leave it unopened and verify independently.',
      ],
      am: [
        'ስልክዎን፣ የቴሌግራም መተግበሪያዎን እና ብራውዘርዎን ሁልጊዜ ወደ አዲሱ ስሪት ያዘምኑ።',
        'በቻናሎች የሚለጠፉ የAPK ፋይሎችን ከመጫን ይልቅ መተግበሪያዎችን ከታመኑ ኦፊሴላዊ መደብሮች ብቻ ያውርዱ።',
        'ስለአንድ ሊንክ እርግጠኛ ካልሆኑ ሳይከፍቱት ይተዉት እና በሌላ መንገድ ያረጋግጡ።',
      ],
    },
  },
];
