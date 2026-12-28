# LinkShield v2.0 Firestore Security Specification

## 1. Data Invariants
1. Personal scan history (`scan_history`) stays strictly on-device (`localStorage` / `SQLite`) and is never written to Firestore.
2. No PII (`email`, `phone`, `address`) is stored in `scam_reports` or `confirmations`.
3. Only authenticated, email-verified users (`request.auth.token.email_verified == true`) may create, edit, delete, or confirm scam reports.
4. `list` queries on `scam_reports` MUST enforce `resource.data.status == 'active'`.
5. `reporterUid` must match `request.auth.uid` on create and is immutable on update.
6. `confirmationsCount` starts at `0` and may only change by `+1` or `-1` atomically alongside creation/deletion of `/scam_reports/{reportId}/confirmations/{request.auth.uid}`.
7. All document IDs match `^[a-zA-Z0-9_\-]+$` and are `<= 128` characters.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated report create**: Anonymous user creates `/scam_reports/r1` without auth.
2. **Identity spoofing**: Signed-in user sets `reporterUid` to another user's UID.
3. **Unverified email write**: Signed-in user with `email_verified: false` submits a report.
4. **Shadow field injection**: Payload adds ghost field `isOfficial: true` or `verified: true`.
5. **Initial vote spoofing**: User creates a report with `confirmationsCount: 500`.
6. **Non-server timestamp**: User passes a client-forged `createdAt` not equal to `request.time`.
7. **Oversized note / URL poisoning**: User injects a 500KB string into `note` or `url`.
8. **Invalid scheme injection**: User submits `javascript:alert(1)` as `url`.
9. **Unauthorized report edit**: User B tries to edit `note` on User A's report.
10. **Vote jump without confirmation doc**: User directly updates `confirmationsCount` by `+10` without creating their `confirmations/{uid}` doc.
11. **Duplicate/other-user confirmation vote**: User A writes `/scam_reports/r1/confirmations/userB`.
12. **Terminal state reopen**: User attempts to modify a report whose `status` is already `resolved`.
