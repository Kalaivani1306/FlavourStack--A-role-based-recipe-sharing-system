
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const MONGO_URI = "mongodb://127.0.0.1:27017/smartchef";
const DATA_DIR = path.join(__dirname, 'frontend/src/data/recipes');

const recipeSchema = new mongoose.Schema({
    title: { type: String, unique: true },
    cuisine: String,
    ingredients: [],
    steps: [],
    status: { type: String, default: 'approved' }
}, { strict: false });

const Recipe = mongoose.model('Recipe', recipeSchema);

async function run() {
    try {
        console.log("Connecting...");
        await mongoose.connect(MONGO_URI);

        const files = fs.readdirSync(DATA_DIR).filter(f => f.endsWith('.js') && f !== 'index.js');
        console.log("Files:", files);

        for (const file of files) {
            console.log(`Reading ${file}`);
            let content = fs.readFileSync(path.join(DATA_DIR, file), 'utf8');

            // Extract the array using regex
            // Look for: const variableName = [ ... ];
            // We want just the content inside [ ... ]

            // This is brittle but we only need it to work for these specific files
            const arrayMatch = content.match(/=\s*(\[\s*\{[\s\S]*\}\s*\])/);
            if (!arrayMatch) {
                console.log(`Could not find array in ${file}`);
                continue;
            }

            try {
                // We have the array string: [{...}, {...}]
                // But it's JS object notation (keys without quotes usually), not JSON.
                // We need to parse it. 'eval' is easiest here since we trust local files.
                const recipes = eval(arrayMatch[1]);
                console.log(`Found ${recipes.length} recipes in ${file}`);

                for (const r of recipes) {
                    try {
                        const exists = await Recipe.findOne({ title: r.title });
                        if (!exists) {
                            await Recipe.create({
                                title: r.title,
                                description: r.description || `${r.cuisine} ${r.category}`,
                                cuisine: r.cuisine,
                                mealType: r.category ? r.category.toLowerCase() : 'main course',
                                cookingTime: r.time,
                                ingredients: r.ingredients.map(i => (typeof i === 'string' ? { name: i, quantity: 1, unit: 'unit' } : i)),
                                steps: r.steps,
                                images: [{ url: r.image }],
                                status: 'approved',
                                isApproved: true,
                                adminRanking: 0
                            });
                            console.log(`+ Added: ${r.title}`);
                        } else {
                            if (exists.status !== 'approved') {
                                exists.status = 'approved';
                                exists.isApproved = true;
                                await exists.save();
                                console.log(`~ Updated status: ${r.title}`);
                            }
                        }
                    } catch (e) {
                        console.log(`Error adding ${r.title}: ${e.message}`);
                    }
                }

            } catch (e) {
                console.log(`Failed to eval content of ${file}: ${e.message}`);
            }
        }

    } catch (e) {
        console.error(e);
    } finally {
        await mongoose.disconnect();
    }
}
run();
