// 標準入力で受け取ったテーマ（1行に1件）を themes.js から消す
const fs = require('node:fs');
const path = require('node:path');

const themesPath = path.join(__dirname, '..', 'themes.js');

// 文が完全に一致する行だけを消す。見つからなかった文は notFound で返す
function removeThemes(source, texts) {
    const wanted = new Set(texts.map(text => text.trim()).filter(Boolean));
    const removed = [];
    const lines = source.split('\n').filter(line => {
        const row = line.match(/^ {8}\['((?:[^'\\]|\\.)*)', /);
        const text = row && row[1].replace(/\\(.)/g, '$1');
        if (!row || !wanted.has(text)) return true;
        removed.push(text);
        return false;
    });
    return {
        source: lines.join('\n'),
        removed,
        notFound: [...wanted].filter(text => !removed.includes(text))
    };
}

if (require.main === module) {
    const texts = fs.readFileSync(0, 'utf8').split(/\r?\n/);
    const { source, removed, notFound } = removeThemes(fs.readFileSync(themesPath, 'utf8'), texts);
    if (removed.length > 0) fs.writeFileSync(themesPath, source);
    console.log(`消したテーマ: ${removed.length}件`);
    removed.forEach(text => console.log(`  ${text}`));
    if (notFound.length > 0) {
        console.log(`見つからなかった行: ${notFound.length}件`);
        notFound.forEach(text => console.log(`  ${text}`));
    }
}

module.exports = { removeThemes };
