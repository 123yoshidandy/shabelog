// 画面の組み立てと操作。テーマのデータと絞り込みは themes.js にある

const THEME_COUNT = 3;
const TALKED_KEY = 'shabelog:talked';
const GOOD_KEY = 'shabelog:good';
const BAD_KEY = 'shabelog:bad';

// 初めて会う相手との会話で使えるように、いちばん気軽な距離から始める
let distance = DISTANCES[0].level;
const wanted = new Set();
const avoided = new Set();
// 評価したテーマの文。この端末にだけ保存する
const talked = loadTexts(TALKED_KEY);
const good = loadTexts(GOOD_KEY);
const bad = loadTexts(BAD_KEY);
let shownThemes = [];
let openedTheme = null;

function init() {
    initDistanceUI();
    initCategoryUI('wanted', wanted, avoided);
    initCategoryUI('avoided', avoided, wanted);
    document.getElementById('shuffle-button').addEventListener('click', shuffle);
    document.getElementById('reset-button').addEventListener('click', resetCategories);
    initDialog();
    document.getElementById('talked-reset-button').addEventListener('click', () => {
        talked.clear();
        saveRatings();
        shuffle();
    });
    document.getElementById('bad-copy-button').addEventListener('click', copyBadThemes);
    shuffle();

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
}

// 保存できない環境（プライベートブラウズなど）でも、開いている間は使えるようにする
function loadTexts(key) {
    try {
        const saved = JSON.parse(localStorage.getItem(key));
        const texts = new Set(themaList.map(theme => theme.text));
        return new Set(Array.isArray(saved) ? saved.filter(text => texts.has(text)) : []);
    } catch {
        return new Set();
    }
}

function saveRatings() {
    try {
        localStorage.setItem(TALKED_KEY, JSON.stringify([...talked]));
        localStorage.setItem(GOOD_KEY, JSON.stringify([...good]));
        localStorage.setItem(BAD_KEY, JSON.stringify([...bad]));
    } catch {
        // 保存できなくても、そのまま続ける
    }
}

function initDialog() {
    const dialog = document.getElementById('theme-dialog');
    document.getElementById('close-button').addEventListener('click', () => dialog.close());
    ['good', 'talked', 'bad'].forEach(rating => {
        document.getElementById(`${rating}-button`).addEventListener('click', () => {
            rateTheme(openedTheme.text, rating);
            dialog.close();
            shuffle();
        });
    });
    // 外側（背景）をタップしても閉じる
    dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const box = dialog.getBoundingClientRect();
        const inside = event.clientX >= box.left && event.clientX <= box.right &&
            event.clientY >= box.top && event.clientY <= box.bottom;
        if (!inside) dialog.close();
    });
}

// 「盛り上がった」と「いまいち」は、もう一度押すと取り消す
function rateTheme(text, rating) {
    const undo = (rating === 'good' && good.has(text)) || (rating === 'bad' && bad.has(text));
    good.delete(text);
    bad.delete(text);
    if (!undo) {
        if (rating === 'bad') {
            talked.delete(text);
            bad.add(text);
        } else {
            talked.add(text);
            if (rating === 'good') good.add(text);
        }
    }
    saveRatings();
}

async function copyBadThemes() {
    const result = document.getElementById('bad-copy-result');
    try {
        await navigator.clipboard.writeText([...bad].join('\n'));
        result.textContent = 'コピーしました';
    } catch {
        result.textContent = 'コピーできませんでした。一覧を選択してコピーしてください';
    }
}

function openTheme(theme) {
    openedTheme = theme;
    document.getElementById('good-button').textContent = good.has(theme.text) ? '盛り上がったを取り消す' : '盛り上がった！';
    document.getElementById('bad-button').textContent = bad.has(theme.text) ? 'いまいちを取り消す' : 'いまいち';
    document.getElementById('dialog-text').textContent = theme.text;
    document.getElementById('dialog-questions').replaceChildren(...theme.questions.map(question => {
        const item = document.createElement('li');
        item.textContent = question;
        return item;
    }));
    document.getElementById('theme-dialog').showModal();
}

function createChoice(type, name, value, text) {
    const item = document.createElement('div');
    item.className = `${name}-item`;

    const input = document.createElement('input');
    input.type = type;
    input.name = name;
    input.id = `${name}-${value}`;
    input.value = value;

    const label = document.createElement('label');
    label.htmlFor = input.id;
    label.textContent = text;

    item.append(input, label);
    return { item, input };
}

