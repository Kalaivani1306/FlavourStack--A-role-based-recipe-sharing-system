
const mongoose = require('mongoose');
const Recipe = require('./backend/models/Recipe');
const dotenv = require('dotenv');

dotenv.config({ path: './backend/.env' });

async function checkRecipes() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to DB");

    try {
        const allRecipes = await Recipe.find({});
        console.log(`Total Recipes: ${allRecipes.length}`);

        const approvedStatus = allRecipes.filter(r => r.status === 'approved');
        const approvedBool = allRecipes.filter(r => r.isApproved === true);
        const pendingStatus = allRecipes.filter(r => r.status === 'pending');
        const rejectedStatus = allRecipes.filter(r => r.status === 'rejected');
        const noStatus = allRecipes.filter(r => !r.status);

        console.log(`Status 'approved': ${approvedStatus.length}`);
        console.log(`isApproved 'true': ${approvedBool.length}`);
        console.log(`Status 'pending': ${pendingStatus.length}`);
        console.log(`Status 'rejected': ${rejectedStatus.length}`);
        console.log(`No Status: ${noStatus.length}`);

        // Check for mismatch
        const mismatch = allRecipes.filter(r => r.isApproved === true && r.status !== 'approved');
        console.log(`Mismatch (isApproved=true but status!=approved): ${mismatch.length}`);

        if (mismatch.length > 0) {
            console.log("Found mismatches. Sample ID:", mismatch[0]._id);
        }

    } catch (e) {
        console.log("Error:", e.message);
    }

    await mongoose.disconnect();
}

checkRecipes();
