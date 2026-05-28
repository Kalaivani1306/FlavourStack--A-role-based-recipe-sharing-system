
const mongoose = require('mongoose');
// Use a schema that allows any field to ensure we can read/write 'status' even if model definition varies
const recipeSchema = new mongoose.Schema({}, { strict: false });
const Recipe = mongoose.model('Recipe', recipeSchema);

const MONGO_URI = "mongodb://127.0.0.1:27017/smartchef";

async function run() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Connected to DB");

        const allCount = await Recipe.countDocuments({});
        console.log(`Total Recipes: ${allCount}`);

        // Count breakdown
        const approvedStatus = await Recipe.countDocuments({ status: 'approved' });
        const pendingStatus = await Recipe.countDocuments({ status: 'pending' });
        const rejectedStatus = await Recipe.countDocuments({ status: 'rejected' });
        const legacyApproved = await Recipe.countDocuments({ isApproved: true });
        const noStatus = await Recipe.countDocuments({ status: { $exists: false } });

        console.log(`Stats (Before Fix):`);
        console.log(`- status='approved': ${approvedStatus}`);
        console.log(`- status='pending': ${pendingStatus}`);
        console.log(`- status='rejected': ${rejectedStatus}`);
        console.log(`- isApproved=true: ${legacyApproved}`);
        console.log(`- No status: ${noStatus}`);

        // FIX 1: isApproved=true AND status!='approved' -> status='approved'
        const fix1 = await Recipe.updateMany(
            { isApproved: true, status: { $ne: 'approved' } },
            { $set: { status: 'approved' } }
        );
        console.log(`Fixed ${fix1.modifiedCount} recipes (isApproved=true -> status='approved')`);

        // FIX 2: No status -> 'pending' (or should it be 'approved'? Safest is pending, but if it was legacy data without approval system, might handle differently. Assuming pending.)
        const fix2 = await Recipe.updateMany(
            { status: { $exists: false } },
            { $set: { status: 'pending' } }
        );
        console.log(`Fixed ${fix2.modifiedCount} recipes (No status -> status='pending')`);

        // Final Verify
        const finalApproved = await Recipe.countDocuments({ status: 'approved' });
        console.log(`Final status='approved' count: ${finalApproved}`);

    } catch (e) {
        console.error("Error:", e);
    } finally {
        await mongoose.disconnect();
    }
}

run();
