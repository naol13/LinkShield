import {
  DetectedIndicator,
  RiskLevel,
  RuleDefinition,
  ScanResult,
} from './types.ts';
import { validateAndParseUrl } from './urlValidator.ts';

export const DETECTION_RULES: RuleDefinition[] = [
  {
    id: 'telegram_login_qr',
    title: 'Telegram Session Login Link / QR',
    weight: 50,
    summary: 'Deep link can authorize full attacker access to your Telegram account.',
    detectionBehavior: 'Detects tg://login deep links commonly embedded inside hijack QR codes.',
    explanation:
      'This link attempts to sign in a new device to a Telegram account. Never scan or tap login QR links from strangers.',
    group: 'telegram',
  },
  {
    id: 'telegram_lookalike',
    title: 'Telegram Lookalike Domain',
    weight: 35,
    summary: 'Domain imitates official Telegram addresses to steal login codes.',
    detectionBehavior: 'Flags hostnames resembling telegram/t.me that are not official Telegram domains.',
    explanation:
      'This website imitates Telegram to trick you into entering your phone number, 5-digit login code, or 2FA password.',
    group: 'telegram',
  },
  {
    id: 'ip_hostname',
    title: 'IP Address Hostname',
    weight: 35,
    summary: 'Host is an IPv4 or IPv6 address instead of a domain name.',
    detectionBehavior: 'Checks whether the parsed authority hostname is a literal IPv4 or IPv6 address.',
    explanation: 'The URL uses an IP address instead of a conventional domain name.',
    group: 'core',
  },
  {
    id: 'at_authority',
    title: '@ Character in Authority',
    weight: 30,
    summary: 'User-info syntax can disguise the actual destination host.',
    detectionBehavior: 'Inspects the authority section before path/query delimiters for @ user-info syntax.',
    explanation: 'The URL contains an @ character that may make the destination difficult to recognize.',
    group: 'core',
  },
  {
    id: 'telegram_hijack_lure',
    title: 'Telegram Bot / Mini-App Hijack Lure',
    weight: 25,
    summary: 'Telegram link contains vote, giveaway, premium, or login-verification lures.',
    detectionBehavior: 'Checks t.me, telegram.me, and tg:// paths/queries for common account-takeover triggers.',
    explanation:
      'Attackers spread fake voting contests, free Premium/Stars gifts, and verification bots inside Telegram groups to hijack accounts.',
    group: 'telegram',
  },
  {
    id: 'punycode_hostname',
    title: 'Punycode Hostname',
    weight: 20,
    summary: 'Internationalized domain label encoded with xn-- prefix.',
    detectionBehavior: 'Checks each dot-separated label in the parsed hostname for the xn-- prefix.',
    explanation: 'The hostname uses an internationalized domain representation that should be inspected carefully.',
    group: 'core',
  },
  {
    id: 'suspicious_keyword',
    title: 'Suspicious Keyword Match',
    weight: 15,
    summary: 'Contains wording commonly seen in deceptive login or reward links.',
    detectionBehavior: 'Scans normalized hostname, path, and query text against the configured phishing keyword list.',
    explanation: 'The URL contains words sometimes associated with deceptive login or reward messages.',
    group: 'core',
  },
  {
    id: 'url_shortener',
    title: 'Known URL Shortener',
    weight: 15,
    summary: 'Shortened domain obscures the true final destination.',
    detectionBehavior: 'Compares normalized hostname against known shorteners using exact or subdomain-boundary matching.',
    explanation: 'The shortened address may hide its final destination.',
    group: 'core',
  },
  {
    id: 'excessive_subdomains',
    title: 'Excessive Subdomains',
    weight: 10,
    summary: 'Three or more subdomains before the registrable domain.',
    detectionBehavior: 'Counts hostname labels excluding the registrable domain (respecting multi-part suffixes like .com.et).',
    explanation: 'The URL contains multiple subdomains that may make the destination difficult to recognize.',
    group: 'core',
  },
  {
    id: 'http_scheme',
    title: 'Unencrypted HTTP Scheme',
    weight: 10,
    summary: 'Uses HTTP rather than encrypted HTTPS transport.',
    detectionBehavior: 'Checks whether the normalized URL scheme is http instead of https.',
    explanation: 'The connection does not use TLS encryption. HTTP alone does not prove phishing.',
    group: 'core',
  },
];

