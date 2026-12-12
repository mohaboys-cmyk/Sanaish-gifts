# Sanaish gift Security Specification (Payload-First TDD)

## 1. Data Invariants
1. **Product Integrity**: Only verified store administrators (`isAdmin()`) may create, update, or delete catalog products under `/products/{productId}`. Stock counts must remain `>= 0` and prices `> 0`.
2. **PII Isolation**: Customer PII (`email`, `phone`, `shippingAddress`, `city`, `country`, `postalCode`) resides exclusively in `/users/{userId}`, `/orders/{orderId}`, and `/gift_requests/{requestId}`. None of these documents can be read or listed by other customers.
3. **Identity Integrity & Self-Assigned Role Prevention**: Users cannot assign themselves admin roles or spoof `userId`/`uid` fields on user profiles, orders, gift requests, reviews, notifications, or support tickets. Admin status is governed strictly by `/admins/{uid}` or the bootstrapped verified admin email (`mohaboys@gmail.com` with `email_verified == true`).
4. **Checkout, Delivery & Order State Machine**: New orders must begin with `status == 'confirmed'` and `userId == request.auth.uid`. Non-admins may only cancel a `'confirmed'` order and cannot transition to `'shipped'` or `'delivered'`, nor alter totals, items, or receipt numbers post-creation.
5. **Custom Gift Request Integrity**: New gift requests under `/gift_requests/{requestId}` must begin with `status == 'pending'`, `quotedPrice == 0`, `adminResponse == ''`, and `userId == request.auth.uid`. Only admins may quote prices or transition requests to `'quoted'`, `'sourced'`, or `'fulfilled'`.
6. **Temporal Integrity**: All `createdAt` and `updatedAt` timestamps must match `request.time`.
7. **Zero-Trust Validation**: Every write must pass strict key allowlists (`hasAll` + `hasOnly`), size limits on strings/arrays, and ID regex validation (`^[a-zA-Z0-9_-]+$`).

## 2. The "Dirty Dozen" Attack Payloads
1. **Shadow Field Injection on User Profile**: `{ ..., isAdmin: true }` -> Rejected by `hasOnly` in `isValidUserProfile`.
2. **Identity Spoofing on Order Create**: `{ userId: 'victim_uid', ... }` -> Rejected by `incoming().userId == request.auth.uid`.
3. **State Shortcutting on Order Create**: `{ status: 'delivered', ... }` -> Rejected by `incoming().status == 'confirmed'`.
4. **Post-Delivery Order Tampering**: Updating `total: 0.01` or `status: 'confirmed'` on a `'delivered'` order -> Rejected by terminal state lock and `affectedKeys().hasOnly(['status', 'updatedAt'])`.
5. **Email Spoofing Admin Bypass**: Token with `email: 'mohaboys@gmail.com'` and `email_verified: false` -> Rejected by `request.auth.token.email_verified == true`.
6. **PII Blanket Read on `/users`**: Authenticated non-admin attempting `get(/users/other_uid)` or `list(/users)` -> Rejected by `isOwner(userId) || isAdmin()`.
7. **Unauthorized Query Scraping on `/orders` or `/gift_requests`**: `list` without `where('userId', '==', uid)` -> Rejected by `resource.data.userId == request.auth.uid || isAdmin()`.
8. **Resource Poisoning / 1MB String in ID**: Document ID `'a'.repeat(500)` or `'bad/id'` -> Rejected by `isValidId()`.
9. **Value Poisoning on Review**: `{ rating: 99, comment: 'x'.repeat(5000) }` -> Rejected by `isValidReview()`.
10. **Non-Admin Catalog Tampering**: Customer attempting to set `price: 0.01` on `/products/prod_1` -> Rejected by `isAdmin()`.
11. **Gift Request Quote Forgery**: Non-admin creating or updating `/gift_requests/{id}` with `quotedPrice: 1` or `status: 'fulfilled'` -> Rejected by `incoming().status == 'pending' && incoming().quotedPrice == 0` on create and `isAdmin()` / withdrawal-only branch on update.
12. **Loyalty Points Exploit**: User updating `loyaltyPoints: 999999` on `/users/{uid}` -> Rejected by bounded delta check and `affectedKeys().hasOnly(...)`.
