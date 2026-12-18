# Security Specification (`security_spec.md`) — G-EL Records

## 1. Data Invariants
1. **Public Catalog Integrity**: Documents in `portfolio`, `publications`, `multimedia`, `library`, and `opportunities` are publicly readable (`get`, `list`), but can ONLY be created, updated, or deleted by a verified `isAdmin()`.
2. **PII Isolation (`registrations`, `quotes`, `donations`)**: Personal emails, phone numbers, and candidate/donor details are strictly unreadable (`get`, `list`), unmodifiable (`update`), and undeletable (`delete`) by non-admins. Public visitors may only `create` a submission with initial status (`pendente` or `novo`) and strict field schemas.
3. **Immutable Audit Timestamps**: Every document requires `createdAt == request.time` on creation and `incoming().createdAt == existing().createdAt` on updates.
4. **Strict Schema & Size Caps**: All document IDs match `^[a-zA-Z0-9_-]+$` (`<= 128` chars), every string has explicit `.size()` bounds, arrays have `.size()` bounds, and unknown shadow keys are rejected via `hasAll(...) && hasOnly(...)`.
5. **Admin Privilege Protection**: Only verified bootstrapped emails (`dulciomubai5@gmail.com`, `infogelrecords@gmail.com` with `email_verified == true`) or existing `/admins/{uid}` entries can manage `/admins`, `/media_assets`, or write catalog content.
6. **Cloud Video Assets (`media_assets` & `chunks`)**: Videos uploaded via Admin Panel are chunked in Firestore for cross-device playback; publicly readable (`get`, `list`), strictly admin-only (`isAdmin()`) for `create` and `delete`, and immutable (`update: false`) with strict chunk count/size bounds.

## 2. "Dirty Dozen" Adversarial Payloads (Must All Return `PERMISSION_DENIED`)
1. **Unauthenticated Catalog Write**: Anonymous user attempts `create` on `/portfolio/p99` -> DENIED (not `isAdmin()`).
2. **Shadow Field Injection on Create**: Unverified or admin user sends `{ ..., isVerified: true }` on `/publications/pub99` -> DENIED (`hasOnly` rejects ghost key).
3. **PII Exfiltration (`list` on `/registrations`)**: Non-admin authenticated user queries `/registrations` -> DENIED (`allow list: if isAdmin()`).
4. **PII Single-Doc Read (`get` on `/quotes/q1`)**: Non-admin authenticated user reads `/quotes/q1` -> DENIED (`allow get: if isAdmin()`).
5. **Pre-Approved Registration Spoof**: Visitor creates `/registrations/r99` with `status: "aprovado"` -> DENIED (`status == 'pendente'` enforced).
6. **Pre-Responded Quote Spoof**: Visitor creates `/quotes/q99` with `status: "respondido"` -> DENIED (`status == 'novo'` enforced).
7. **Negative / Zero Donation Amount**: Visitor creates `/donations/d99` with `amount: -50` -> DENIED (`amount > 0` enforced).
8. **Email Spoofing (`email_verified: false`)**: Attacker logs in with unverified token matching admin email -> DENIED (`email_verified == true` enforced).
9. **Self-Promotion to `/admins/{uid}`**: Normal user attempts `create` on `/admins/attackerUid` -> DENIED (`isAdmin()` required).
10. **ID Poisoning**: Write to `/portfolio/bad$id..or..1500chars` -> DENIED (`isValidId` regex/length guard).
11. **Oversized String / DoS Payload**: Write to `/quotes/q99` with 50KB `description` -> DENIED (`size() <= 3000` enforced).
12. **Timestamp Backdating / Mutation**: Creating with fake `createdAt` (`!= request.time`) or mutating `createdAt` on update -> DENIED.
