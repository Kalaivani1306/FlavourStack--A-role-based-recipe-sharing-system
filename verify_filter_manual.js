
const axios = require('axios');
const API_URL = 'http://localhost:5000/api';

// Simple test to manually verify cuisine filter again after fix
async function run() {
    try {
        console.log("Fetching South Indian...");
        const res = await axios.get(`${API_URL}/recipes?cuisine=South%20Indian`);
        console.log(`South Indian Count: ${res.data.length}`);

        console.log("Fetching Italian...");
        const res2 = await axios.get(`${API_URL}/recipes?cuisine=Italian`);
        console.log(`Italian Count: ${res2.data.length}`);

        console.log("Fetching All...");
        const res3 = await axios.get(`${API_URL}/recipes?cuisine=All`);
        console.log(`All Count: ${res3.data.length}`);

        if (res.data.length > 0) {
            console.log("PASS: Found recipes for South Indian");
        } else {
            console.log("WARN: No recipes for South Indian (check if DB has them)");
        }

    } catch (e) {
        console.error("Error:", e.message);
    }
}
run();
