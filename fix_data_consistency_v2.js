
const mongoose = require('mongoose');
const Recipe = require('./backend/models/Recipe');
const dotenv = require('dotenv');

// Directly use the URI if logic is tricky
const MONGO_URI = "mongodb://127.0.0.1:27017/smartchef";

async function fixData() {
    console.log("Connecting to:", MONGO_URI);
    await mongoose.connect(MONGO_URI);
    console.log("Connected to DB");

    try {
        const result = await Recipe.updateMany(
            { isApproved: true, status: { $ne: 'approved' } },
            { $set: { status: 'approved' } }
        );
        console.log(`Updated ${result.modifiedCount} recipes to status 'approved'.`);

        const pendingFix = await Recipe.updateMany(
            { status: { $exists: false } },
            { $set: { status: 'pending' } }
        );
        console.log(`Updated ${pendingFix.modifiedCount} recipes with missing status to 'pending'.`);

    } catch (e) {
        console.log("Error:", e.message);
    }

    await mongoose.disconnect();
}

fixData();
