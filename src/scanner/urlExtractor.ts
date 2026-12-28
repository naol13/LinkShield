const MULTI_URL_REGEX = /(?:https?:\/\/|tg:\/\/|(?<![a-z0-9@])(?:t\.me|telegram\.me|telegram\.dog)\/)[^\s<>"'`]+/gi;

function cleanMatch(match: string): string {
  return match.replace(/[),.;:!?\]}>]+$/, '');
}

/**
 * Extracts all unique candidate links from a shared or pasted Telegram group,
 * channel, SMS, or WhatsApp message so hidden hijack links are never missed.
 */
export function extractAllCandidateUrls(sharedText: string): string[] {
  if (!sharedText || !sharedText.trim()) {
    return [];
  }

  const rawMatches = sharedText.match(MULTI_URL_REGEX);
  if (!rawMatches || rawMatches.length === 0) {
    return [];
  }

  const seen = new Set<string>();
  const results: string[] = [];

  for (const raw of rawMatches) {
    const cleaned = cleanMatch(raw);
    if (!cleaned) continue;
    const normalized = /^(t\.me|telegram\.me|telegram\.dog)\//i.test(cleaned)
      ? `https://${cleaned}`
      : cleaned;
    if (!seen.has(normalized.toLowerCase())) {
      seen.add(normalized.toLowerCase());
      results.push(normalized);
    }
  }

  return results;
}

/**
 * Extracts the first candidate URL from shared messaging text for manual review.
 */
export function extractCandidateUrl(sharedText: string): string | null {
  const all = extractAllCandidateUrls(sharedText);
  return all.length > 0 ? all[0] : null;
}
