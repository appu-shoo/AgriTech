# Firebase Security Specification - Agri-Tech

## 1. Data Invariants
- **User Integrity**: A user can only create/edit their own profile. Roles ('admin', 'farmer') are immutable by the user themselves once set (or must be set by an existing admin).
- **Relational Integrity**: A `Detection` document must belong to the user who created it (`userId == auth.uid`).
- **Advisory Integrity**: Only admins can broadcast advisories. Farmers have read-only access.
- **Master Data Integrity**: Crops and Fertilizers are read-only for farmers. Only admins can manage them.
- **Timestamp Integrity**: `createdAt` must be `request.time` on creation and immutable thereafter.

## 2. The "Dirty Dozen" Payloads (Deny Cases)

1. **Identity Spoofing**: Farmer tries to set `role: 'admin'` in their profile.
2. **Identity Spoofing**: Admin tries to set `role: 'farmer'` in another admin's profile.
3. **Identity Spoofing**: Farmer tries to update another farmer's profile.
4. **Relational Sync**: User tries to create a `Detection` with `userId` of another user.
5. **Relational Sync**: User tries to update `userId` of an existing `Detection`.
6. **Privilege Escalation**: Farmer tries to create/update/delete an `Advisory`.
7. **Privilege Escalation**: Farmer tries to create/update/delete a `Crop` or `Fertilizer`.
8. **Resource Poisoning**: Attacker tries to inject a 1MB string into `diseaseName`.
9. **Shadow Field**: Attacker tries to add a `isVerified: true` field to a `User` document that doesn't exist in the schema.
10. **State Shortcutting**: User tries to update `createdAt` of any document.
11. **ID Poisoning**: Attacker tries to use a 2000-character string as a document ID.
12. **PII Leak**: Unauthenticated user tries to read a user's private profile.

## 3. Test Runner Logic (Conceptual firestore.rules.test.ts)
- `test('Farmer cannot set self as admin')` -> expect(create user/{uid} {role: 'admin'}).toDeny()
- `test('Farmer can create detection for self')` -> expect(create detections/{id} {userId: uid, ...}).toAllow()
- `test('Farmer cannot delete detection of others')` -> expect(delete detections/{otherId}).toDeny()
- `test('Farmer can read advisories')` -> expect(list advisories).toAllow()
- `test('Farmer cannot create crop')` -> expect(create crops/{id} {...}).toDeny()
