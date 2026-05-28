const fs = require('fs');
const path = require('path');

const dir = 'c:\\Users\\kalai\\smartchef\\frontend\\src\\data\\recipes';
console.log('Starting global image update v2...');

try {
    const files = fs.readdirSync(dir);

    files.forEach(file => {
        if (path.extname(file) === '.js' && file !== 'index.js') {
            const filePath = path.join(dir, file);
            console.log(`Processing ${file}...`);
            let data = fs.readFileSync(filePath, 'utf8');

            // 1. Remove all existing image fields (careful with comma)
            // We match: whitespace + image: "..." + comma(optional)
            let cleanData = data.replace(/\s+image:\s*".*?",?/g, '');

            // 2. Add new image fields after title
            const contentWithImages = cleanData.replace(/title:\s*"(.*?)",/g, (match, p1) => {
                const foodItem = p1;
                // Construct detailed prompt for better images
                const prompt = `${foodItem} dish professional food photography high resolution`;
                const encodedPrompt = encodeURIComponent(prompt);
                const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}`;

                return `title: "${p1}",\n    image: "${imageUrl}",`;
            });

            if (contentWithImages !== data) {
                fs.writeFileSync(filePath, contentWithImages, 'utf8');
                console.log(`Updated ${file}`);
            } else {
                console.log(`No changes needed for ${file}`);
            }
        }
    });

    console.log('Done.');

} catch (err) {
    console.error('Crash:', err);
}
