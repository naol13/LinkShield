export type RiskLevel = 'Low' | 'Medium' | 'High';

export type RuleId =
  | 'ip_hostname'
  | 'at_authority'
  | 'punycode_hostname'
  | 'suspicious_keyword'
  | 'url_shortener'
  | 'excessive_subdomains'
  | 'http_scheme'
  | 'telegram_lookalike'
  | 'telegram_login_qr'
  | 'telegram_hijack_lure';

export type ScamCategory =
  | 'telegram_hijack'
  | 'bank_impersonation'
  | 'fake_prize'
  | 'otp_scam'
  | 'job_fraud'
  | 'malware'
  | 'other';

export interface RuleDefinition {
  id: RuleId;
  title: string;
  weight: number;
  summary: string;
  explanation: string;
  detectionBehavior: string;
  group: 'core' | 'telegram';
}

export interface DetectedIndicator {
  id: RuleId;
  title: string;
  weight: number;
  matchedDetail: string;
  explanation: string;
}

export interface ScanResult {
  url: string;
  normalizedUrl: string;
  hostname: string;
  scheme: 'http' | 'https' | 'tg';
  riskScore: number;
  riskLevel: RiskLevel;
  isTelegramThreat: boolean;
  classificationMeaning: string;
  recommendation: string;
  disclaimer: string;
  detectedIndicators: DetectedIndicator[];
  scanDate: string;
}

export interface ScanHistoryRecord extends ScanResult {
  id: number;
}

export interface ThreatIntelResult {
  status: 'loading' | 'flagged' | 'clean' | 'unconfigured' | 'offline' | 'unsupported_scheme' | 'rate_limited' | 'error';
  provider: string;
  matches: { threatType: string; platformType?: string }[];
  message: string;
  checkedAt?: string;
}

export interface CommunityReport {
  id: string;
  url: string;
  hostname: string;
  category: ScamCategory;
  note: string;
  riskScore: number;
  confirmationsCount: number;
  reporterUid: string;
  reporterName: string;
  status: 'active' | 'resolved';
  createdAtMs: number;
}

export interface ValidationOutcome {
  valid: boolean;
  error?: string;
  scheme?: 'http' | 'https' | 'tg';
  authority?: string;
  hasUserInfo?: boolean;
  hostname?: string;
  port?: string;
  pathAndQuery?: string;
  normalizedUrl?: string;
  isIpv4?: boolean;
  isIpv6?: boolean;
}
