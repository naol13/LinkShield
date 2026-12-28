import { ScanHistoryRecord, ScanResult } from '../scanner/types.ts';

const STORAGE_KEY = 'linkshield_scan_history_v1';
const SEQ_KEY = 'linkshield_scan_history_seq_v1';

export function loadScanHistory(): ScanHistoryRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .filter((item): item is ScanHistoryRecord => {
        return (
          item &&
          typeof item.id === 'number' &&
          typeof item.url === 'string' &&
          typeof item.normalizedUrl === 'string' &&
          typeof item.riskScore === 'number' &&
          (item.riskLevel === 'Low' || item.riskLevel === 'Medium' || item.riskLevel === 'High') &&
          Array.isArray(item.detectedIndicators) &&
          typeof item.scanDate === 'string'
        );
      })
      .sort((a, b) => new Date(b.scanDate).getTime() - new Date(a.scanDate).getTime());
  } catch {
    return [];
  }
}

export function saveScanRecord(result: ScanResult): ScanHistoryRecord[] {
  const existing = loadScanHistory();
  let nextId = 1;
  try {
    const seqRaw = window.localStorage.getItem(SEQ_KEY);
    const maxExisting = existing.reduce((max, r) => Math.max(max, r.id), 0);
    nextId = Math.max(seqRaw ? Number(seqRaw) : 0, maxExisting) + 1;
    window.localStorage.setItem(SEQ_KEY, String(nextId));
  } catch {
    nextId = existing.length + 1;
  }

  const record: ScanHistoryRecord = {
    ...result,
    id: nextId,
  };

  const updated = [record, ...existing].slice(0, 200);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Graceful local storage fallback
  }
  return updated;
}

export function deleteScanRecord(id: number): ScanHistoryRecord[] {
  const updated = loadScanHistory().filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage write failure
  }
  return updated;
}

export function clearAllScanHistory(): ScanHistoryRecord[] {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage clear failure
  }
  return [];
}
