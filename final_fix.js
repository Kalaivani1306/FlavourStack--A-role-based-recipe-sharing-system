
const mongoose = require('mongoose');
const MONGO_URI = "mongodb://127.0.0.1:27017/smartchef";

async function run() {
    try {
        console.log("Connecting...");
        await mongoose.connect(MONGO_URI);
        console.log("Connected.");

        const Recipe = mongoose.model('Recipe', new mongoose.Schema({}, { strict: false }));

        // Count before
        const beforeApproved = await Recipe.countDocuments({ status: 'approved' });
        console.log(`Before Approved Count: ${beforeApproved}`);

        // Update 1: Fix isApproved mismatch
        const res1 = await Recipe.updateMany(
            { isApproved: true, status: { $ne: 'approved' } },
            { $set: { status: 'approved' } }
        );
        console.log(`Updated ${res1.modifiedCount} recipes relying on isApproved.`);

        // Update 2: Fix missing status
        const res2 = await Recipe.updateMany(
            { status: { $exists: false } },
            { $set: { status: 'pending' } }
        );
        console.log(`Updated ${res2.modifiedCount} recipes with no status to pending.`);

        // Count after
        const afterApproved = await Recipe.countDocuments({ status: 'approved' });
        console.log(`After Approved Count: ${afterApproved}`);

    } catch (err) {
        console.error("Error:", err);
    } finally {
        await mongoose.disconnect();
        console.log("Done.");
    }
}
run();
