
const mongoose = require('mongoose');
const fs = require('fs');

console.log("Starting script...");
fs.writeFileSync('start_check.txt', 'Script started');

const MONGO_URI = "mongodb://127.0.0.1:27017/smartchef";

async function checkCounts() {
    try {
        await mongoose.connect(MONGO_URI);
        const Recipe = mongoose.model('Recipe', new mongoose.Schema({}, { strict: false }));

        const count = await Recipe.countDocuments({});
        const approved = await Recipe.countDocuments({ status: 'approved' });

        const output = `Total: ${count}\nApproved: ${approved}`;
        fs.writeFileSync('counts.txt', output);
        console.log(output);

    } catch (e) {
        fs.writeFileSync('counts_error.txt', e.message);
        console.error(e);
    } finally {
        await mongoose.disconnect();
    }
}
checkCounts();
