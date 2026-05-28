
const axios = require('axios');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './backend/.env' });

const API_URL = 'http://localhost:5000/api';

async function testFiltering() {
    console.log("Testing Cuisine Filtering...");

    try {
        // 1. Get All Approved
        console.log("Fetching ALL...");
        const resAll = await axios.get(`${API_URL}/recipes`);
        console.log(`Total Approved Recipes: ${resAll.data.length}`);

        // Check cuisines present
        const cuisines = [...new Set(resAll.data.map(r => r.cuisine))];
        console.log("Available cuisines:", cuisines);

        if (cuisines.length === 0) {
            console.log("No recipes to test filtering with.");
            return;
        }

        // 2. Filter by first cuisine found
        const testCuisine = cuisines[0];
        console.log(`Filtering by '${testCuisine}'...`);

        const resFilter = await axios.get(`${API_URL}/recipes?cuisine=${encodeURIComponent(testCuisine)}`);
        console.log(`Filtered Count: ${resFilter.data.length}`);

        // Verify
        const allMatch = resFilter.data.every(r => r.cuisine.toLowerCase() === testCuisine.toLowerCase());
        if (allMatch && resFilter.data.length > 0) {
            console.log("PASS: Filtered recipes match cuisine.");
        } else if (resFilter.data.length === 0) {
            console.log("WARN: Filter returned 0 results (maybe case mismatch issues if not strictly handled?)");
        } else {
            console.log("FAIL: Some recipes do not match query.");
            resFilter.data.forEach(r => console.log(`- ${r.title} (${r.cuisine})`));
        }

        // 3. Test case insensitive
        const lowerCuisine = testCuisine.toLowerCase();
        console.log(`Filtering by '${lowerCuisine}' (case insensitive)...`);
        const resLower = await axios.get(`${API_URL}/recipes?cuisine=${encodeURIComponent(lowerCuisine)}`);
        console.log(`Filtered Count (lower): ${resLower.data.length}`);

        if (resLower.data.length === resFilter.data.length) {
            console.log("PASS: Case insensitive filtering works.");
        } else {
            console.log("FAIL: Counts differ between case variations.");
        }

    } catch (e) {
        console.error("Test Error:", e.message);
        if (e.response) console.log(e.response.data);
    }
}

testFiltering();
