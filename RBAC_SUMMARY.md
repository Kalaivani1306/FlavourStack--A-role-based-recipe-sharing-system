# Role-Based Access Control Implementation

## Overview
Implemented strict role-based access control (RBAC) where user roles (`admin` vs `user`) are determined securely from the database.

## Key Features

### 1. Unified Authentication
- **Single Login**: Both admins and users log in via `/login`.
- **Role Detection**: The backend `authController` retrieves the role from the database.
- **Redirection**: 
  - Admins -> `/admin` (Admin Dashboard)
  - Users -> `/home` (User Homepage)

### 2. Recipe Submission & Approval Workflow
- **User Submission**: Recipes submitted by normal users default to `isApproved: false` (Pending).
- **Admin Submission**: Recipes created by admins (if logic allows) are auto-approved (`isApproved: true`).
- **Review Process**:
  - Pending recipes appear in the **"Pending Actions"** tab of the Admin Dashboard.
  - Admins can **Approve** (sets `isApproved: true`) or **Reject** (deletes recipe).

### 3. Strict Visibility Rules
- **Public/User View**:
  - `GET /api/recipes`: Returns **only** approved recipes.
  - `GET /api/recipes/:id`: Returns 404 if recipe is not approved (unless requester is Admin or Owner).
- **Admin View**:
  - `GET /api/admin/pending`: Returns all unapproved recipes.
  - `GET /api/admin/recipes`: Returns all recipes regardless of status.

### 4. Admin Privileges
- **Full CRUD**: Admins can Edit, Delete, and Manage all recipes.
- **Database Enforcement**: `adminRoutes.js` middleware protects these endpoints using `isAdmin` check.

## Testing & Verification
- **Admin Access**: verified via `force_seed.js` which ensures `admin@smartchef.com` and `kalai.smartchef@gmail.com` (if present) are admins.
- **Data Integrity**: Database fields `role` and `isApproved` drive the logic.
