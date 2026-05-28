# Admin Panel Setup Guide

## 🎯 Overview
The Flavourstack application now has a complete Admin Panel where administrators can review and approve/reject user-submitted recipes.

---

## 🔐 Creating an Admin User

Since the registration form creates regular users by default, you need to manually update a user's role to "admin" in the MongoDB database.

### Method 1: Using MongoDB Compass (GUI)

1. **Open MongoDB Compass** and connect to your database
2. Navigate to your database → `users` collection
3. Find the user you want to make admin
4. Click "Edit Document"
5. Change the `role` field from `"user"` to `"admin"`
6. Click "Update"

### Method 2: Using MongoDB Shell

```bash
# Connect to MongoDB
mongosh

# Switch to your database (replace 'smartchef' with your database name)
use smartchef

# Update a user to admin (replace email with actual email)
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)

# Verify the change
db.users.findOne({ email: "admin@example.com" })
```

### Method 3: Using Mongoose in Node.js

Create a temporary script `makeAdmin.js` in the backend folder:

```javascript
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./models/User");

dotenv.config();

const makeAdmin = async (email) => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    const user = await User.findOneAndUpdate(
      { email: email },
      { role: "admin" },
      { new: true }
    );
    
    if (user) {
      console.log(`✅ ${user.name} is now an admin!`);
    } else {
      console.log("❌ User not found");
    }
    
    process.exit(0);
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
};

// Replace with the email of the user you want to make admin
makeAdmin("admin@example.com");
```

Run it:
```bash
cd backend
node makeAdmin.js
```

---

## 📋 Admin Panel Features

### Access the Admin Panel
1. **Login** with an admin account
2. You'll see a **👑 Admin Panel** link in the navbar
3. Click it to access the admin dashboard

### Admin Dashboard (`/admin`)

The admin dashboard shows all **pending recipes** (recipes waiting for approval).

#### Recipe Information Displayed:
- **Recipe Title**
- **Cuisine Type** (e.g., South Indian, Italian)
- **Meal Type** (Breakfast, Lunch, Dinner, Snack)
- **Spice Level** (Low, Medium, High)
- **Description**
- **Ingredients** (with quantities and units)
- **Cooking Steps**
- **Cooking Time** and **Servings**
- **Submitted By** (user name and email)
- **Submission Date**

#### Actions Available:
1. **✅ Approve** - Approves the recipe and makes it visible to all users
2. **❌ Reject** - Deletes the recipe permanently

---

## 🔄 Workflow

### User Submission Flow:
```
User submits recipe
    ↓
Recipe saved with isApproved: false
    ↓
Recipe appears in Admin Panel
    ↓
Admin reviews recipe
    ↓
Admin approves OR rejects
    ↓
If approved: Recipe visible to all users
If rejected: Recipe deleted
```

### Admin Review Process:
1. Navigate to `/admin`
2. Review pending recipes
3. Check ingredients, steps, and details
4. Click **Approve** to publish the recipe
5. Click **Reject** to delete the recipe (with confirmation)

---

## 🛠️ API Endpoints (Admin)

### Get Pending Recipes
```
GET /api/admin/pending
Headers: Authorization: Bearer <JWT_TOKEN>
```

### Get All Recipes (Approved + Pending)
```
GET /api/admin/recipes
Headers: Authorization: Bearer <JWT_TOKEN>
```

### Approve Recipe
```
PUT /api/admin/approve/:id
Headers: Authorization: Bearer <JWT_TOKEN>
```

### Reject Recipe
```
DELETE /api/admin/reject/:id
Headers: Authorization: Bearer <JWT_TOKEN>
```

---

## 🎨 UI Features

### Visual Indicators:
- **Orange Badge** - Cuisine type
- **Blue Badge** - Meal type
- **Red Badge with 🌶️** - Spice level
- **Purple Link** - Admin Panel (only visible to admins)
- **Green Button** - Approve action
- **Red Button** - Reject action

### User Experience:
- **Loading States** - Shows spinner while fetching recipes
- **Empty State** - "No pending recipes" message when all reviewed
- **Confirmation Dialog** - Asks for confirmation before rejecting
- **Success Alerts** - Shows success/error messages
- **Responsive Design** - Works on all screen sizes

---

## 🔒 Security

### Backend Protection:
- All admin routes require **JWT authentication**
- All admin routes require **admin role** verification
- Uses `protect` middleware to verify token
- Uses `isAdmin` middleware to verify role

### Frontend Protection:
- Admin Panel link only shows for admin users
- Checks `user.role === "admin"` from localStorage
- Protected route requires authentication

---

## 📊 Testing the Admin Panel

### Step 1: Create Test Users
```bash
# Register a regular user
POST /api/auth/register
{
  "name": "Regular User",
  "email": "user@test.com",
  "password": "password123"
}

# Register an admin user (then manually update role in DB)
POST /api/auth/register
{
  "name": "Admin User",
  "email": "admin@test.com",
  "password": "admin123"
}
```

### Step 2: Make User Admin
```bash
# In MongoDB
db.users.updateOne(
  { email: "admin@test.com" },
  { $set: { role: "admin" } }
)
```

### Step 3: Submit a Recipe
1. Login as regular user
2. Go to "Add Recipe"
3. Fill out the form
4. Submit

### Step 4: Review as Admin
1. Logout
2. Login as admin user
3. Click "👑 Admin Panel"
4. Review and approve/reject the recipe

---

## 🚀 Quick Start

1. **Register a user** at `/register`
2. **Make them admin** using MongoDB:
   ```javascript
   db.users.updateOne(
     { email: "YOUR_EMAIL" },
     { $set: { role: "admin" } }
   )
   ```
3. **Logout and login again** (to refresh user data)
4. **See the Admin Panel link** in navbar
5. **Click it** to access the dashboard
6. **Review recipes** and approve/reject them

---

## 💡 Tips

- **Always logout and login again** after changing user role in database
- **Regular users won't see** the Admin Panel link
- **Rejected recipes are permanently deleted** - use with caution
- **Approved recipes appear** in the main recipes list immediately
- **Check the console** for any API errors during testing

---

## 🎉 Success!

Your Flavourstack admin panel is now fully functional! Admins can:
✅ View all pending recipes
✅ See detailed recipe information
✅ Approve recipes to make them public
✅ Reject and delete inappropriate recipes
✅ See who submitted each recipe
✅ Track submission dates

The system is ready for production use!
