# Editin Mas Security Specification

## 1. Data Invariants
1. **Default Deny**: All Firestore paths not explicitly matched deny both reads and writes.
2. **Public Gallery Read Only**: `/portfolio/{itemId}` is publicly readable (`get`, `list`) because it contains non-PII showcase artwork intended for website visitors. All write mutations (`create`, `update`, `delete`) require a verified admin identity (`isAdmin()`).
3. **Admin Identity Verification**: `isAdmin()` requires `request.auth != null`, `request.auth.token.email_verified == true`, and either the bootstrapped owner email (`dhykosyahputra@gmail.com`) or an existing document at `/admins/$(request.auth.uid)`.
4. **No Self-Assigned Admin Roles**: `/admins/{uid}` forbids all client writes (`create`, `update`, `delete`). Authenticated users can only `get` their own document (`request.auth.uid == uid`), never `list` all admins.
5. **Strict Schema & Bounds**: Every `/portfolio/{itemId}` write validates `title` (2..80), `category` (`Video` | `Sosmed` | `Desain` | `PPT`), `subtitle` (2..80), `description` (4..500), `image` (safe `https://` or `/...` path, max 500, no `javascript:` or base64 blobs), optional `projectUrl` (`""` or `https://...`, max 500), `featured` (bool), `sortOrder` (number), `ownerId` (matches `request.auth.uid` on create, immutable on update), and server timestamps `createdAt`/`updatedAt` (`== request.time`).
6. **ID Poisoning Guard**: Single-document operations (`get`, `create`, `update`, `delete`) verify `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Create**: Anonymous client creates `/portfolio/hack-1` → `PERMISSION_DENIED` (missing `request.auth`).
2. **Non-Admin Signed-In Create**: Signed-in non-admin Google user creates `/portfolio/hack-2` → `PERMISSION_DENIED` (`isAdmin()` false).
3. **Email Spoofing (`email_verified: false`)**: Token claims `email: "dhykosyahputra@gmail.com"` with `email_verified: false` → `PERMISSION_DENIED`.
4. **Shadow Field Injection on Create**: Admin creates item with extra key `isSystemVerified: true` → `PERMISSION_DENIED` (`keys().hasOnly(...)`).
5. **Shadow Field Injection on Update**: Admin updates item with extra key `role: "superadmin"` → `PERMISSION_DENIED` (`affectedKeys().hasOnly(...)` + `isValidPortfolioItem`).
6. **Owner UID Spoofing**: Admin creates item with `ownerId: "someone-else"` → `PERMISSION_DENIED` (`ownerId == request.auth.uid`).
7. **Immutable Field Tampering**: Admin updates `createdAt` or `ownerId` → `PERMISSION_DENIED`.
8. **XSS Image URL Injection**: Admin sets `image: "javascript:alert(1)"` → `PERMISSION_DENIED` (regex pattern guard).
9. **Base64 Blob Exhaustion**: Admin sets `image: "data:image/png;base64,..."` (>500 chars / invalid pattern) → `PERMISSION_DENIED`.
10. **Invalid Category Enum**: Admin sets `category: "Crypto"` → `PERMISSION_DENIED`.
11. **Client-Forged Timestamp**: Admin sends `createdAt: "2020-01-01T00:00:00Z"` instead of server timestamp → `PERMISSION_DENIED` (`== request.time`).
12. **Privilege Escalation on `/admins`**: Non-admin tries `setDoc('/admins/<uid>', { role: 'admin' })` → `PERMISSION_DENIED`.

## 3. Verification Note
All 12 adversarial cases are documented in `firestore.rules.test.ts` and validated statically via `@firebase/eslint-plugin-security-rules` against `DRAFT_firestore.rules` and `firestore.rules`.
