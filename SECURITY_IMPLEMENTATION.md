# SmartChef Security Implementation

## Overview
This document outlines the security measures implemented to protect the SmartChef application, ensuring that recipe content and user data are only accessible to authenticated users.

## 1. Authentication & Authorization Structure

### Frontend Security
- **Protected Routes**: All pages related to recipes (`/home`, `/recipes`, `/recipe/:id`, `/add-recipe`, `/saved-recipes`) are wrapped in a `ProtectedRoute` component.
  - Validates the presence of a JWT token in `localStorage`.
  - Redirects unauthorized users to `/login`.
- **Navigation Bar**: Links to protected features (Home, Recipes, Saved Recipes, Add Recipe, Logout) are conditionally rendered and hidden from unauthenticated users.
- **Admin Security**: Admin dashboard is protected by `AdminRoute`, ensuring only users with `role: "admin"` can access it.

### Backend Security
- **API Protection**: All recipe-related endpoints are now protected using the `protect` middleware, which validates the JWT token.
  - `GET /api/recipes`
  - `GET /api/recipes/:id`
  - `POST /api/recipes`
  - `PUT /api/recipes/:id/like`
  - `GET /api/users/saved`
  - `POST /api/users/saved/:id`
  - `DELETE /api/users/saved/:id`
  - `GET /api/recommendations/trending`
- **Data Isolation**: 
  - **Saved Recipes**: The `savedRecipes` list is stored within the User document. The `GET /api/users/saved` endpoint fetches data strictly for the user identified by the JWT token (`req.user.id`), preventing any cross-user data access.

## 2. Token Management
- **Login**: Upon successful login, a JWT token is stored in `localStorage` along with user role information.
- **API Requests**: Frontend components (`Recipes`, `RecipeDetails`, `SavedRecipes`, `AddRecipe`, `AdminDashboard`) attach the token in the `Authorization: Bearer <token>` header for every request to protected endpoints.
- **Token Expiry/Invalidation**: 
  - Frontend proactively checks for 401 Unauthorized responses from the API.
  - If a 401 is received (indicating an invalid or expired token), the application handles the error (and should ideally redirect to login, though current implementation shows an error message prompting login).

## 3. Implementation Details

### Modified Files
- `backend/routes/recipeRoutes.js`: Added `protect` middleware to GET routes.
- `backend/routes/recommendationRoutes.js`: Added `protect` middleware to trending route.
- `frontend/src/pages/Recipes.jsx`: Added token to API calls and 401 error handling.
- `frontend/src/pages/RecipeDetails.jsx`: Added token to API calls and 401 error handling.

## 4. Verification
- **Unauthorized Access**: Attempting to access explicit URLs (e.g., `/recipes`) redirects to Login.
- **API Direct Access**: Sending GET requests to `/api/recipes` without a header returns 401 Unauthorized.
- **User Isolation**: Users can only see their own saved recipes.
