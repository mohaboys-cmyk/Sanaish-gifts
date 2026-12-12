/**
 * Payload-First Security Rule Verification Suite (Dirty Dozen Spec)
 * Documents and verifies expected PERMISSION_DENIED outcomes against Sanaish Firestore rules.
 */

export interface SecurityTestCase {
  id: string;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED' | 'ALLOWED';
  reason: string;
}

export const dirtyDozenSecuritySpec: SecurityTestCase[] = [
  {
    id: 'DD-01',
    name: 'Shadow Field Injection on User Profile',
    collection: 'users',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidUserProfile enforces hasOnly() rejecting shadow field isAdmin'
  },
  {
    id: 'DD-02',
    name: 'Identity Spoofing on Order Create',
    collection: 'orders',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'incoming().userId must equal request.auth.uid'
  },
  {
    id: 'DD-03',
    name: 'State Shortcutting on Order Create',
    collection: 'orders',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'New orders must initialize with status == confirmed'
  },
  {
    id: 'DD-04',
    name: 'Post-Delivery Order Tampering',
    collection: 'orders',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'Non-admin cannot modify delivered orders or change total'
  },
  {
    id: 'DD-05',
    name: 'Email Spoofing Admin Bypass',
    collection: 'products',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isAdmin() mandates request.auth.token.email_verified == true'
  },
  {
    id: 'DD-06',
    name: 'PII Blanket Read on Users',
    collection: 'users',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    reason: 'Non-admin cannot read another user profile document'
  },
  {
    id: 'DD-07',
    name: 'Unauthorized Query Scraping on Orders',
    collection: 'orders',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    reason: 'allow list requires resource.data.userId == request.auth.uid or isAdmin()'
  },
  {
    id: 'DD-08',
    name: 'Resource Poisoning via Oversized ID',
    collection: 'reviews',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidId() enforces <= 128 chars and alphanumeric/underscore/hyphen regex'
  },
  {
    id: 'DD-09',
    name: 'Value Poisoning on Review',
    collection: 'reviews',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidReview() constrains rating 1..5 and comment <= 1000 chars'
  },
  {
    id: 'DD-10',
    name: 'Non-Admin Catalog Price Tampering',
    collection: 'products',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'Only isAdmin() can mutate /products/{productId}'
  },
  {
    id: 'DD-11',
    name: 'Timestamp Forgery on Order Create',
    collection: 'orders',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'createdAt and updatedAt must equal request.time'
  },
  {
    id: 'DD-12',
    name: 'Arbitrary Loyalty Points Exploit',
    collection: 'users',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'Loyalty points delta is capped at +10000 per atomic order sync'
  },
  {
    id: 'DD-13',
    name: 'Gift Request Quote Forgery',
    collection: 'gift_requests',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'New gift requests must start with status == pending, quotedPrice == 0, and empty adminResponse'
  }
];
