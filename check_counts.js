
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: './backend/.env' });

const MONGO_URI = "mongodb://127.0.0.1:27017/smartchef";

async function checkCounts() {
    try {
        await mongoose.connect(MONGO_URI);
        const Recipe = mongoose.model('Recipe', new mongoose.Schema({}, { strict: false }));

        const count = await Recipe.countDocuments({});
        const approved = await Recipe.countDocuments({ status: 'approved' });

        console.log(`Total Recipes: ${count}`);
        console.log(`Approved Recipes: ${approved}`);

        // List cuisines
        const cuisines = await Recipe.distinct('cuisine');
        console.log("Cuisines in DB:", cuisines);

    } catch (e) {
        console.error(e);
    } finally {
        await mongoose.disconnect();
    }
}
checkCounts();
