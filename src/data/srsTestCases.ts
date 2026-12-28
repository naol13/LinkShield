import { analyzeUrl } from '../scanner/urlAnalyzer.ts';
import { extractAllCandidateUrls, extractCandidateUrl } from '../scanner/urlExtractor.ts';
import { sanitizeUrlForSharing } from '../scanner/urlValidator.ts';
import { RiskLevel, RuleId } from '../scanner/types.ts';

export interface SrsTestCase {
  id: string;
  category: 'Functional' | 'Security' | 'Telegram' | 'Invalid Input';
  scenario: string;
  input: string;
  kind: 'analyze' | 'extract' | 'extract_all' | 'sanitize';
  expectedValid?: boolean;
  expectedScore?: number;
  expectedLevel?: RiskLevel;
  expectedHost?: string;
  expectedIndicator?: RuleId;
  expectedNoSecret?: string;
  expectedNormalized?: string;
  expectedExtract?: string | null;
  expectedCount?: number;
  expectedTelegramThreat?: boolean;
}

export interface TestCaseResult {
  test: SrsTestCase;
  passed: boolean;
  actualSummary: string;
}

export const SRS_TEST_CASES: SrsTestCase[] = [
  {
    id: 'TC-002',
    category: 'Invalid Input',
    scenario: 'Reject empty or whitespace-only input',
    input: '   ',
    kind: 'analyze',
    expectedValid: false,
  },
  {
    id: 'TC-003a',
    category: 'Invalid Input',
    scenario: 'Reject plain text / malformed URL',
    input: 'not-a-valid-url',
    kind: 'analyze',
    expectedValid: false,
  },
  {
    id: 'TC-003b',
    category: 'Invalid Input',
    scenario: 'Reject unsupported ftp:// scheme',
    input: 'ftp://example.com/file.pdf',
    kind: 'analyze',
    expectedValid: false,
  },
  {
    id: 'TC-003c',
    category: 'Invalid Input',
    scenario: 'Reject javascript: URI safely',
    input: 'javascript:alert(1)',
    kind: 'analyze',
    expectedValid: false,
  },
  {
    id: 'TC-003d',
    category: 'Security',
    scenario: 'Reject backslash authority confusion spoof',
    input: 'https://trusted.com\\@evil.example/login',
    kind: 'analyze',
    expectedValid: false,
  },
  {
    id: 'TC-004',
    category: 'Functional',
    scenario: 'Clean HTTPS link returns Low with disclaimer',
    input: 'https://www.aau.edu.et/academics',
    kind: 'analyze',
    expectedValid: true,
    expectedScore: 0,
    expectedLevel: 'Low',
  },
  {
    id: 'TC-005a',
    category: 'Functional',
    scenario: 'Detect IPv4 address used as hostname',
    input: 'https://198.51.100.24/info',
    kind: 'analyze',
    expectedValid: true,
    expectedIndicator: 'ip_hostname',
    expectedScore: 35,
  },
  {
    id: 'TC-005b',
    category: 'Functional',
    scenario: 'Detect IPv6 literal used as hostname',
    input: 'https://[2001:db8::1]/info',
    kind: 'analyze',
    expectedValid: true,
    expectedIndicator: 'ip_hostname',
    expectedScore: 35,
  },
  {
    id: 'TC-006',
    category: 'Functional',
    scenario: 'Detect @ user-info and inspect real host',
    input: 'https://trusted-bank.et@evil.example/update-password',
    kind: 'analyze',
    expectedValid: true,
    expectedHost: 'evil.example',
    expectedIndicator: 'at_authority',
    expectedScore: 45,
  },
  {
    id: 'TC-007a',
    category: 'Functional',
    scenario: 'Detect suspicious keyword in path',
    input: 'https://example.com/verify-account',
    kind: 'analyze',
    expectedValid: true,
    expectedIndicator: 'suspicious_keyword',
    expectedScore: 15,
  },
  {
    id: 'TC-007b',
    category: 'Functional',
    scenario: 'Deduplicate multiple keywords (counted once)',
    input: 'https://example.com/verify-account/free-prize/claim-reward',
    kind: 'analyze',
    expectedValid: true,
    expectedScore: 15,
  },
  {
    id: 'TC-008a',
    category: 'Functional',
    scenario: 'Detect known URL shortener domain',
    input: 'https://bit.ly/claim-reward',
    kind: 'analyze',
    expectedValid: true,
    expectedIndicator: 'url_shortener',
    expectedScore: 30,
    expectedLevel: 'Medium',
  },
  {
    id: 'TC-008b',
    category: 'Functional',
    scenario: 'Avoid false positive on suffix lookalike',
    input: 'https://notbit.ly/page',
    kind: 'analyze',
    expectedValid: true,
    expectedScore: 0,
  },
  {
    id: 'TC-009',
    category: 'Functional',
    scenario: 'Detect Punycode (xn--) hostname',
    input: 'http://xn--pple-43d.com/login',
    kind: 'analyze',
    expectedValid: true,
    expectedIndicator: 'punycode_hostname',
    expectedScore: 30,
  },
  {
    id: 'TC-010',
    category: 'Functional',
    scenario: 'Detect unencrypted HTTP scheme',
    input: 'http://example.org/schedule',
    kind: 'analyze',
    expectedValid: true,
    expectedIndicator: 'http_scheme',
    expectedScore: 10,
  },
  {
    id: 'TC-015',
    category: 'Functional',
    scenario: 'Extract candidate URL from shared message',
    input: 'Urgent notice: check https://bit.ly/verify-account-now!',
    kind: 'extract',
    expectedExtract: 'https://bit.ly/verify-account-now',
  },
  {
    id: 'TC-016',
    category: 'Invalid Input',
    scenario: 'Handle shared text containing no URL',
    input: 'Hello, are we still meeting at the library today?',
    kind: 'extract',
    expectedExtract: null,
  },
  {
    id: 'ST-001',
    category: 'Security',
    scenario: 'Safely reject excessively long URL (>2048 chars)',
    input: `https://example.com/${'a'.repeat(2100)}`,
    kind: 'analyze',
    expectedValid: false,
  },
  {
    id: 'ST-002',
    category: 'Security',
    scenario: 'Parse percent-encoded suspicious keyword',
    input: 'https://example.com/verify%2Daccount',
    kind: 'analyze',
    expectedValid: true,
    expectedIndicator: 'suspicious_keyword',
    expectedScore: 15,
  },
  {
    id: 'ST-003',
    category: 'Security',
    scenario: 'Reject malformed IPv6 literal without crash',
    input: 'http://[2001:db8::1/',
    kind: 'analyze',
    expectedValid: false,
  },
  {
    id: 'ST-004',
    category: 'Security',
    scenario: 'Evaluate real host with trusted prefix text',
    input: 'https://cbebirr.com.et.evil.example/verify-account',
    kind: 'analyze',
    expectedValid: true,
    expectedHost: 'cbebirr.com.et.evil.example',
    expectedIndicator: 'suspicious_keyword',
  },
  {
    id: 'ST-005',
    category: 'Security',
    scenario: 'Handle multiple @ symbols using last host',
    input: 'https://a@b@198.51.100.10/',
    kind: 'analyze',
    expectedValid: true,
    expectedHost: '198.51.100.10',
    expectedScore: 65,
    expectedLevel: 'High',
  },
  {
    id: 'ST-006',
    category: 'Security',
    scenario: 'Reject SQL injection string safely',
    input: "' OR 1=1; DROP TABLE scan_history;--",
    kind: 'analyze',
    expectedValid: false,
  },
  {
    id: 'ST-007',
    category: 'Security',
    scenario: 'Redact user-info password in normalized output',
    input: 'https://alice:secretPass123@example.com/account',
    kind: 'analyze',
    expectedValid: true,
    expectedNoSecret: 'secretPass123',
  },
  {
    id: 'NORM-1',
    category: 'Functional',
    scenario: 'Lowercase scheme/host and drop default :443 port',
    input: 'HTTPS://EXAMPLE.COM:443/home',
    kind: 'analyze',
    expectedValid: true,
    expectedNormalized: 'https://example.com/home',
  },
  // ---- v2.0 Telegram Hijack & Multi-Link Tests ----
  {
    id: 'TG-001',
    category: 'Telegram',
    scenario: 'Flag tg://login QR session-hijack deep link as High',
    input: 'tg://login?token=AQIDBAUGBwg',
    kind: 'analyze',
    expectedValid: true,
    expectedIndicator: 'telegram_login_qr',
    expectedScore: 50,
    expectedLevel: 'High',
    expectedTelegramThreat: true,
  },
  {
    id: 'TG-002',
    category: 'Telegram',
    scenario: 'Detect Telegram lookalike domain (te1egram)',
    input: 'https://te1egram-verify.example/login',
    kind: 'analyze',
    expectedValid: true,
    expectedIndicator: 'telegram_lookalike',
    expectedScore: 35,
    expectedLevel: 'Medium',
    expectedTelegramThreat: true,
  },
  {
    id: 'TG-003',
    category: 'Telegram',
    scenario: 'Flag official t.me link carrying vote/gift hijack lure',
    input: 'https://t.me/free_premium_gift_bot?startapp=vote',
    kind: 'analyze',
    expectedValid: true,
    expectedIndicator: 'telegram_hijack_lure',
    expectedScore: 25,
    expectedLevel: 'Medium',
    expectedTelegramThreat: true,
  },
  {
    id: 'TG-004',
    category: 'Telegram',
    scenario: 'Avoid false positive on clean official telegram.org',
    input: 'https://telegram.org/faq',
    kind: 'analyze',
    expectedValid: true,
    expectedScore: 0,
    expectedLevel: 'Low',
    expectedTelegramThreat: false,
  },
  {
    id: 'TG-005',
    category: 'Telegram',
    scenario: 'Normalize bare t.me/ link pasted from Telegram chat',
    input: 't.me/free_gift_bot?startapp=vote',
    kind: 'analyze',
    expectedValid: true,
    expectedHost: 't.me',
    expectedIndicator: 'telegram_hijack_lure',
    expectedTelegramThreat: true,
  },
  {
    id: 'ML-001',
    category: 'Telegram',
    scenario: 'Extract multiple links from Telegram group message',
    input: 'Read https://telegram.org/faq then vote at t.me/contest_bot?startapp=vote or tg://login?token=xyz',
    kind: 'extract_all',
    expectedCount: 3,
  },
  {
    id: 'SEC-008',
    category: 'Security',
    scenario: 'Strip embedded credentials before sharing to community feed',
    input: 'https://user:myTopSecret@evil.example/login',
    kind: 'sanitize',
    expectedNoSecret: 'myTopSecret',
    expectedNormalized: 'https://evil.example/login',
  },
];

