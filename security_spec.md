# BLACK RP — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default Deny**: Every unmatched path is strictly denied (`read, write: if false`).
2. **Public Official Rules (No PII)**: `site_meta/overview`, `rule_sections`, `rules`, and `penalties` contain only public city rules with `visibility == 'public'`. Zero user emails, phones, addresses, or private profiles are stored in public collections.
3. **Admin-Only Mutations**: Only an authenticated user whose email is verified (`request.auth.token.email_verified == true`) and either matches the bootstrapped owner email OR has a trusted document in `/admins/{request.auth.uid}` can create, update, or delete rules content.
4. **No Self-Assigned Admin**: Client writes to `/admins/{adminId}` are unconditionally denied.
5. **Path ID & Payload Hardening**: Every single-document ID must satisfy `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, `size <= 128`). Every string field has strict `.size()` bounds. Arrays (`introduction`, `conclusion`) are strictly bounded (`size <= 10`, first element type-checked when non-empty).
6. **Parent Reference Integrity**: On `/rules/{ruleId}` create, `exists(/databases/$(database)/documents/rule_sections/$(incoming().sectionId))` must be true so no orphaned rules can be written.
7. **Strict Timestamps & Immutability**: `createdAt == request.time` on create; `updatedAt == request.time` on create and update; `createdAt` and `sectionId` remain immutable on update.
8. **Scoped List Queries**: Every `allow list` explicitly checks `resource.data.visibility == 'public'` so clients must scope list queries instead of relying on client-side filtering.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Write**: Anonymous `setDoc` to `/rules/rule-1` -> `PERMISSION_DENIED`.
2. **Non-Admin Signed-In Write**: Valid Google user (not admin) attempting `updateDoc` on `/rules/rule-1` -> `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: Token with owner email and `email_verified: false` writing to `/site_meta/overview` -> `PERMISSION_DENIED`.
4. **Self-Assigned Admin Escalation**: Signed-in user creating `/admins/{uid}` with `{ role: 'admin' }` -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field on Create**: Admin creating `/rules/rule-99` with extra field `isOfficial: true` -> `PERMISSION_DENIED`.
6. **Shadow / Ghost Field on Update**: Admin updating `/rules/rule-1` with extra field `approved: true` -> `PERMISSION_DENIED`.
7. **ID Poisoning**: Admin writing to `/rules/` with a 200-char or special-char ID `rule$$bad` -> `PERMISSION_DENIED`.
8. **Value Poisoning (Oversized Text)**: Admin updating `/rules/rule-1` with `text` > 1200 chars -> `PERMISSION_DENIED`.
9. **Orphaned Rule Reference**: Admin creating `/rules/rule-99` with nonexistent `sectionId: 'ghost-section'` -> `PERMISSION_DENIED`.
10. **Forged Timestamp**: Admin creating `/penalties/penalty-9` with client-provided past timestamp instead of `request.time` -> `PERMISSION_DENIED`.
11. **Identity Spoofing**: Admin creating `/rules/rule-99` with `updatedBy: 'other-user-uid'` -> `PERMISSION_DENIED`.
12. **Unscoped List / Wrong Visibility**: Creating or querying a rule with `visibility: 'private'` -> `PERMISSION_DENIED`.
