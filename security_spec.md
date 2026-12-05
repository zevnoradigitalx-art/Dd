# Security Specification — Stock Master Pro

## 1. Data Invariants
1. **Strict Account Isolation**: Every document across `users`, `products`, `categories`, `companies`, `units`, `dailyStock`, `stockTransactions`, `physicalCounts`, `stockAdjustments`, `closingReports`, `auditLogs`, and `settings` belongs strictly to one authenticated Firebase UID (`userId == request.auth.uid` or `uid == request.auth.uid`).
2. **Email Verification Gate**: All mutating operations (`create`, `update`, `delete`) require `request.auth.token.email_verified == true`.
3. **Immutable Ownership & Creation Timestamps**: `userId` and `createdAt` can never be reassigned after creation; `createdAt` must equal `request.time` on creation, and `updatedAt` must equal `request.time` on updates.
4. **Append-Only Audit & Transaction Integrity**: `auditLogs` and `stockAdjustments` are strictly append-only (`allow update, delete: if false;`). `stockTransactions` cannot be deleted and can only be flagged `isReversed` via controlled correction.
5. **Non-Negative Stock & Valid Numeric Bounds**: `products.currentStock >= 0`, `products.minStock >= 0`, `dailyStock.stockIn >= 0`, `dailyStock.stockOut >= 0`, `stockTransactions.quantity > 0`.
6. **Relational Referential Integrity**: Every `dailyStock`, `stockTransactions`, `physicalCounts`, and `stockAdjustments` document must reference an existing `products/{productId}` document owned by the same `request.auth.uid`.
7. **Path ID Hardening**: All single-document operations (`get`, `create`, `update`, `delete`) validate `isValidId(docId)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Attack Payloads
1. **Cross-Tenant Product Read/List**: User B attempts `list` on `/products` without `where('userId', '==', uidB)` or reads User A's product doc -> `PERMISSION_DENIED`.
2. **Owner Spoofing on Create**: User B sends `{ userId: "uidA", name: "Item", ... }` to `/products` -> `PERMISSION_DENIED`.
3. **Shadow Ghost Field Injection**: User A creates or updates `/products/{id}` with extra field `{ isAdmin: true }` or `{ shadowFlag: 1 }` -> `PERMISSION_DENIED`.
4. **Unverified Email Bypass**: User with `email_verified: false` attempts to write to `/products` -> `PERMISSION_DENIED`.
5. **Path ID Poisoning**: User A writes to `/products/a..$invalid` or a 500-char ID -> `PERMISSION_DENIED`.
6. **Negative Stock Creation/Update**: User A sets `currentStock: -5` or `minStock: -1` on `/products/{id}` -> `PERMISSION_DENIED`.
7. **Orphaned Transaction**: User A creates `/stockTransactions/{id}` with nonexistent `productId` or a `productId` owned by User B -> `PERMISSION_DENIED`.
8. **Audit Log Tampering / Deletion**: User A attempts `update` or `delete` on `/auditLogs/{id}` -> `PERMISSION_DENIED`.
9. **Immutable Timestamp Forgery**: User A creates `/products/{id}` with backdated `createdAt` != `request.time` -> `PERMISSION_DENIED`.
10. **Owner Reassignment Update**: User A updates `/products/{id}` attempting to change `userId` to `"uidB"` -> `PERMISSION_DENIED`.
11. **Oversized String Exhaustion**: User A writes a 5,000-character `name` or `note` string -> `PERMISSION_DENIED`.
12. **PII Leak on Users Collection**: User B attempts `get` on `/users/{uidA}` containing User A's email -> `PERMISSION_DENIED`.
