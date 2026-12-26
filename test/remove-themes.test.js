const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { themaList } = require('../themes.js');
const { removeThemes } = require('../scripts/remove-themes.js');

const source = fs.readFileSync(path.join(__dirname, '..', 'themes.js'), 'utf8');
const load = code => new Function(`${code}\nreturn themaList;`)();

test('渡したテーマだけが消え、残りは変わらない', () => {
    // 各距離の最後の行も含めて確かめる
    const targets = [1, 2, 3].map(level => themaList.filter(t => t.level === level).at(-1).text);
    targets.push(themaList[0].text);
    const result = removeThemes(source, targets);
    assert.deepEqual(new Set(result.removed), new Set(targets));
    assert.deepEqual(load(result.source), themaList.filter(t => !targets.includes(t.text)));
});

test('どのテーマも、文を渡せば消せる', () => {
    assert.equal(removeThemes(source, themaList.map(t => t.text)).removed.length, themaList.length);
});

test('一致しない文や空行では何も消さない', () => {
    const result = removeThemes(source, ['', '  ', '食べ物', '存在しないテーマは？']);
    assert.equal(result.source, source);
    assert.deepEqual(result.notFound, ['食べ物', '存在しないテーマは？']);
});
