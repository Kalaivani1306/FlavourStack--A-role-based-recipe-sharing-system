
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: './backend/.env' });

const MONGO_URI = "mongodb://127.0.0.1:27017/smartchef";
const DATA_DIR = path.join(__dirname, 'frontend/src/data/recipes');

// Schema for migration
const recipeSchema = new mongoose.Schema({
    title: String,
    description: String,
    cuisine: String,
    mealType: String, // map category to mealType?
    ingredients: [{
        name: String,
        quantity: Number,
        unit: String
    }],
    steps: [String],
    cookingTime: Number,
    servings: { type: Number, default: 2 },
    images: [{ url: String }],
    recipes_image: String, // store original just in case
    status: { type: String, default: 'approved' },
    isApproved: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } // leave null or assign to admin?
}, { strict: false });

const Recipe = mongoose.model('Recipe', recipeSchema);

async function connect() {
    console.log("Connecting to DB...");
    await mongoose.connect(MONGO_URI);
    console.log("Connected.");
}

function parseIngredient(str) {
    if (!str) return { name: "Unknown", quantity: 1, unit: "unit" };

    // Format: "Name – Qty Unit" or "Name - Qty Unit"
    // Separators: En-dash (–), Em-dash (—), Hyphen (-)
    const parts = str.split(/[–—\-]/);

    if (parts.length < 2) {
        return { name: str.trim(), quantity: 1, unit: 'unit' };
    }

    const name = parts[0].trim();
    const right = parts[1].trim(); // "2 cups"
    const rightParts = right.split(' ');

    let quantity = parseFloat(rightParts[0]);
    let unit = rightParts.slice(1).join(' ');

    if (isNaN(quantity)) {
        quantity = 1;
        unit = right;
    }

    return { name, quantity, unit };
}

async function migrateFile(filename) {
    console.log(`Processing ${filename}...`);
    const filePath = path.join(DATA_DIR, filename);
    let content = fs.readFileSync(filePath, 'utf8');

    // Simple heuristic to make export default compatible with CommonJS
    // 1. If "export default NAME;", replace with "module.exports = NAME;"
    // 2. If it's "const NAME = ... \n export default NAME;", same.

    // Naively extract variable name
    let varName;
    const match = content.match(/export default (\w+);/);
    if (match) {
        varName = match[1];
        content = content.replace(/export default \w+;/, `module.exports = ${varName};`);
    } else {
        // Fallback or skip
        console.warn(`WARNING: Could not find strict export pattern in ${filename}. Trying lenient replace.`);
        if (content.includes('export default')) {
            content = content.replace('export default', 'module.exports =');
        } else {
            console.error("Skipping: no export default found.");
            return;
        }
    }

    const tempPath = path.join(__dirname, `temp_${filename}`);
    fs.writeFileSync(tempPath, content);

    try {
        const recipes = require(tempPath);
        // console.log(`Found ${recipes.length} recipes.`);

        let added = 0;
        let skipped = 0;

        for (const r of recipes) {
            const exists = await Recipe.findOne({ title: r.title });
            if (exists) {
                // console.log(`Skipping "${r.title}" (exists)`);
                skipped++;
                continue;
            }

            const newRecipe = {
                title: r.title,
                description: r.description || `${r.cuisine} ${r.category}`,
                cuisine: r.cuisine, // Ensure strict match
                mealType: r.category ? r.category.toLowerCase() : 'main course',
                cookingTime: r.time,
                ingredients: (r.ingredients || []).map(parseIngredient),
                steps: r.steps || [],
                images: r.image ? [{ url: r.image }] : [],
                status: 'approved',
                isApproved: true,
                adminRanking: 0
            };

            await Recipe.create(newRecipe);
            // console.log(`Added "${r.title}"`);
            added++;
        }
        console.log(`Finished ${filename}: Added ${added}, Skipped ${skipped}`);

    } catch (e) {
        console.error(`Error processing ${filename}:`, e.message);
    } finally {
        if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
    }
}

async function run() {
    await connect();

    const files = fs.readdirSync(DATA_DIR).filter(f => f.endsWith('.js') && f !== 'index.js');

    for (const f of files) {
        await migrateFile(f);
    }

    console.log("Migration complete.");
    await mongoose.disconnect();
}

run();
