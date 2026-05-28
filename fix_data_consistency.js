
const mongoose = require('mongoose');
const Recipe = require('./backend/models/Recipe');
const dotenv = require('dotenv');

dotenv.config({ path: './backend/.env' });

async function fixData() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to DB");

    try {
        // Fix: Update all recipes where isApproved is true but status is NOT approved
        const result = await Recipe.updateMany(
            { isApproved: true, status: { $ne: 'approved' } },
            { $set: { status: 'approved' } }
        );
        console.log(`Updated ${result.modifiedCount} recipes to status 'approved'.`);

        // Also ensure any recipe with no status gets a default if needed, 
        // but 'pending' is default in schema so new saves handle it.
        // Old docs might not have it.
        const pendingFix = await Recipe.updateMany(
            { status: { $exists: false } }, // check if field missing
            { $set: { status: 'pending' } }
        );
        console.log(`Updated ${pendingFix.modifiedCount} recipes with missing status to 'pending'.`);

    } catch (e) {
        console.log("Error:", e.message);
    }

    await mongoose.disconnect();
}

fixData();
