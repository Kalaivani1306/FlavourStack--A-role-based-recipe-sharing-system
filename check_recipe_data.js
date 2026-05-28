const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "backend/.env") });

const Recipe = require("./backend/models/Recipe");

async function check() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB");
        const recipe = await Recipe.findOne({ images: { $exists: true, $not: { $size: 0 } } });
        if (recipe) {
            console.log("Recipe with images:");
            console.log(JSON.stringify(recipe, null, 2));
        } else {
            console.log("No recipe with images found.");
            const anyRecipe = await Recipe.findOne();
            console.log("Random recipe:");
            console.log(JSON.stringify(anyRecipe, null, 2));
        }
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

check();
