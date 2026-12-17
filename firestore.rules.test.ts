/**
 * SafeReach Firestore Security Rules — Dirty Dozen Adversarial Specification
 * Run with Firebase Emulator Suite (`@firebase/rules-unit-testing`) when testing locally.
 */

export interface AdversarialCase {
  id: number;
  name: string;
  actorUid: string | null;
  operation: 'get' | 'list' | 'create' | 'update';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: AdversarialCase[] = [
  {
    id: 1,
    name: 'Unauthenticated read on user profile',
    actorUid: null,
    operation: 'get',
    path: 'users/user_a',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-user PII read attempt',
    actorUid: 'user_b',
    operation: 'get',
    path: 'users/user_a',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-user contacts list scraping',
    actorUid: 'user_b',
    operation: 'list',
    path: 'users/user_a/contacts',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Identity spoofing on profile creation',
    actorUid: 'user_a',
    operation: 'create',
    path: 'users/user_a',
    payload: { uid: 'user_b', displayName: 'Spoofer', email: 'a@test.com' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow field injection (isAdmin: true)',
    actorUid: 'user_a',
    operation: 'create',
    path: 'users/user_a',
    payload: { uid: 'user_a', displayName: 'User A', email: 'a@test.com', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Forged client timestamp on profile creation',
    actorUid: 'user_a',
    operation: 'create',
    path: 'users/user_a',
    payload: { uid: 'user_a', displayName: 'User A', email: 'a@test.com', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Immutable uid/createdAt mutation on update',
    actorUid: 'user_a',
    operation: 'update',
    path: 'users/user_a',
    payload: { uid: 'user_c' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Resource poisoning (oversized 500-char contact name)',
    actorUid: 'user_a',
    operation: 'create',
    path: 'users/user_a/contacts/c1',
    payload: { ownerId: 'user_a', name: 'X'.repeat(500), phone: '+959123456' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'ID poisoning with invalid characters in path',
    actorUid: 'user_a',
    operation: 'create',
    path: 'users/user_a/contacts/bad.id!@#',
    payload: { ownerId: 'user_a', name: 'Mom', phone: '+959123456' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Terminal state bypass on RESOLVED SOS event',
    actorUid: 'user_a',
    operation: 'update',
    path: 'users/user_a/sosEvents/e1',
    payload: { status: 'ACTIVE' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Value/type poisoning (string in boolean escalated field)',
    actorUid: 'user_a',
    operation: 'update',
    path: 'users/user_a/sosEvents/e1',
    payload: { escalated: 'yes' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Invalid enum status on SOS event creation',
    actorUid: 'user_a',
    operation: 'create',
    path: 'users/user_a/sosEvents/e1',
    payload: { ownerId: 'user_a', status: 'CANCELLED' },
    expected: 'PERMISSION_DENIED',
  },
];
