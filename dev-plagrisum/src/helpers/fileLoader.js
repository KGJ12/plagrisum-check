const fs = require('fs');
const path = require('path');

function loadDeprecatedMethods() {
    const dataPath = path.join(__dirname, '..', 'data', 'deprecated-methods.json');
    const raw = fs.readFileSync(dataPath, 'utf-8');
    return JSON.parse(raw);
}

module.exports = { loadDeprecatedMethods };