export const SUSPICIOUS_KEYWORDS: string[] = [
  'verify-account',
  'free-prize',
  'claim-reward',
  'update-password',
  'account-confirmation',
  'confirm-account',
  'reset-password',
  'suspended-account',
  'urgent-action',
  'bank-login',
  'claim-bonus',
  'otp-verify',
  'wallet-verify',
  'security-alert',
  'free-gift',
  'win-prize',
];

export const URL_SHORTENERS: string[] = [
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'buff.ly',
  'rebrand.ly',
  'cutt.ly',
  'rb.gy',
  'shorturl.at',
  'tiny.cc',
  'bl.ink',
  'lnkd.in',
  's.id',
  'v.gd',
  'cli.re',
];

const OFFICIAL_TELEGRAM_HOSTS = new Set([
  't.me',
  'telegram.me',
  'telegram.org',
  'telegram.dog',
  'web.telegram.org',
  'core.telegram.org',
  'desktop.telegram.org',
]);

const TELEGRAM_LOOKALIKE_PATTERNS: RegExp[] = [
  /te1egram/i,
  /telegrarn/i,
  /telegrm/i,
  /telegran/i,
  /telgram/i,
  /t-me\./i,
  /t\.me-/i,
  /telegram[-_.]?(login|verify|auth|secure|web|premium|stars|vote|gift|bot|support|update|app|code|2fa)/i,
  /\btg[-_](login|verify|auth|vote|gift|premium|stars|support|web|app|code)/i,
  /telegram/i,
];

const TELEGRAM_HIJACK_LURES: string[] = [
  'startapp=',
  'tgwebapp',
  'vote',
  'free-premium',
  'premium-gift',
  'telegram-stars',
  'stars',
  'airdrop',
  'giveaway',
  'claim',
  'verify',
  'login',
  '2fa',
  'session',
  'otp',
  'bonus',
  'reward',
  'wallet',
  'contest',
  'win',
  'gift',
];

const MULTI_PART_SUFFIXES = new Set([
  'com.et',
  'gov.et',
  'edu.et',
  'org.et',
  'net.et',
  'co.uk',
  'ac.uk',
  'gov.uk',
  'org.uk',
  'com.au',
  'co.ke',
  'co.za',
  'com.ng',
]);

export function isOfficialTelegramHost(hostname: string): boolean {
  if (OFFICIAL_TELEGRAM_HOSTS.has(hostname)) return true;
  return hostname.endsWith('.telegram.org');
}

export function classifyRiskScore(score: number): {
  level: RiskLevel;
  meaning: string;
  recommendation: string;
} {
  if (score >= 50) {
    return {
      level: 'High',
      meaning: 'Multiple or higher-weight threat indicators were detected.',
      recommendation:
        'Do not enter your phone number, Telegram login code, OTP, or passwords here. Close this prompt and verify directly through an official app.',
    };
  }
  if (score >= 25) {
    return {
      level: 'Medium',
      meaning: 'Some suspicious indicators were detected.',
      recommendation:
        'Proceed with caution. Double-check the actual domain name and confirm the message directly with the sender before opening the link.',
    };
  }
  return {
    level: 'Low',
    meaning: 'Few or no configured suspicious indicators were detected.',
    recommendation:
      'Stay alert even when few warning signs appear. Confirm you trust the sender and avoid sharing passwords or one-time codes unexpectedly.',
  };
}

function safeDecodeForMatching(value: string): string {
  try {
    return decodeURIComponent(value).toLowerCase();
  } catch {
    return value.toLowerCase();
  }
}

