
const axios = require('axios');
const mongoose = require('mongoose');
const User = require('./backend/models/User');
const Recipe = require('./backend/models/Recipe');
const dotenv = require('dotenv');

dotenv.config({ path: './backend/.env' });

const API_URL = 'http://localhost:5000/api';

async function runTest() {
    console.log('--- Starting Full Lifecycle Test ---');
    // Need to ensure DB connection for direct verification if needed, but mostly testing via API
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to DB");


    try {
        // 1. Login/Register Normal User
        const userEmail = `lifecycle_user_${Date.now()}@example.com`;
        const userPass = 'password123';
        console.log(`Creating user: ${userEmail}`);

        let userToken;
        try {
            const res = await axios.post(`${API_URL}/auth/register`, {
                name: 'Lifecycle User',
                email: userEmail,
                password: userPass
            });
            userToken = res.data.token;
        } catch (e) {
            console.error("Register failed", e.response?.data);
            return;
        }

        // 2. Submit Recipe (Status: Pending)
        console.log('Submitting recipe...');
        const title = `Lifecycle Recipe ${Date.now()}`;
        const recipePayload = {
            title,
            description: "Test description",
            cuisine: "Italian",
            ingredients: [{ name: "Flour", quantity: "1", unit: "kg" }],
            steps: ["Mix flour", "Add water", "Knead dough"], // Sending strings!
            image: "https://example.com/img.jpg"
        };

        const submitRes = await axios.post(`${API_URL}/recipes`, recipePayload, {
            headers: { Authorization: `Bearer ${userToken}` }
        });

        const recipeId = submitRes.data.recipe._id;
        console.log(`Recipe submitted: ${recipeId}. Status: ${submitRes.data.recipe.status}`);

        if (submitRes.data.recipe.status !== 'pending') {
            console.error("FAIL: Recipe status is not pending");
        }

        // 3. Verify NOT visible in public API
        console.log('Verifying invisibility in public API...');
        const publicRes1 = await axios.get(`${API_URL}/recipes`, {
            headers: { Authorization: `Bearer ${userToken}` }
        });
        const found1 = publicRes1.data.find(r => r._id === recipeId);
        if (found1) {
            console.error("FAIL: Pending recipe is visible in public API!");
        } else {
            console.log("PASS: Pending recipe is hidden from public API.");
        }

        // 4. Admin Check
        console.log('Logging in as Admin...');
        const adminRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@smartchef.com',
            password: 'admin123'
        });
        const adminToken = adminRes.data.token;

        console.log('Checking Admin Pending List...');
        const pendingRes = await axios.get(`${API_URL}/admin/pending`, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });

        const foundPending = pendingRes.data.recipes.find(r => r._id === recipeId);

        // Check steps content
        if (foundPending) {
            console.log("PASS: Recipe found in admin pending list.");
            console.log("Steps content:", foundPending.steps);
            if (foundPending.steps.length === 0 || typeof foundPending.steps[0] !== 'string') {
                console.error("FAIL: Steps not saved correctly! Got:", foundPending.steps);
            } else {
                console.log("PASS: Steps saved correctly.");
            }
        } else {
            console.error("FAIL: Recipe NOT found in admin pending list.");
        }

        // 5. Approve
        console.log('Approving recipe...');
        await axios.put(`${API_URL}/admin/approve/${recipeId}`, {}, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });
        console.log('Approved.');

        // 6. Verify Visible in Public API
        console.log('Verifying visibility in public API...');
        // We can use same user token or no token (if public API is public, wait, getRecipes is public but we used token in checking code)
        // Actually getRecipes in controller is Public access, but middleware in route check?
        // Routes: router.get("/", protect, getRecipes); -> PROTECTED!
        // Public API should be Public? User request says "Public recipe listing API".
        // Usually listings are public. But code has `protect`.
        // I should check if it SHOULD be protected.
        // "Ensure that all APIs correctly connect... no recipe should be silently dropped".
        // If it is protected, user needs login.
        // But let's check visibility with token.
        const publicRes2 = await axios.get(`${API_URL}/recipes`, {
            headers: { Authorization: `Bearer ${userToken}` }
        });
        const found2 = publicRes2.data.find(r => r._id === recipeId);

        if (found2) {
            console.log("PASS: Approved recipe is visible in public API.");
        } else {
            console.error("FAIL: Approved recipe is NOT visible in public API.");
        }

    } catch (err) {
        console.error("Test Failed:", err.message);
        if (err.response) console.error(err.response.data);
    } finally {
        await mongoose.disconnect();
    }
}

runTest();
