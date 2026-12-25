# Reel Diary — Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Identity & Ownership**: A `users/{userId}` document can only be created or modified by the authenticated verified user whose `request.auth.uid == userId`. No PII (`email`, `phone`, `address`) is stored in `users/{userId}`.
2. **Book Ownership & Privacy**: A `books/{bookId}` document must have `ownerId == request.auth.uid` on create and remain immutable on update. Non-owners can ONLY `get` or `list` books where `resource.data.isPublic == true`.
3. **Follow Integrity**: A `follows/{followId}` document must use the deterministic ID `followerId + '_' + followingId`, prevent self-follows (`followerId != followingId`), match `request.auth.uid == followerId`, and verify the target profile document exists.
4. **Customization & Schema Strictness**: Every `MovieBook` create/update validates `coverColor`, `spineColor`, `accentColor` as 7-char hex strings, `spineDesign`, `titleFont`, `pageTexture`, and `memoriesLayout` against fixed enums, `rating` in `[0.5, 5.0]`, `memories.size() <= 12`, and `decorations.size() <= 30`.
5. **Temporal Integrity**: `createdAt` must equal `request.time` on create and stay immutable on update; `updatedAt` must equal `request.time` on both create and update.
6. **Verified Accounts**: All writes require `request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Payloads (All Must Return `PERMISSION_DENIED`)
1. **Cross-user profile overwrite**: User A writes to `/users/userB` with `{ uid: 'userB', ... }`.
2. **PII injection / shadow field on profile**: User A creates `/users/userA` with an unexpected `email: 'leak@example.com'` or `isAdmin: true`.
3. **Unverified email write**: Token with `email_verified: false` tries to create `/books/b1`.
4. **Owner spoofing on book create**: User A creates `/books/b1` with `ownerId: 'userB'`.
5. **Owner reassignment on book update**: User A updates `/books/b1` changing `ownerId` from `'userA'` to `'userB'`.
6. **Private book read leak**: User B attempts `get` on User A's book where `isPublic: false`.
7. **Blanket private list scrape**: User B runs `list` query on `/books` without filtering `isPublic == true`.
8. **Invalid color/font poisoning**: User A updates `coverColor: 'javascript:alert(1)'` or `titleFont: 'comic-sans'`.
9. **Rating out of bounds**: User A sets `rating: 99` or `rating: 'five'`.
10. **Unbounded array exhaustion**: User A submits `decorations` array with 31 items or `memories` array with 13 items.
11. **Forged timestamp**: User A sets `createdAt: Timestamp(2099-01-01)` or alters `createdAt` on update.
12. **Self-follow or spoofed follow ID**: User A creates `/follows/userA_userA` or `/follows/userB_userC`.
