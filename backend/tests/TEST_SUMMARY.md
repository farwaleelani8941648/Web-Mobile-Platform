# Backend Test Summary

This document provides a comprehensive overview of all unit tests in the backend codebase.

## Overview

**Total Test Files:** 22
**Total Tests:** 172
**Test Coverage:** Admin Panel, Books Management, Player Features

---

## Test Files by Category

### 🔐 Admin Panel Tests (5 files, 49 tests)

#### 1. `getUsers.test.ts` (7 tests)
**Route:** `GET /admin/users`
- ✅ Authentication & Authorization checks
- ✅ Empty results & Non-deleted users filtering
- ✅ Users ordered by createdAt descending

#### 2. `createUser.test.ts` (17 tests)
**Route:** `POST /admin/users`
- ✅ Input validation (email, password, name)
- ✅ Duplicate user detection
- ✅ Role assignment (default & custom)
- ✅ Edge cases & Error handling

#### 3. `deleteUser.test.ts` (7 tests)
**Route:** `DELETE /admin/users/:userId`
- ✅ Self-deletion prevention
- ✅ Soft delete functionality
- ✅ Session cleanup

#### 4. `suspendUser.test.ts` (8 tests)
**Route:** `PATCH /admin/users/:userId`
- ✅ Suspend/Unsuspend logic
- ✅ Session termination on suspend
- ✅ Self-suspension prevention

#### 5. `updateUserRole.test.ts` (10 tests)
**Route:** `PATCH /admin/users/:userId`
- ✅ Role validation & updates
- ✅ Self-role change prevention

---

### 📚 Books Tests (16 files, 116 tests)

#### 6. `searchBooks.test.ts` (18 tests)
**Route:** `GET /searchBooks`
- ✅ Search by title, author email, or both
- ✅ Case-insensitive search & Default behavior
- ✅ Pagination limit validation

#### 7. `getBookActivities.test.ts` (19 tests)
**Route:** `GET /bookActivities/:bookId`
- ✅ Retrieval of activities with book details
- ✅ Input validation (bookId format)
- ✅ Handling of null/empty logs

#### 8. `createBook.test.ts` (7 tests)
**Route:** `POST /createBook`
- ✅ Role check (Author required)
- ✅ Image upload simulation (Supabase)
- ✅ Creation of initial Page 1 & BookEdit record

#### 9. `createLinkPage.test.ts` (7 tests)
**Route:** `POST /createLinkPage`
- ✅ Link creation with XP and Class requirements
- ✅ Conflict handling (Duplicate links)
- ✅ Validation of Choice text

#### 10. `createNewPage.test.ts` (9 tests)
**Route:** `POST /createNewPage`
- ✅ Creation of standalone pages (auto-index)
- ✅ Creation of linked pages (with choice/XP)
- ✅ Activity recording for both scenarios

#### 11. `deleteBook.test.ts` (7 tests)
**Route:** `DELETE /books/:bookId`
- ✅ Cascade delete (Links -> Pages -> Edits -> Activities -> Book)
- ✅ Admin & Author authorization
- ✅ Conditional logic for empty books

#### 12. `deletePage.test.ts` (7 tests)
**Route:** `DELETE /books/pages/:pageId`
- ✅ Safe deletion (removes links first)
- ✅ Role verification

#### 13. `getAuthorsBook.test.ts` (5 tests)
**Route:** `GET /books/authors`
- ✅ Filters authors for invitation (excludes self & existing collabs)
- ✅ Search functionality & Pagination
- ✅ Transaction mocking

#### 14. `getBooks.test.ts` (4 tests)
**Route:** `GET /books`
- ✅ Retrieval of user's own books
- ✅ Handling of unauthenticated requests (returns empty/safe)
- ✅ Database error mapping

#### 15. `getInvitedBooks.test.ts` (2 tests)
**Route:** `GET /books/invited`
- ✅ Retrieval of books where user is editor but not author
- ✅ Complex Prisma filtering (`some` + `not`)
- ✅ 401 Unauthorized check

#### 16. `getNeighboursPages.test.ts` (4 tests)
**Route:** `GET /books/:bookId/:pageIndex`
- ✅ Deep nested retrieval (Next/Prev links, Classes)
- ✅ Contextual full page list
- ✅ Parameter validation (NaN checks)

#### 17. `getPages.test.ts` (3 tests)
**Route:** `GET /books/:bookId/pages`
- ✅ Full book page listing (ordered by index)
- ✅ Verification of nested link structure
- ✅ Input validation

#### 18. `inviteAuthorBook.test.ts` (5 tests)
**Route:** `POST /books/invite`
- ✅ Successful invitation by book owner
- ✅ Authorization check (only owner can invite)
- ✅ Handling of non-existent books

#### 19. `savePage.test.ts` (7 tests)
**Route:** `PUT /books/pages/:pageId`
- ✅ Content update (text & image)
- ✅ Graph connectivity check (Playability validation)
- ✅ Auto-status update (DRAFT vs DRAFT_READY)
- ✅ Permission checks (Editor/Author)

#### 20. `updatePagesIndices.test.ts` (6 tests)
**Route:** `PUT /books/pages/indices`
- ✅ Batch update using Prisma Transaction
- ✅ Input validation (Array check)
- ✅ Role verification

#### 21. `updateBookStatus.test.ts` (6 tests)
**Route:** `PATCH /books/status`
- ✅ Status update (PUBLISHED, DRAFT_READY)
- ✅ IsPlayable flag update
- ✅ Admin vs Author permissions (Admin can edit any)

---

### 🎮 Player Tests (1 file, 7 tests)

#### 22. `getAllCharacters.test.ts` (7 tests)
**Route:** `GET /getAllCharacters`
- ✅ Character retrieval with User relation
- ✅ Filtering valid characters (XP/Name)
- ✅ Ordering

---


## Running Tests

```bash
# Run all tests
npm test

# Run tests by folder
npm test tests/routes/Books/
npm test tests/routes/Admin/