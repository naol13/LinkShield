import { analyzeUrl } from '../scanner/urlAnalyzer.ts';
import { extractCandidateUrl } from '../scanner/urlExtractor.ts';
import { RiskLevel, RuleId } from '../scanner/types.ts';

export interface SrsTestCase {
  id: string;
  category: 'Functional' | 'Security' | 'Invalid Input';
  scenario: string;
  input: string;
  kind: 'analyze' | 'extract';
  expectedValid?: boolean;
  expectedScore?: number;
  expectedLevel?: RiskLevel;
  expectedHost?: string;
  expectedIndicator?: RuleId;
  expectedNoSecret?: string;
  expectedNormalized?: string;
  expectedExtract?: string | null;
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

    return {
      test,
      passed: checks.every(Boolean),
      actualSummary: notes.join(' · '),
    };
  });
}
