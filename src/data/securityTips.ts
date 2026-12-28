export interface SecurityTip {
  id: string;
  title: string;
  category: string;
  summary: string;
  points: string[];
}

export const SECURITY_TIPS: SecurityTip[] = [
  {
    id: 'phishing-awareness',
    title: 'Recognizing Phishing Messages',
    category: 'Awareness',
    summary:
      'Phishing links often imitate banks, universities, mobile money services, or government portals to create urgency.',
    points: [
      'Be cautious when a message demands immediate action or threatens account suspension.',
      'Watch for prize giveaways, scholarships, or reward claims sent unexpectedly on Telegram, WhatsApp, or SMS.',
      'Contact the organization through a known phone number or official website rather than tapping the message link.',
    ],
  },
  {
    id: 'suspicious-urls',
    title: 'How to Read a Website Address',
    category: 'URL Inspection',
    summary:
      'Always read the domain name located right before the first single slash (/) and after any @ symbol.',
    points: [
      'Misspelled lookalikes or Punycode domains (starting with xn--) can mimic legitimate brands.',
      'Excessive subdomains may place a trusted name on the left while the real owner appears on the right.',
      'Shortened links hide the destination until opened, so check who sent them first.',
    ],
  },
  {
    id: 'password-protection',
    title: 'Protecting Your Passwords',
    category: 'Credentials',
    summary:
      'Your password should only ever be typed into the official app or website that you opened directly.',
    points: [
      'Use unique passwords for banking, email, and social messaging accounts.',
      'Never sign in through a form opened from an unverified group chat link.',
      'Enable two-step verification on messaging and email accounts whenever available.',
    ],
  },
  {
    id: 'otp-safety',
    title: 'Keep One-Time Passwords Private',
    category: 'OTP Safety',
    summary:
      'A one-time password (OTP) acts like a temporary key to your account or wallet.',
    points: [
      'Legitimate support staff will never ask you to read out or forward an SMS verification code.',
      'Never enter an OTP on a page linked from an unexpected prize or confirmation message.',
      'If you receive an unrequested code, do not share it and review your recent account activity.',
    ],
  },
  {
    id: 'http-vs-https',
    title: 'HTTP vs. HTTPS Explained',
    category: 'Encryption',
    summary:
      'HTTPS encrypts data moving between your phone and a website using TLS, while HTTP sends it in plain text.',
    points: [
      'Avoid entering personal details or credentials on HTTP websites without encryption.',
      'HTTPS only secures the connection — a deceptive phishing site can still use HTTPS.',
      'Check both the encryption indicator and the exact domain spelling before trusting a page.',
    ],
  },
  {
    id: 'safe-browsing',
    title: 'Everyday Safe Browsing Habits',
    category: 'Best Practices',
    summary:
      'A few calm habits reduce everyday risk when browsing links shared across social platforms.',
    points: [
      'Keep your phone operating system and browser updated to receive security patches.',
      'Download apps only from trusted official distribution sources.',
      'When unsure about a link, leave it unopened and verify independently.',
    ],
  },
];
