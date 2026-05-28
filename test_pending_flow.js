
const axios = require('axios');
const mongoose = require('mongoose');
const User = require('./backend/models/User'); // Adjust path if needed
const Recipe = require('./backend/models/Recipe');
const dotenv = require('dotenv');

dotenv.config({ path: './backend/.env' });

const API_URL = 'http://localhost:5000/api';

async function runTest() {
    console.log('--- Starting Pending Recipe Flow Test ---');

    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    try {
        // 1. Create/Get Normal User
        const userEmail = 'normaluser_test@example.com';
        const userPass = 'password123';
        let user = await User.findOne({ email: userEmail });
        if (!user) {
            user = await User.create({
                name: 'Normal User',
                email: userEmail,
                password: userPass, // Note: password hashing might prevent direct login if not using auth register flow? 
                // We should use the register endpoint or ensure password matches hashed logic if manually creating.
                // Better to use register endpoint if possible, gives token.
            });
            // But manual creation bypasses hashing middleware if pre-save hook exists? 
            // User model usually has pre-save.
        }

        // Login as user to get token
        console.log('Logging in as user...');
        let userToken;
        try {
            const res = await axios.post(`${API_URL}/auth/login`, {
                email: userEmail,
                password: userPass
            });
            userToken = res.data.token;
        } catch (e) {
            // If login fails (maybe user exists but different password), let's register a new random one
            const rand = Math.floor(Math.random() * 10000);
            const res = await axios.post(`${API_URL}/auth/register`, {
                name: `User ${rand}`,
                email: `user${rand}@example.com`,
                password: 'password123'
            });
            userToken = res.data.token;
            console.log(`Registered new user: user${rand}@example.com`);
        }

        // 2. Submit a Recipe
        console.log('Submitting a recipe...');
        const recipeTitle = `Pending Test Recipe ${Date.now()}`;
        const recipeRes = await axios.post(`${API_URL}/recipes`, {
            title: recipeTitle,
            description: "A test recipe",
            cuisine: "Italian",
            ingredients: [{ name: "Pasta", quantity: "1", unit: "kg" }],
            steps: ["Boil water", "Cook pasta"],
            image: "https://example.com/img.jpg"
        }, {
            headers: { Authorization: `Bearer ${userToken}` }
        });

        console.log('Recipe submitted. Response status:', recipeRes.status);
        const recipeId = recipeRes.data.recipe._id;
        console.log('Recipe ID:', recipeId);
        console.log('Recipe Status (from response):', recipeRes.data.recipe.status);

        if (recipeRes.data.recipe.status !== 'pending') {
            console.error('FAIL: Status should be pending!');
        } else {
            console.log('PASS: Status is pending.');
        }

        // 3. Login as Admin
        // Assuming admin exists (admin@smartchef.com / admin123) - typical seed
        console.log('Logging in as admin...');
        let adminToken;
        try {
            const res = await axios.post(`${API_URL}/auth/login`, {
                email: 'admin@smartchef.com',
                password: 'admin123'
                // Note: if default password changed, this might fail. 
                // Ideally we create a temp admin if needed, but 'admin@smartchef.com' is standard in this project contexts.
            });
            adminToken = res.data.token;
        } catch (e) {
            console.error('Admin login failed. Checking manual creation...');
            // Try creating one? Or just fail.
            throw new Error("Admin login failed");
        }

        // 4. Fetch Pending Recipes
        console.log('Fetching pending recipes as admin...');
        const pendingRes = await axios.get(`${API_URL}/admin/pending`, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });

        console.log('Pending Recipes Count:', pendingRes.data.count);
        const found = pendingRes.data.recipes.find(r => r._id === recipeId);

        if (found) {
            console.log('PASS: Created recipe found in pending list.');
        } else {
            console.error('FAIL: Created recipe NOT found in pending list.');
        }

    } catch (err) {
        console.error('Test Error:', err.message);
        if (err.response) console.error(err.response.data);
    } finally {
        await mongoose.disconnect();
    }
}

runTest();