function initDistanceUI() {
    const container = document.getElementById('distance-container');
    const description = document.getElementById('distance-description');

    DISTANCES.forEach(choice => {
        const { item, input } = createChoice('radio', 'distance', choice.level, choice.label);
        input.checked = choice.level === distance;
        if (input.checked) description.textContent = choice.description;
        input.addEventListener('change', () => {
            distance = choice.level;
            description.textContent = choice.description;
            shuffle();
        });
        container.append(item);
    });
}

// selected: この欄で選んだカテゴリ、opposite: もう一方の欄で選んだカテゴリ
function initCategoryUI(name, selected, opposite) {
    const oppositeName = name === 'wanted' ? 'avoided' : 'wanted';
    const container = document.getElementById(`${name}-container`);

    Object.entries(CATEGORIES).forEach(([key, text]) => {
        const { item, input } = createChoice('checkbox', name, key, text);
        input.addEventListener('change', () => {
            if (input.checked) {
                selected.add(key);
                // 同じカテゴリを「話したい」と「避けたい」の両方にはできない
                opposite.delete(key);
                document.getElementById(`${oppositeName}-${key}`).checked = false;
            } else {
                selected.delete(key);
            }
            shuffle();
        });
        container.append(item);
    });
}

function resetCategories() {
    wanted.clear();
    avoided.clear();
    document.querySelectorAll('.category-container input').forEach(input => {
        input.checked = false;
    });
    shuffle();
}

function shuffle() {
    const matched = filterThemes(themaList, {
        distance,
        wanted: [...wanted],
        avoided: [...avoided]
    });
    const candidates = matched.filter(theme => !talked.has(theme.text) && !bad.has(theme.text));
    // 直前に出したテーマは後ろに回し、足りないときだけ使う
    const fresh = candidates.filter(theme => !shownThemes.includes(theme));
    const repeated = candidates.filter(theme => shownThemes.includes(theme));
    shuffleArray(fresh);
    shuffleArray(repeated);
    shownThemes = [...fresh, ...repeated].slice(0, THEME_COUNT);

    renderThemes(shownThemes, matched.length > 0);
    renderTalked();
    renderRated('good', good);
    renderRated('bad', bad);
}

function renderTalked() {
    document.getElementById('talked-section').hidden = talked.size === 0;
    document.getElementById('talked-count').textContent = `話したテーマ：${talked.size}件`;
}

function renderRated(rating, texts) {
    document.getElementById(`${rating}-section`).hidden = texts.size === 0;
    document.getElementById(`${rating}-count`).textContent = texts.size;
    document.getElementById(`${rating}-list`).replaceChildren(...[...texts].map(text => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = text;
        button.addEventListener('click', () => openTheme(themaList.find(theme => theme.text === text)));
        const item = document.createElement('li');
        item.append(button);
        return item;
    }));
    if (rating === 'bad') document.getElementById('bad-copy-result').textContent = '';
}

// allTalked: 条件に合うテーマはあるが、全部話したか「いまいち」にしたとき true
function renderThemes(themes, allTalked) {
    const container = document.getElementById('themes-container');

    if (themes.length === 0) {
        const message = document.createElement('p');
        message.className = 'empty-message';
        message.textContent = allTalked
            ? '条件に合うテーマは全部話しました！話したテーマを戻すか、条件の変更を試してください。'
            : '条件に合うテーマがありません。避けたい話題を減らしてみてください。';
        container.replaceChildren(message);
        return;
    }

    const recommendedIndex = Math.floor(Math.random() * themes.length);
    container.replaceChildren(...themes.map((theme, i) => createThemeCard(theme, i === recommendedIndex)));
}

function createThemeCard(theme, recommended) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'theme-card';
    card.addEventListener('click', () => openTheme(theme));

    const text = document.createElement('span');
    text.className = 'theme-text';
    text.textContent = theme.text;
    card.append(text);

    if (recommended) {
        text.classList.add('recommended');
        const label = document.createElement('span');
        label.className = 'recommend-label';
        label.textContent = 'おすすめ！';
        card.append(label);
    }
    return card;
}

// 配列をその場でシャッフルする（Fisher–Yates）
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const r = Math.floor(Math.random() * (i + 1));
        [array[i], array[r]] = [array[r], array[i]];
    }
}

init();
