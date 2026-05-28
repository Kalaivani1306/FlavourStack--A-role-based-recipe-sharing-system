const fs = require('fs');
const path = require('path');

const dir = 'c:\\Users\\kalai\\smartchef\\frontend\\src\\data\\recipes';
console.log('Starting explicit image population...');

// Helper to generate a stable image URL
const getImageUrl = (title) => {
    // Check if we want to use Pollinations or something else.
    // Use consistent encoding.
    const cleanTitle = title.replace(/[^a-zA-Z0-9 ]/g, '').trim();
    return `https://image.pollinations.ai/prompt/${encodeURIComponent(cleanTitle + " food dish high quality")}?nologo=true`;
};

try {
    const files = fs.readdirSync(dir);

    files.forEach(file => {
        if (path.extname(file) === '.js' && file !== 'index.js') {
            const filePath = path.join(dir, file);
            console.log(`Processing ${file}...`);
            let data = fs.readFileSync(filePath, 'utf8');

            // 1. We want to ADD image property if it's missing, or UPDATE it if it looks like a placeholder.
            // Easiest reliable way with Regex for this structured data:
            // Look for `title: "Some Title",` and append `image: "URL",` after it.
            // But we must be careful not to duplicate if it's already there?
            // Actually, let's just REPLACE `title: "...",` with `title: "...",\n    image: "...",` 
            // AND remove any existing image lines first to be safe.

            // Remove existing image lines to start fresh
            let cleanData = data.replace(/^\s*image:\s*".*?",\s*$/gm, '');

            // Add image line after title
            // We accept title line might end with comma or not (usually does in these files)
            const contentWithImages = cleanData.replace(/title:\s*"(.*?)",/g, (match, p1) => {
                const url = getImageUrl(p1);
                return `title: "${p1}",\n    image: "${url}",`;
            });

            if (contentWithImages !== data) {
                fs.writeFileSync(filePath, contentWithImages, 'utf8');
                console.log(`Updated ${file}`);
            } else {
                console.log(`No changes needed for ${file}`);
            }
        }
    });

    console.log('All files processed.');

} catch (err) {
    console.error('Error:', err);
}
