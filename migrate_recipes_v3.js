
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const LOG_FILE = 'migration_log.txt';
function log(msg) {
    fs.appendFileSync(LOG_FILE, msg + '\n');
    console.log(msg);
}

log("Starting migration script v3...");

const MONGO_URI = "mongodb://127.0.0.1:27017/smartchef";
const DATA_DIR = path.join(__dirname, 'frontend/src/data/recipes');

// Schema
const recipeSchema = new mongoose.Schema({}, { strict: false });
const Recipe = mongoose.model('Recipe', recipeSchema);

async function run() {
    try {
        log("Connecting to DB...");
        await mongoose.connect(MONGO_URI);
        log("Connected.");

        const files = fs.readdirSync(DATA_DIR).filter(f => f.endsWith('.js') && f !== 'index.js');
        log(`Found ${files.length} files.`);

        let totalAdded = 0;

        for (const f of files) {
            log(`Processing ${f}...`);
            const content = fs.readFileSync(path.join(DATA_DIR, f), 'utf8');

            // Extract the array name and content
            // Pattern: const NAME = [...]; export default NAME;
            // We'll strip export and eval the rest

            // Regex to strip export default, allowing optional semicolon and whitespace
            let cleanContent = content.replace(/export default\s+\w+;?/g, '');

            // We need to capture the variable. 
            // Let's verify variable name.
            const match = content.match(/const (\w+) =/);
            if (!match) {
                log(`Skipping ${f}: No const var found.`);
                continue;
            }
            const varName = match[1];

            // Eval safely-ish
            // valid JS in file: const X = [...];
            // We want to get X.
            // eval(`${cleanContent}; ${varName}`) returns X.

            let recipes;
            try {
                recipes = eval(cleanContent + `; ${varName}`);
            } catch (e) {
                log(`Failed to eval ${f}: ${e.message}`);
                continue;
            }

            if (!Array.isArray(recipes)) {
                log(`Skipping ${f}: result is not array.`);
                continue;
            }

            log(`- Found ${recipes.length} recipes in ${f}.`);

            for (const r of recipes) {
                // Check exist
                const exists = await Recipe.findOne({ title: r.title });
                if (exists) {
                    // Update status if needed?
                    if (exists.status !== 'approved') {
                        exists.status = 'approved';
                        exists.isApproved = true;
                        // migrate image if missing?
                        if (!exists.images || exists.images.length === 0) {
                            exists.images = [{ url: r.image }];
                        }
                        await exists.save();
                        // log(`Updated status for ${r.title}`);
                    }
                    continue;
                }

                // Parse ingredients properly
                const ingredients = r.ingredients.map(ing => {
                    if (typeof ing === 'string') {
                        // split logic
                        return { name: ing, quantity: 1, unit: 'unit' };
                    }
                    return ing;
                });

                await Recipe.create({
                    title: r.title,
                    description: r.description || `${r.cuisine} ${r.category}`,
                    cuisine: r.cuisine,
                    mealType: r.category ? r.category.toLowerCase() : 'main course',
                    cookingTime: r.time,
                    ingredients: ingredients,
                    steps: r.steps,
                    images: [{ url: r.image }],
                    status: 'approved',
                    isApproved: true,
                    adminRanking: 0
                });
                totalAdded++;
            }
        }

        log(`Migration Complete. Added ${totalAdded} new recipes.`);

    } catch (e) {
        log(`Fatal Error: ${e.message}`);
    } finally {
        await mongoose.disconnect();
        log("DB Disconnected.");
    }
}

run();
