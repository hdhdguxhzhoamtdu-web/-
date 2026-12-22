/**
 * Phase 0 Security Test Specification — BLACK RP Firestore Rules
 *
 * Expected adversarial payloads ("Dirty Dozen") against DRAFT_firestore.rules / firestore.rules.
 * Run with @firebase/rules-unit-testing against the local Firestore Emulator when executing CI tests.
 */

export interface AdversarialCase {
  name: string;
  collection: string;
  docId: string;
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: AdversarialCase[] = [
  {
    name: '1. Unauthenticated write to rules',
    collection: 'rules',
    docId: 'rule-1',
    operation: 'create',
    auth: null,
    payload: { sectionId: 'section-1', number: 1, text: 'hacked', visibility: 'public' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Non-admin signed-in update to rules',
    collection: 'rules',
    docId: 'rule-1',
    operation: 'update',
    auth: { uid: 'player-123', email: 'player@example.com', email_verified: true },
    payload: { text: 'tampered' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Unverified admin email spoof attack',
    collection: 'site_meta',
    docId: 'overview',
    operation: 'update',
    auth: { uid: 'spoof-1', email: 'hdhdguxhzhoamtdu@gmail.com', email_verified: false },
    payload: { title: 'Spoofed Title' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Self-assigned admin escalation',
    collection: 'admins',
    docId: 'player-123',
    operation: 'create',
    auth: { uid: 'player-123', email: 'player@example.com', email_verified: true },
    payload: { role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Shadow / ghost field on rule create',
    collection: 'rules',
    docId: 'rule-99',
    operation: 'create',
    auth: { uid: 'admin-1', email: 'hdhdguxhzhoamtdu@gmail.com', email_verified: true },
    payload: { sectionId: 'section-1', number: 99, text: 'test', visibility: 'public', isVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Shadow / ghost field on rule update',
    collection: 'rules',
    docId: 'rule-1',
    operation: 'update',
    auth: { uid: 'admin-1', email: 'hdhdguxhzhoamtdu@gmail.com', email_verified: true },
    payload: { text: 'updated', approved: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. ID poisoning with invalid characters',
    collection: 'rules',
    docId: 'rule$$invalid',
    operation: 'create',
    auth: { uid: 'admin-1', email: 'hdhdguxhzhoamtdu@gmail.com', email_verified: true },
    payload: { sectionId: 'section-1', number: 50, text: 'test', visibility: 'public' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Value poisoning (oversized rule text > 1200 chars)',
    collection: 'rules',
    docId: 'rule-1',
    operation: 'update',
    auth: { uid: 'admin-1', email: 'hdhdguxhzhoamtdu@gmail.com', email_verified: true },
    payload: { text: 'x'.repeat(1201) },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Orphaned rule referencing nonexistent section',
    collection: 'rules',
    docId: 'rule-88',
    operation: 'create',
    auth: { uid: 'admin-1', email: 'hdhdguxhzhoamtdu@gmail.com', email_verified: true },
    payload: { sectionId: 'missing-section', number: 88, text: 'orphan', visibility: 'public' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Forged client timestamp on penalty create',
    collection: 'penalties',
    docId: 'penalty-9',
    operation: 'create',
    auth: { uid: 'admin-1', email: 'hdhdguxhzhoamtdu@gmail.com', email_verified: true },
    payload: {
      order: 9,
      code: 'Test',
      arabicLabel: 'تجربة',
      fullText: 'Test – تجربة',
      severity: 'warning',
      visibility: 'public',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Identity spoofing (updatedBy mismatch)',
    collection: 'rules',
    docId: 'rule-77',
    operation: 'create',
    auth: { uid: 'admin-1', email: 'hdhdguxhzhoamtdu@gmail.com', email_verified: true },
    payload: { sectionId: 'section-1', number: 77, text: 'spoof', visibility: 'public', updatedBy: 'other-uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Invalid visibility value on rule create',
    collection: 'rules',
    docId: 'rule-66',
    operation: 'create',
    auth: { uid: 'admin-1', email: 'hdhdguxhzhoamtdu@gmail.com', email_verified: true },
    payload: { sectionId: 'section-1', number: 66, text: 'hidden', visibility: 'private' },
    expected: 'PERMISSION_DENIED',
  },
];
