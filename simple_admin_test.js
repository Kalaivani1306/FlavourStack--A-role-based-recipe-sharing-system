const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

// Explicitly load .env from current dir
dotenv.config({ path: path.join(__dirname, '.env') });

console.log("STARTING ADMIN TEST...");
console.log("MONGO_URI:", process.env.MONGO_URI ? "Defined" : "Undefined");

if (!process.env.MONGO_URI) {
    console.error("Missing MONGO_URI in .env");
    process.exit(1);
}

const Recipe = require("./backend/models/Recipe");
// We need to require models before using them if they aren't loaded, usually.
// Recipe.js handles the schema definition.

const run = async () => {
    try {
        console.log("Connecting to DB...");
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected.");

        // 1. Create Dummy
        console.log("Creating recipe...");
        const r = await Recipe.create({
            title: "Test Rank Recipe",
            cuisine: "Test",
            steps: ["1"],
            ingredients: [],
            adminRanking: 0
        });
        console.log("Created:", r._id);

        // 2. Update Rank (Simulate Admin Action)
        console.log("Updating rank to 5...");
        r.adminRanking = 5;
        await r.save();
        console.log("Saved.");

        // Verify
        const check = await Recipe.findById(r._id);
        console.log("Fetched rank:", check.adminRanking);

        if (check.adminRanking === 5) {
            console.log("✅ RANKING SUCCESS");
        } else {
            console.log("❌ RANKING FAIL");
        }

        // Cleanup
        await Recipe.deleteOne({ _id: r._id });
        console.log("Cleaned up.");

        process.exit(0);
    } catch (e) {
        console.error("ERROR:", e);
        process.exit(1);
    }
};

run();
