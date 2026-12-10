# Security Specification & Test-Driven Hardening

## 1. Data Invariants
1. **User Profile Invariant**: Users may only create, read, update, or delete their own document at `/users/{userId}` where `userId == request.auth.uid`.
2. **Subscriber Invariant**: Creating a subscription requires a valid email format and `receivePlatformUpdates` boolean. Reading or listing subscribers is restricted to authenticated owners (`uid == request.auth.uid`) or verified admin (`mr216873@gmail.com`).
3. **Inquiry Invariant**: Inquiries at `/inquiries/{inquiryId}` are append-only for visitors and strictly admin-only for reads and deletion.
4. **Lab Updates Invariant (`/updates/{updateId}`)**: Contains zero PII and is publicly readable; create, update, and delete operations strictly require Google-verified admin identity (`mr216873@gmail.com` with `email_verified == true`) plus schema validation.
5. **Site Settings Invariant (`/settings/{settingId}`)**: Settings document is readable publicly (`get`) for stats and CV metadata; list and mutations require verified admin identity.
6. **CV Download Logs Invariant (`/downloads/{downloadId}`)**: Contains visitor PII (`name`, `email`, `facebookUserId`). Only signed-in users whose `uid` matches `request.auth.uid` may create or delete their own logs; `list` enforces `resource.data.uid == request.auth.uid || isAdmin()`; updates are forbidden to keep audit history tamper-proof.
7. **Denial-of-Wallet & Resource Exhaustion Invariant**: Every text field enforces strict length limits and regex constraints matching `firebase-blueprint.json`, and every document ID must satisfy `isValidId()`.

## 2. The "Dirty Dozen" Payloads
1. **Payload 1 (Identity Spoofing - User Profile)**: Unauthenticated write to `/users/user_123`. (Expected: PERMISSION_DENIED)
2. **Payload 2 (Cross-User Write)**: Authenticated user `user_ABC` writing `/users/user_XYZ`. (Expected: PERMISSION_DENIED)
3. **Payload 3 (Unverified Admin Email Spoof)**: User claiming `email == "mr216873@gmail.com"` with `email_verified: false` creating `/updates/item_1`. (Expected: PERMISSION_DENIED)
4. **Payload 4 (Ghost Fields / Shadow Update)**: Updating `/users/{uid}` or `/settings/site` with undeclared shadow keys `{ isVerified: true, ghost: "x" }`. (Expected: PERMISSION_DENIED)
5. **Payload 5 (ID Poisoning Attack)**: Submitting document with invalid ID `/updates/$$$$$bad#id`. (Expected: PERMISSION_DENIED)
6. **Payload 6 (Oversized Denial-of-Wallet Payload)**: Submitting inquiry or update exceeding max string length. (Expected: PERMISSION_DENIED)
7. **Payload 7 (PII Blanket Read Attack on Inquiries or Downloads)**: Non-admin running unrestricted `list` across `/downloads` or `/inquiries`. (Expected: PERMISSION_DENIED)
8. **Payload 8 (Audit Log Tampering)**: User attempting `update` on an existing `/downloads/{id}` document. (Expected: PERMISSION_DENIED)
9. **Payload 9 (Cross-User Download Spoofing)**: Authenticated user `A` attempting to create `/downloads/{id}` with `uid: "user_B"`. (Expected: PERMISSION_DENIED)
10. **Payload 10 (Subscriber PII Harvesting)**: Unauthenticated or non-admin listing `/subscribers`. (Expected: PERMISSION_DENIED)
11. **Payload 11 (Invalid Enum/URL Injection on Updates)**: Admin or attacker writing `javascript:alert(1)` into `imageUrl` or `link` on `/updates/{id}`. (Expected: PERMISSION_DENIED)
12. **Payload 12 (Catch-All Wildcard Route Leak)**: Reading or writing an unmapped collection `/system_secrets/keys`. (Expected: PERMISSION_DENIED)

## 3. Rules & Storage Verification
Rules in `firestore.rules` enforce the Eight Pillars and are validated via `@firebase/eslint-plugin-security-rules`. `storage.rules` restricts `/cv/` reads to signed-in users and all uploads (`cv/`, `public/`) strictly to verified `mr216873@gmail.com`.
