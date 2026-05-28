const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

// Load backend .env
dotenv.config({ path: path.join(__dirname, "backend", ".env") });

const Recipe = require("./backend/models/Recipe");

async function migrate() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB for migration");

        const recipes = await Recipe.find({});
        console.log(`Found ${recipes.length} recipes to check...`);

        let updatedCount = 0;
        for (let recipe of recipes) {
            let changed = false;
            
            // Sync imageUrl from fileUrl or first image
            if (!recipe.imageUrl) {
                if (recipe.fileUrl) {
                    recipe.imageUrl = recipe.fileUrl;
                    changed = true;
                } else if (recipe.images && recipe.images.length > 0) {
                    recipe.imageUrl = recipe.images[0].url;
                    changed = true;
                }
            }

            if (changed) {
                await recipe.save();
                updatedCount++;
            }
        }

        console.log(`Migration complete. Updated ${updatedCount} recipes.`);
        process.exit(0);
    } catch (err) {
        console.error("Migration failed:", err);
        process.exit(1);
    }
}

migrate();
