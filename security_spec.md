# SafeReach Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership Isolation**: Every `/users/{userId}` document and every subcollection document under `/users/{userId}/contacts/{contactId}` and `/users/{userId}/sosEvents/{eventId}` is strictly owned by `request.auth.uid == userId`. No user can read, list, create, update, or delete another user's profile, contacts, or SOS location events.
2. **Identity Integrity & Immutability**: `uid` on `UserProfile` and `ownerId` on `EmergencyContact` and `SosEvent` must equal `request.auth.uid` on creation and cannot be mutated on update.
3. **Parent Gate & Validated IDs**: All document IDs (`userId`, `contactId`, `eventId`) must pass `isValidId(id)` (`<= 128` chars, `^[a-zA-Z0-9_\-]+$`). Subcollection writes verify parent `/users/{userId}` exists.
4. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time`. `createdAt` is immutable on update.
5. **Terminal State Locking**: Once an `SosEvent` reaches `status == 'RESOLVED'`, no further updates are permitted.
6. **Strict Schema & No Shadow Fields**: Every `create` checks `hasAll` and `hasOnly`, and every `update` uses action-based `affectedKeys().hasOnly(...)` combined with `isValid[Entity](incoming())`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. Unauthenticated read/write to `/users/user_a`.
2. Authenticated `user_b` reading `/users/user_a` (PII leak attempt).
3. Authenticated `user_b` listing `/users/user_a/contacts` or `/users/user_a/sosEvents`.
4. `user_a` creating `/users/user_a` with `uid: "user_b"` (identity spoofing).
5. `user_a` creating `/users/user_a` with extra ghost field `isAdmin: true` (shadow field injection).
6. `user_a` creating `/users/user_a` with forged client `createdAt` instead of `request.time`.
7. `user_a` updating `/users/user_a` to mutate `uid` or `createdAt`.
8. `user_a` creating `/users/user_a/contacts/c1` with 500-char `name` or 500-char `phone` (resource poisoning).
9. `user_a` creating `/users/user_a/contacts/bad..id` with invalid path characters (ID poisoning).
10. `user_a` updating `/users/user_a/sosEvents/e1` after `status` is already `'RESOLVED'` (terminal state bypass).
11. `user_a` updating `/users/user_a/sosEvents/e1` with `escalated: "yes"` string instead of boolean (value/type poisoning).
12. `user_a` creating `/users/user_a/sosEvents/e1` with an invalid `status: "CANCELLED"` outside `['ACTIVE', 'RESOLVED']`.