export function runAllSrsTests(): TestCaseResult[] {
  return SRS_TEST_CASES.map((test) => {
    if (test.kind === 'extract') {
      const extracted = extractCandidateUrl(test.input);
      const passed = extracted === test.expectedExtract;
      return {
        test,
        passed,
        actualSummary: extracted ? `Extracted: ${extracted}` : 'No URL found (null)',
      };
    }

    if (test.kind === 'extract_all') {
      const list = extractAllCandidateUrls(test.input);
      const passed = list.length === test.expectedCount;
      return {
        test,
        passed,
        actualSummary: `Found ${list.length} link${list.length === 1 ? '' : 's'}: ${list.join(', ')}`,
      };
    }

    if (test.kind === 'sanitize') {
      const cleaned = sanitizeUrlForSharing(test.input);
      const checks: boolean[] = [];
      if (test.expectedNoSecret) checks.push(!cleaned.includes(test.expectedNoSecret));
      if (test.expectedNormalized) checks.push(cleaned === test.expectedNormalized);
      return {
        test,
        passed: checks.every(Boolean),
        actualSummary: `Sanitized: ${cleaned}`,
      };
    }

    const res = analyzeUrl(test.input);
    if (!res.ok) {
      const passed = test.expectedValid === false;
      return {
        test,
        passed,
        actualSummary: `Rejected: ${res.error}`,
      };
    }

    const checks: boolean[] = [test.expectedValid === true];
    const notes: string[] = [`${res.result.riskLevel} (${res.result.riskScore}/100)`];

    if (test.expectedScore !== undefined) checks.push(res.result.riskScore === test.expectedScore);
    if (test.expectedLevel) checks.push(res.result.riskLevel === test.expectedLevel);
    if (test.expectedHost) {
      checks.push(res.result.hostname === test.expectedHost);
      notes.push(`host=${res.result.hostname}`);
    }
    if (test.expectedIndicator) {
      checks.push(res.result.detectedIndicators.some((i) => i.id === test.expectedIndicator));
    }
    if (test.expectedNoSecret) {
      checks.push(!res.result.normalizedUrl.includes(test.expectedNoSecret));
      notes.push('credentials redacted');
    }
    if (test.expectedNormalized) {
      checks.push(res.result.normalizedUrl === test.expectedNormalized);
      notes.push(res.result.normalizedUrl);
    }
    if (test.expectedTelegramThreat !== undefined) {
      checks.push(res.result.isTelegramThreat === test.expectedTelegramThreat);
      if (res.result.isTelegramThreat) notes.push('Telegram alert');
    }

    return {
      test,
      passed: checks.every(Boolean),
      actualSummary: notes.join(' · '),
    };
  });
}
