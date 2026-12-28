import { ValidationOutcome } from './types.ts';

export const MAX_URL_LENGTH = 2048;

const IPV4_PATTERN =
  /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;

const CONTROL_CHAR_PATTERN = /[\u0000-\u001F\u007F]/;

export function isValidIpv4(host: string): boolean {
  return IPV4_PATTERN.test(host);
}

export function isValidIpv6Literal(host: string): boolean {
  if (!host.startsWith('[') || !host.endsWith(']')) {
    return false;
  }
  const inner = host.slice(1, -1);
  if (!inner || inner.length > 45 || /[^0-9a-fA-F:.]/.test(inner)) {
    return false;
  }
  try {
    const testUrl = new URL(`http://[${inner}]/`);
    return Boolean(testUrl.hostname && testUrl.hostname.startsWith('['));
  } catch {
    return false;
  }
}

export function sanitizeUrlForSharing(rawUrl: string): string {
  const outcome = validateAndParseUrl(rawUrl);
  if (!outcome.valid || !outcome.normalizedUrl) {
    return rawUrl.trim().slice(0, MAX_URL_LENGTH);
  }
  // Remove placeholder redaction prefix if user-info was present
  return outcome.normalizedUrl.replace('[redacted-user]@', '');
}

export function validateAndParseUrl(rawInput: string): ValidationOutcome {
  let trimmed = rawInput.trim();

  if (!trimmed) {
    return {
      valid: false,
      error: 'Please enter or paste a website link to scan.',
    };
  }

  if (trimmed.length > MAX_URL_LENGTH) {
    return {
      valid: false,
      error: `URL exceeds the maximum supported length of ${MAX_URL_LENGTH} characters.`,
    };
  }

  if (CONTROL_CHAR_PATTERN.test(trimmed)) {
    return {
      valid: false,
      error: 'URL contains unsupported control characters.',
    };
  }

  if (/\s/.test(trimmed)) {
    return {
      valid: false,
      error: 'URL contains spaces. Remove extra text or paste only the web address.',
    };
  }

  // Allow bare t.me/... or telegram.me/... links pasted directly from Telegram
  if (/^(t\.me|telegram\.me|telegram\.dog)\//i.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }

  // Handle Telegram deep links (tg://login?token=..., tg://resolve?domain=..., tg://join?invite=...)
  if (/^tg:\/\//i.test(trimmed)) {
    const afterTg = trimmed.slice(5);
    const qIdx = afterTg.search(/[?#]/);
    const action = (qIdx === -1 ? afterTg : afterTg.slice(0, qIdx)).toLowerCase().replace(/\/+$/, '');
    const rest = qIdx === -1 ? '' : afterTg.slice(qIdx);
    if (!action || !/^[a-z0-9._-]+$/i.test(action)) {
      return {
        valid: false,
        error: 'Malformed Telegram deep link (tg://).',
      };
    }
    return {
      valid: true,
      scheme: 'tg',
      authority: action,
      hasUserInfo: false,
      hostname: `tg://${action}`,
      port: '',
      pathAndQuery: rest,
      normalizedUrl: `tg://${action}${rest}`,
      isIpv4: false,
      isIpv6: false,
    };
  }

  const schemeMatch = /^([a-zA-Z][a-zA-Z0-9+.-]*):\/\//.exec(trimmed);
  if (!schemeMatch) {
    if (/^(javascript|data|vbscript|file|ftp|mailto|tel):/i.test(trimmed)) {
      return {
        valid: false,
        error: 'Only HTTP, HTTPS, and Telegram (tg://) links are supported.',
      };
    }
    return {
      valid: false,
      error: 'Include http://, https://, or tg:// at the beginning of the URL.',
    };
  }

  const scheme = schemeMatch[1].toLowerCase();
  if (scheme !== 'http' && scheme !== 'https') {
    return {
      valid: false,
      error: `Unsupported scheme "${scheme}". Only HTTP, HTTPS, and tg:// links can be analyzed.`,
    };
  }

  const afterScheme = trimmed.slice(schemeMatch[0].length);
  const pathStartIdx = afterScheme.search(/[/?#]/);
  const authority = pathStartIdx === -1 ? afterScheme : afterScheme.slice(0, pathStartIdx);
  const remainder = pathStartIdx === -1 ? '' : afterScheme.slice(pathStartIdx);

  if (!authority) {
    return {
      valid: false,
      error: 'URL is missing a hostname or domain name.',
    };
  }

  if (authority.includes('\\')) {
    return {
      valid: false,
      error: 'URL contains an invalid backslash (\\) in the host section.',
    };
  }

  // Handle user-info safely using the LAST '@' in the authority (per RFC 3986 & ST-005)
  const lastAtIdx = authority.lastIndexOf('@');
  const hasUserInfo = lastAtIdx !== -1;
  const hostPort = hasUserInfo ? authority.slice(lastAtIdx + 1) : authority;

  if (!hostPort) {
    return {
      valid: false,
      error: 'URL contains an @ symbol with no destination hostname after it.',
    };
  }

  let hostname = '';
  let port = '';
  let isIpv6 = false;
  let isIpv4 = false;

  if (hostPort.startsWith('[')) {
    const closeBracketIdx = hostPort.indexOf(']');
    if (closeBracketIdx === -1) {
      return {
        valid: false,
        error: 'Malformed IPv6 address: missing closing bracket.',
      };
    }
    const ipv6Host = hostPort.slice(0, closeBracketIdx + 1);
    const trailing = hostPort.slice(closeBracketIdx + 1);
    if (!isValidIpv6Literal(ipv6Host)) {
      return {
        valid: false,
        error: 'Malformed IPv6 address format.',
      };
    }
    if (trailing) {
      if (!/^:\d{1,5}$/.test(trailing)) {
        return {
          valid: false,
          error: 'Invalid port syntax after IPv6 address.',
        };
      }
      const portNum = Number(trailing.slice(1));
      if (portNum < 1 || portNum > 65535) {
        return {
          valid: false,
          error: 'Port number must be between 1 and 65535.',
        };
      }
      port = String(portNum);
    }
    hostname = ipv6Host.toLowerCase();
    isIpv6 = true;
  } else {
    if (hostPort.includes('[') || hostPort.includes(']')) {
      return {
        valid: false,
        error: 'Malformed bracket syntax in hostname.',
      };
    }
    const colonCount = (hostPort.match(/:/g) || []).length;
    if (colonCount > 1) {
      return {
        valid: false,
        error: 'Malformed hostname or unbracketed IPv6 address.',
      };
    }
    if (colonCount === 1) {
      const [h, p] = hostPort.split(':');
      hostname = h.toLowerCase();
      if (!/^\d{1,5}$/.test(p)) {
        return {
          valid: false,
          error: 'Invalid port number in URL.',
        };
      }
      const portNum = Number(p);
      if (portNum < 1 || portNum > 65535) {
        return {
          valid: false,
          error: 'Port number must be between 1 and 65535.',
        };
      }
      port = String(portNum);
    } else {
      hostname = hostPort.toLowerCase();
    }

    const cleanHost = hostname.endsWith('.') ? hostname.slice(0, -1) : hostname;
    if (!cleanHost) {
      return {
        valid: false,
        error: 'Hostname cannot be empty.',
      };
    }

    isIpv4 = isValidIpv4(cleanHost);
    if (!isIpv4) {
      if (cleanHost.startsWith('.') || cleanHost.includes('..') || cleanHost.length > 253) {
        return {
          valid: false,
          error: 'Invalid domain name format.',
        };
      }
      const labels = cleanHost.split('.');
      if (labels.length < 2 && cleanHost !== 'localhost') {
        return {
          valid: false,
          error: 'Enter a complete domain name (for example, https://example.com).',
        };
      }
      const labelValid = labels.every(
        (label) =>
          label.length >= 1 &&
          label.length <= 63 &&
          !label.startsWith('-') &&
          !label.endsWith('-') &&
          /^[a-z0-9-]+$/i.test(label)
      );
      if (!labelValid) {
        return {
          valid: false,
          error: 'Hostname contains invalid characters or label formatting.',
        };
      }
    }
    hostname = cleanHost;
  }

  try {
    const portSuffix =
      port && !((scheme === 'http' && port === '80') || (scheme === 'https' && port === '443'))
        ? `:${port}`
        : '';
    const userInfoPrefix = hasUserInfo ? 'user-info@' : '';
    const candidate = `${scheme}://${userInfoPrefix}${hostname}${portSuffix}${remainder || '/'}`;
    const parsed = new URL(candidate);
    const normalizedPort =
      parsed.port &&
      !((scheme === 'http' && parsed.port === '80') || (scheme === 'https' && parsed.port === '443'))
        ? `:${parsed.port}`
        : '';

    const normalizedUrl = `${scheme}://${hasUserInfo ? '[redacted-user]@' : ''}${hostname}${normalizedPort}${parsed.pathname || '/'}${parsed.search}${parsed.hash}`;

    return {
      valid: true,
      scheme,
      authority,
      hasUserInfo,
      hostname,
      port: normalizedPort ? normalizedPort.slice(1) : '',
      pathAndQuery: `${parsed.pathname || '/'}${parsed.search}${parsed.hash}`,
      normalizedUrl,
      isIpv4,
      isIpv6,
    };
  } catch {
    return {
      valid: false,
      error: 'The link could not be parsed safely. Check the address and try again.',
    };
  }
}
