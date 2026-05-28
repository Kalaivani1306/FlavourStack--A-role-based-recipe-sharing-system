const fs = require('fs');
const path = require('path');

const dir = 'c:\\Users\\kalai\\smartchef\\frontend\\src\\data\\recipes';
console.log('Starting global image update...');

try {
    const files = fs.readdirSync(dir);

    files.forEach(file => {
        if (path.extname(file) === '.js' && file !== 'index.js') {
            const filePath = path.join(dir, file);
            console.log(`Processing ${file}...`);
            let data = fs.readFileSync(filePath, 'utf8');

            let modified = false;

            // This complex regex attempts to:
            // 1. Find the title.
            // 2. Check if an image field follows it (replace it) OR doesn't (add it).
            // Strategy: simpler regex that finds every object block is hard.
            // Instead, we will preserve the file structure and just ensure every 'title' 
            // is followed by an 'image' field with the correct URL.

            // First, replace existing image lines if they exist, or add them if they don't.
            // We'll iterate line by line to be safer with formatted code? 
            // Or just regex replace the title line to include the image line immediately after.

            // Approach:
            // 1. Remove any existing `image: "...",` lines to avoid duplicates/cleanup.
            // 2. Replace `title: "...",` with `title: "...",\n    image: "...",`

            // Step 1: Remove existing image property line (if any) roughly
            // This might be risky if "image" is used in ingredients (unlikely based on structure).
            // The previous structure was `    image: "...",`
            const cleanData = data.replace(/^\s*image:\s*".*?",\s*$/gm, '');

            // Step 2: Add new image line after title
            // We look for `title: "Foo",`
            const contentWithImages = cleanData.replace(/title:\s*"(.*?)",/g, (match, p1) => {
                const foodItem = p1;
                // Construct detailed prompt for better images
                const prompt = `${foodItem} dish professional food photography high resolution`;
                const encodedPrompt = encodeURIComponent(prompt);
                const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}`;

                return `title: "${p1}",\n    image: "${imageUrl}",`;
            });

            if (contentWithImages.replace(/\s/g, '') !== data.replace(/\s/g, '')) {
                fs.writeFileSync(filePath, contentWithImages, 'utf8');
                console.log(`Updated ${file}`);
            } else {
                console.log(`No significant changes for ${file}`);
            }
        }
    });

    console.log('All files processed.');

} catch (err) {
    console.error('Error:', err);
}
