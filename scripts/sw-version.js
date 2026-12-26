// sw.js の版を、公開するファイルの中身から計算する。直接実行すると sw.js を書き換える
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const root = path.join(__dirname, '..');
const swPath = path.join(root, 'sw.js');
const VERSION_LINE = /const VERSION = '([^']*)';/;

function readAssets(sw) {
    const list = sw.match(/const ASSETS = \[([^\]]*)\]/)[1];
    return [...list.matchAll(/'([^']+)'/g)].map(m => (m[1] === './' ? './index.html' : m[1]));
}

function calculateVersion(sw) {
    const hash = createHash('sha256');
    for (const file of readAssets(sw)) {
        hash.update(file).update(fs.readFileSync(path.join(root, file)));
    }
    return hash.digest('hex').slice(0, 12);
}

if (require.main === module) {
    const sw = fs.readFileSync(swPath, 'utf8');
    const version = calculateVersion(sw);
    fs.writeFileSync(swPath, sw.replace(VERSION_LINE, `const VERSION = '${version}';`));
    console.log(`sw.js の版: ${version}`);
}

module.exports = { swPath, VERSION_LINE, readAssets, calculateVersion };
