
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const fs = require('fs');

dotenv.config({ path: './backend/.env' });

const MONGO_URI = "mongodb://127.0.0.1:27017/smartchef";

async function verify() {
    try {
        await mongoose.connect(MONGO_URI);
        const Recipe = mongoose.model('Recipe', new mongoose.Schema({}, { strict: false }));

        let out = "";
        const log = (msg) => { console.log(msg); out += msg + '\n'; };

        const approvedCount = await Recipe.countDocuments({ status: 'approved' });
        const pendingCount = await Recipe.countDocuments({ status: 'pending' });
        const rejectedCount = await Recipe.countDocuments({ status: 'rejected' });

        log("--- DB STATUS VERIFICATION ---");
        log(`Approved Recipes (Visible Publicly): ${approvedCount}`);
        log(`Pending Requests (Admin Dashboard):   ${pendingCount}`);
        log(`Rejected Recipes:                     ${rejectedCount}`);

        log("\n--- SAMPLE APPROVED (Should include defaults) ---");
        const approvedSamples = await Recipe.find({ status: 'approved' }).limit(5).select('title cuisine');
        approvedSamples.forEach(r => log(`[APPROVED] ${r.title} (${r.cuisine})`));

        log("\n--- SAMPLE PENDING ---");
        const pendingSamples = await Recipe.find({ status: 'pending' }).limit(5).select('title cuisine');
        pendingSamples.forEach(r => log(`[PENDING] ${r.title} (${r.cuisine})`));

        fs.writeFileSync('verify_status_out.txt', out);

    } catch (e) {
        console.error(e);
        fs.writeFileSync('verify_status_out.txt', "ERROR: " + e.message);
    } finally {
        await mongoose.disconnect();
    }
}
verify();
