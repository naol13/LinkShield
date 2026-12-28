const CANDIDATE_URL_REGEX = /https?:\/\/[^\s<>"'`]+/gi;

/**
 * Extracts a single candidate HTTP/HTTPS URL from shared messaging text
 * (such as Telegram, WhatsApp, or SMS messages) for manual user review.
 */
export function extractCandidateUrl(sharedText: string): string | null {
  if (!sharedText || !sharedText.trim()) {
    return null;
  }

  const matches = sharedText.match(CANDIDATE_URL_REGEX);
  if (!matches || matches.length === 0) {
    return null;
  }

  const cleaned = matches[0].replace(/[),.;:!?\]}>]+$/, '');
  return cleaned.length > 0 ? cleaned : null;
}
