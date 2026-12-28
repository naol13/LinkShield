export interface SampleUrlItem {
  label: string;
  url: string;
  expectedRisk: 'Low' | 'Medium' | 'High' | 'Invalid';
  note: string;
  group?: 'core' | 'telegram';
}

export const SAMPLE_URLS: SampleUrlItem[] = [
  {
    label: 'Telegram Login QR',
    url: 'tg://login?token=demo_session_token_9x2',
    expectedRisk: 'High',
    note: 'Session hijack deep link (+50)',
    group: 'telegram',
  },
  {
    label: 'Telegram Lookalike',
    url: 'https://te1egram-verify.example/login',
    expectedRisk: 'Medium',
    note: 'Lookalike Telegram domain (+35)',
    group: 'telegram',
  },
  {
    label: 't.me Vote / Gift Lure',
    url: 'https://t.me/free_premium_gift_bot?startapp=vote',
    expectedRisk: 'Medium',
    note: 'Official host with hijack lure (+25)',
    group: 'telegram',
  },
  {
    label: 'Clean HTTPS',
    url: 'https://www.aau.edu.et/academics',
    expectedRisk: 'Low',
    note: 'No configured indicators triggered',
    group: 'core',
  },
  {
    label: 'Shortener + Keyword',
    url: 'https://bit.ly/claim-reward-2026',
    expectedRisk: 'Medium',
    note: 'Shortener (+15) + Keyword (+15)',
    group: 'core',
  },
  {
    label: 'IP Host + Keyword',
    url: 'http://198.51.100.24/verify-account',
    expectedRisk: 'High',
    note: 'IP host (+35) + Keyword (+15) + HTTP (+10)',
    group: 'core',
  },
  {
    label: '@ Spoofed Host',
    url: 'https://trusted-bank.et@evil.example/update-password',
    expectedRisk: 'High',
    note: '@ authority (+30) + Keyword (+15) — check host',
    group: 'core',
  },
  {
    label: 'Malformed Input',
    url: 'javascript:alert(1)',
    expectedRisk: 'Invalid',
    note: 'Safely rejected without crashing',
    group: 'core',
  },
];

export const SAMPLE_SHARED_MESSAGES = [
  {
    source: 'Telegram Group (2 Links)',
    text: 'Check our group rules at https://telegram.org/faq and please vote for my cousin in this contest: t.me/free_premium_gift_bot?startapp=vote before tonight!',
  },
  {
    source: 'Telegram Login Scam',
    text: 'Urgent verification! Tap this link to keep your Telegram channel active: https://te1egram-verify.example/verify-account',
  },
  {
    source: 'SMS Prize Alert',
    text: 'Congratulations! You won a mobile bonus. Claim at http://203.0.113.15/free-prize immediately.',
  },
  {
    source: 'No Link Text',
    text: 'Hello, are we still meeting at the library after class today?',
  },
];
