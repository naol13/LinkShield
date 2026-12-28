export type RiskLevel = 'Low' | 'Medium' | 'High';

export type RuleId =
  | 'ip_hostname'
  | 'at_authority'
  | 'punycode_hostname'
  | 'suspicious_keyword'
  | 'url_shortener'
  | 'excessive_subdomains'
  | 'http_scheme';

export interface RuleDefinition {
  id: RuleId;
  title: string;
  weight: number;
  summary: string;
  explanation: string;
  detectionBehavior: string;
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
  scheme: 'http' | 'https';
  riskScore: number;
  riskLevel: RiskLevel;
  classificationMeaning: string;
  recommendation: string;
  disclaimer: string;
  detectedIndicators: DetectedIndicator[];
  scanDate: string;
}

export interface ScanHistoryRecord extends ScanResult {
  id: number;
}

export interface ValidationOutcome {
  valid: boolean;
  error?: string;
  scheme?: 'http' | 'https';
  authority?: string;
  hasUserInfo?: boolean;
  hostname?: string;
  port?: string;
  pathAndQuery?: string;
  normalizedUrl?: string;
  isIpv4?: boolean;
  isIpv6?: boolean;
}
