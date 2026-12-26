const test = require('node:test');
const assert = require('node:assert/strict');
const { CATEGORIES, DISTANCES, themaList, filterThemes } = require('../themes.js');

const keys = Object.keys(CATEGORIES);

test('テーマが重複していない', () => {
    const texts = themaList.map(t => t.text);
    const duplicated = texts.filter((text, i) => texts.indexOf(text) !== i);
    assert.deepEqual(duplicated, []);
});

test('どのテーマにも、定義済みのカテゴリが重複なく付いている', () => {
    for (const { text, categories } of themaList) {
        assert.ok(categories.length > 0, text);
        assert.equal(new Set(categories).size, categories.length, text);
        for (const c of categories) assert.ok(keys.includes(c), `${text}: ${c}`);
    }
});

test('どの距離でも、カテゴリを1つだけ選んで3件以上出る', () => {
    for (const { level, label } of DISTANCES) {
        for (const key of keys) {
            const count = filterThemes(themaList, { distance: level, wanted: [key] }).length;
            assert.ok(count >= 3, `${label} / ${CATEGORIES[key]}: ${count}件`);
        }
    }
});

test('選んだ距離より踏み込んだテーマは出ない', () => {
    const texts = filterThemes(themaList, { distance: 1 }).map(t => t.text);
    assert.ok(texts.includes('好きな食べ物は？'));
    assert.ok(!texts.includes('今の政治についてどう思う？'));
    assert.ok(!texts.includes('最近の悩みは？'));
});

test('避けたいカテゴリは、話したいカテゴリより優先する', () => {
    const result = filterThemes(themaList, { distance: 3, wanted: ['FOOD'], avoided: ['PLACE'] });
    assert.ok(result.length > 0);
    assert.ok(result.every(t => t.categories.includes('FOOD') && !t.categories.includes('PLACE')));
});

test('どのテーマにも、続けて聞ける質問が2つある', () => {
    for (const { text, questions } of themaList) {
        assert.equal(new Set(questions).size, 2, text);
        for (const q of questions) assert.match(q, /？$/, `${text}: ${q}`);
    }
});