function countSubdomains(hostname: string): number {
  const labels = hostname.split('.').filter(Boolean);
  if (labels.length <= 2) {
    return 0;
  }
  const lastTwo = `${labels[labels.length - 2]}.${labels[labels.length - 1]}`;
  const registrableLabels = MULTI_PART_SUFFIXES.has(lastTwo) ? 3 : 2;
  return Math.max(0, labels.length - registrableLabels);
}

function matchesShortener(hostname: string): string | null {
  for (const domain of URL_SHORTENERS) {
    if (hostname === domain || hostname.endsWith(`.${domain}`)) {
      return domain;
    }
  }
  return null;
}

export function formatScanTimestamp(date = new Date()): string {
  return date.toISOString();
}

export function formatReadableDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return iso;
  }
  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export type AnalyzeOutcome =
  | { ok: true; result: ScanResult }
  | { ok: false; error: string };

export function analyzeUrl(rawInput: string): AnalyzeOutcome {
  const validation = validateAndParseUrl(rawInput);
  if (!validation.valid || !validation.hostname || !validation.scheme || !validation.normalizedUrl) {
    return { ok: false, error: validation.error || 'Please enter a valid HTTP, HTTPS, or tg:// URL.' };
  }

  const { hostname, scheme, hasUserInfo, pathAndQuery = '', isIpv4, isIpv6, normalizedUrl } =
    validation;

  const detectedIndicators: DetectedIndicator[] = [];
  const decodedPath = safeDecodeForMatching(pathAndQuery);
  let isTelegramThreat = false;

  // Telegram deep link: session login QR attack (+50 pts)
  if (scheme === 'tg') {
    const action = hostname.replace('tg://', '');
    if (action === 'login' || decodedPath.includes('token=')) {
      isTelegramThreat = true;
      detectedIndicators.push({
        id: 'telegram_login_qr',
        title: 'Telegram Session Login Link / QR',
        weight: 50,
        matchedDetail: 'tg://login (grants device session access)',
        explanation:
          'This link tries to sign a new device into a Telegram account. Attackers use it to steal accounts without your password.',
      });
    } else {
      const matchedLures = TELEGRAM_HIJACK_LURES.filter((term) => decodedPath.includes(term));
      if (matchedLures.length > 0) {
        isTelegramThreat = true;
        detectedIndicators.push({
          id: 'telegram_hijack_lure',
          title: 'Telegram Bot / Mini-App Hijack Lure',
          weight: 25,
          matchedDetail: matchedLures.slice(0, 3).join(', '),
          explanation:
            'Attackers spread fake voting contests, free Premium/Stars gifts, and verification bots in Telegram groups to hijack accounts.',
        });
      }
    }
  } else {
    // Web URL rules (7 core SRS rules + 2 Telegram hijack rules)

    // Telegram lookalike domain (+35 pts)
    if (!isIpv4 && !isIpv6 && !isOfficialTelegramHost(hostname)) {
      const isLookalike = TELEGRAM_LOOKALIKE_PATTERNS.some((pattern) => pattern.test(hostname));
      if (isLookalike) {
        isTelegramThreat = true;
        detectedIndicators.push({
          id: 'telegram_lookalike',
          title: 'Telegram Lookalike Domain',
          weight: 35,
          matchedDetail: hostname,
          explanation:
            'This domain imitates Telegram to trick you into entering your phone number, 5-digit login code, or 2FA password.',
        });
      }
    }

    // Telegram official host carrying high-risk hijack lure (+25 pts)
    if (!isIpv4 && !isIpv6 && isOfficialTelegramHost(hostname)) {
      const matchedLures = TELEGRAM_HIJACK_LURES.filter((term) => decodedPath.includes(term));
      if (matchedLures.length > 0) {
        isTelegramThreat = true;
        detectedIndicators.push({
          id: 'telegram_hijack_lure',
          title: 'Telegram Bot / Mini-App Hijack Lure',
          weight: 25,
          matchedDetail: matchedLures.slice(0, 3).join(', '),
          explanation:
            'This Telegram link matches lures used in group hijack campaigns (fake votes, gifts, Stars, or account verification). Verify the sender before interacting.',
        });
      }
    }

    // 1. IP Address Hostname (35 pts)
    if (isIpv4 || isIpv6) {
      detectedIndicators.push({
        id: 'ip_hostname',
        title: 'IP Address Hostname',
        weight: 35,
        matchedDetail: hostname,
        explanation: 'The URL uses an IP address instead of a conventional domain name.',
      });
    }

    // 2. @ Character in Authority (30 pts)
    if (hasUserInfo) {
      detectedIndicators.push({
        id: 'at_authority',
        title: '@ Character in Authority',
        weight: 30,
        matchedDetail: `Actual host: ${hostname}`,
        explanation:
          'The URL contains an @ character that may make the destination difficult to recognize.',
      });
    }

    // 3. Punycode Hostname (20 pts)
    if (!isIpv4 && !isIpv6) {
      const punyLabels = hostname.split('.').filter((label) => label.startsWith('xn--'));
      if (punyLabels.length > 0) {
        detectedIndicators.push({
          id: 'punycode_hostname',
          title: 'Punycode Hostname',
          weight: 20,
          matchedDetail: punyLabels.join(', '),
          explanation:
            'The hostname uses an internationalized domain representation that should be inspected carefully.',
        });
      }
    }

    // 4. Suspicious Keyword Match (15 pts — counted once)
    const haystack = `${hostname} ${decodedPath}`;
    const matchedKeywords = SUSPICIOUS_KEYWORDS.filter((kw) => haystack.includes(kw));
    if (matchedKeywords.length > 0) {
      detectedIndicators.push({
        id: 'suspicious_keyword',
        title: 'Suspicious Keyword Match',
        weight: 15,
        matchedDetail: matchedKeywords.slice(0, 3).join(', '),
        explanation:
          'The URL contains words sometimes associated with deceptive login or reward messages.',
      });
    }

    // 5. Known URL Shortener (15 pts)
    if (!isIpv4 && !isIpv6) {
      const shortener = matchesShortener(hostname);
      if (shortener) {
        detectedIndicators.push({
          id: 'url_shortener',
          title: 'Known URL Shortener',
          weight: 15,
          matchedDetail: shortener,
          explanation: 'The shortened address may hide its final destination.',
        });
      }
    }

    // 6. Excessive Subdomains (10 pts)
    if (!isIpv4 && !isIpv6) {
      const subCount = countSubdomains(hostname);
      if (subCount >= 3) {
        detectedIndicators.push({
          id: 'excessive_subdomains',
          title: 'Excessive Subdomains',
          weight: 10,
          matchedDetail: `${subCount} subdomains before domain`,
          explanation:
            'The URL contains multiple subdomains that may make the destination difficult to recognize.',
        });
      }
    }

    // 7. HTTP Scheme (10 pts)
    if (scheme === 'http') {
      detectedIndicators.push({
        id: 'http_scheme',
        title: 'Unencrypted HTTP Scheme',
        weight: 10,
        matchedDetail: 'http:// (no TLS)',
        explanation:
          'The connection does not use TLS encryption. HTTP alone does not prove phishing.',
      });
    }
  }

  const rawScore = detectedIndicators.reduce((sum, item) => sum + item.weight, 0);
  const riskScore = Math.min(100, rawScore);
  const classification = classifyRiskScore(riskScore);

  return {
    ok: true,
    result: {
      url: rawInput.trim(),
      normalizedUrl,
      hostname,
      scheme,
      riskScore,
      riskLevel: classification.level,
      isTelegramThreat,
      classificationMeaning: classification.meaning,
      recommendation: isTelegramThreat
        ? 'Never enter your Telegram phone number, 5-digit SMS/app login code, or 2FA password through any link. If already clicked, open Telegram Settings → Devices and terminate unknown sessions immediately.'
        : classification.recommendation,
      disclaimer:
        'Combined heuristic assessment — not a guaranteed verdict. Always verify unfamiliar links independently.',
      detectedIndicators,
      scanDate: formatScanTimestamp(),
    },
  };
}
