
const mongoose = require('mongoose');
// Define temporary schema to avoid imports
const recipeSchema = new mongoose.Schema({}, { strict: false });
const Recipe = mongoose.model('Recipe', recipeSchema);

const MONGO_URI = "mongodb://127.0.0.1:27017/smartchef";

async function fixData() {
    console.log("Connecting to:", MONGO_URI);
    await mongoose.connect(MONGO_URI);
    console.log("Connected to DB");

    try {
        // Fix 1: Sync status with isApproved
        const result = await Recipe.updateMany(
            { isApproved: true, status: { $ne: 'approved' } },
            { $set: { status: 'approved' } }
        );
        console.log(`Updated ${result.modifiedCount} approved recipes.`);

        // Fix 2: Set default status to pending if missing
        const pendingFix = await Recipe.updateMany(
            { status: { $exists: false } },
            { $set: { status: 'pending' } }
        );
        console.log(`Updated ${pendingFix.modifiedCount} recipes to pending.`);

        // Fix 3: Handle rejected mismatch (optional)
        const rejectedFix = await Recipe.updateMany(
            { isApproved: false, status: { $ne: 'rejected' }, status: { $ne: 'pending' } },
            // Wait, isApproved: false could mean pending OR rejected.
            // If status is 'approved' but isApproved is false, that's a problem. 
            // If status is NOT 'approved', it's fine.
            // Let's just trust status if it exists.

            // Just check counts again
        );

        const all = await Recipe.find({});
        const approved = all.filter(r => r.status === 'approved');
        console.log(`Total: ${all.length}, Approved: ${approved.length}`);

    } catch (e) {
        console.log("Error:", e.message);
    }

    await mongoose.disconnect();
}

fixData();
