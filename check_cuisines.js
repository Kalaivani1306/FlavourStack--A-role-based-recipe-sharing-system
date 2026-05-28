
const mongoose = require('mongoose');
const Recipe = require('./backend/models/Recipe');
const dotenv = require('dotenv');

dotenv.config({ path: './backend/.env' });

async function checkCuisines() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to DB");

    try {
        const recipes = await Recipe.find({}, 'title cuisine status isApproved');
        console.log(`Total Recipes: ${recipes.length}`);

        const cuisines = {};
        recipes.forEach(r => {
            if (!cuisines[r.cuisine]) cuisines[r.cuisine] = 0;
            cuisines[r.cuisine]++;
        });

        console.log("Cuisine Counts:", cuisines);

        // Show some examples
        recipes.slice(0, 5).forEach(r => {
            console.log(`"${r.title}" - Cuisine: "${r.cuisine}" (Status: ${r.status})`);
        });

    } catch (e) {
        console.log("Error:", e.message);
    }

    await mongoose.disconnect();
}

checkCuisines();
