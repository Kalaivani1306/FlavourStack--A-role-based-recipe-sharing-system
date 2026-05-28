
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'frontend/src/data/recipes');
console.log("Checking dir:", dir);

if (fs.existsSync(dir)) {
    console.log("Dir exists.");
    const files = fs.readdirSync(dir);
    console.log("Files:", files);
} else {
    console.log("Dir NOT found.");
}
