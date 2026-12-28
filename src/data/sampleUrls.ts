export interface SampleUrlItem {
  label: string;
  url: string;
  expectedRisk: 'Low' | 'Medium' | 'High' | 'Invalid';
  note: string;
}

export const SAMPLE_URLS: SampleUrlItem[] = [
  {
    label: 'Clean HTTPS',
    url: 'https://www.aau.edu.et/academics',
    expectedRisk: 'Low',
    note: 'No configured indicators triggered',
  },
  {
    label: 'HTTP Only',
    url: 'http://example.org/notices/schedule',
    expectedRisk: 'Low',
    note: 'HTTP scheme (+10)',
  },
  {
    label: 'Shortener + Keyword',
    url: 'https://bit.ly/claim-reward-2026',
    expectedRisk: 'Medium',
    note: 'Shortener (+15) + Keyword (+15)',
  },
  {
    label: 'Punycode + HTTP',
    url: 'http://xn--pple-43d.com/login',
    expectedRisk: 'Medium',
    note: 'Punycode (+20) + HTTP (+10)',
  },
  {
    label: 'IP Host + Keyword',
    url: 'http://198.51.100.24/verify-account',
    expectedRisk: 'High',
    note: 'IP host (+35) + Keyword (+15) + HTTP (+10)',
  },
  {
    label: '@ Spoofed Host',
    url: 'https://trusted-bank.et@evil.example/update-password',
    expectedRisk: 'High',
    note: '@ authority (+30) + Keyword (+15) — check host',
  },
  {
    label: 'Excessive Subdomains',
    url: 'http://login.secure.portal.verify.example.com/account-confirmation',
    expectedRisk: 'Medium',
    note: 'Subdomains (+10) + Keyword (+15) + HTTP (+10)',
  },
  {
    label: 'Malformed Input',
    url: 'javascript:alert(1)',
    expectedRisk: 'Invalid',
    note: 'Safely rejected without crashing',
  },
];

export const SAMPLE_SHARED_MESSAGES = [
  {
    source: 'Telegram Message',
    text: 'Urgent notice: Please confirm your student grant today at https://bit.ly/verify-account-now before 5 PM.',
  },
  {
    source: 'SMS Alert',
    text: 'Congratulations! You won a mobile bonus. Claim at http://203.0.113.15/free-prize immediately.',
  },
  {
    source: 'No Link Text',
    text: 'Hello, are we still meeting at the library after class today?',
  },
];
