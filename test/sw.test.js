const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { swPath, VERSION_LINE, readAssets, calculateVersion } = require('../scripts/sw-version.js');

const sw = fs.readFileSync(swPath, 'utf8');

test('sw.js の版が、公開するファイルの中身と合っている', () => {
    assert.equal(sw.match(VERSION_LINE)[1], calculateVersion(sw), 'npm run update-sw を実行してください');
});

test('index.html が読むファイルは、すべて端末に保存する', () => {
    const html = fs.readFileSync(path.join(path.dirname(swPath), 'index.html'), 'utf8');
    const used = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => './' + m[1].replace(/^\.\//, ''));
    const assets = readAssets(sw);
    assert.deepEqual(used.filter(file => !assets.includes(file)), []);
});
