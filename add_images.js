const fs = require('fs');
const path = require('path');

const dir = 'c:\\Users\\kalai\\smartchef\\frontend\\src\\data\\recipes';
console.log('Starting script...');

try {
    const files = fs.readdirSync(dir);
    console.log(`Found ${files.length} files.`);

    files.forEach(file => {
        if (path.extname(file) === '.js' && file !== 'index.js') {
            const filePath = path.join(dir, file);
            console.log(`Processing ${file}...`);
            const data = fs.readFileSync(filePath, 'utf8');

            // Regex to find title line
            const newContent = data.replace(/title:\s*"(.*?)",/g, (match, p1) => {
                const encodedTitle = p1.replace(/\s+/g, '+');
                return `title: "${p1}",\n    image: "https://placehold.co/600x400?text=${encodedTitle}",`;
            });

            if (newContent !== data) {
                fs.writeFileSync(filePath, newContent, 'utf8');
                console.log(`Updated ${file}`);
            } else {
                console.log(`No changes needed for ${file}`);
            }
        }
    });
    console.log('Done.');
} catch (err) {
    console.error('Error:', err);
}
