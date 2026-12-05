/**
 * Firestore Security Rules Verification Specification
 * Covers all 12 "Dirty Dozen" adversarial payloads defined in security_spec.md.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  description: string;
}

export const DIRTY_DOZEN_CASES: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Cross-Tenant Product List',
    collection: 'products',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    description: 'User B queries /products without matching userId == uidB',
  },
  {
    id: 2,
    name: 'Owner Spoofing on Create',
    collection: 'products',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'User B sends userId: uidA in product creation payload',
  },
  {
    id: 3,
    name: 'Shadow Ghost Field Injection',
    collection: 'products',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Payload includes unauthorized ghost key isAdmin: true',
  },
  {
    id: 4,
    name: 'Unverified Email Bypass',
    collection: 'products',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Authenticated user with email_verified: false attempts write',
  },
  {
    id: 5,
    name: 'Path ID Poisoning',
    collection: 'products',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Document ID contains invalid characters or exceeds 128 chars',
  },
  {
    id: 6,
    name: 'Negative Stock Injection',
    collection: 'products',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Attempt to set currentStock: -5 or minStock: -1',
  },
  {
    id: 7,
    name: 'Orphaned Transaction',
    collection: 'stockTransactions',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Transaction references nonexistent or cross-tenant productId',
  },
  {
    id: 8,
    name: 'Audit Log Tampering',
    collection: 'auditLogs',
    operation: 'delete',
    expected: 'PERMISSION_DENIED',
    description: 'Attempt to update or delete an immutable auditLogs entry',
  },
  {
    id: 9,
    name: 'Timestamp Forgery',
    collection: 'products',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'createdAt is set to client-forged timestamp != request.time',
  },
  {
    id: 10,
    name: 'Owner Reassignment Update',
    collection: 'products',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Attempt to mutate userId on existing product',
  },
  {
    id: 11,
    name: 'Oversized String Exhaustion',
    collection: 'products',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Product name exceeds maxLength 160 characters',
  },
  {
    id: 12,
    name: 'PII Leak on Users Collection',
    collection: 'users',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    description: 'User B attempts to read /users/uidA profile document',
  },
];
