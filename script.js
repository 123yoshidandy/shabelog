// 画面の組み立てと操作。テーマのデータと絞り込みは themes.js にある

const THEME_COUNT = 3;

// 初めて会う相手との会話で使えるように、いちばん気軽な距離から始める
let distance = DISTANCES[0].level;
const wanted = new Set();
const avoided = new Set();

function init() {
    initDistanceUI();
    initCategoryUI('wanted', wanted, avoided);
    initCategoryUI('avoided', avoided, wanted);
    document.getElementById('shuffle-button').addEventListener('click', shuffle);
    document.getElementById('reset-button').addEventListener('click', resetCategories);
    shuffle();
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
    const candidates = filterThemes(themaList, {
        distance,
        wanted: [...wanted],
        avoided: [...avoided]
    });
    shuffleArray(candidates);
    renderThemes(candidates.slice(0, THEME_COUNT));
}

function renderThemes(themes) {
    const container = document.getElementById('themes-container');

    if (themes.length === 0) {
        const message = document.createElement('p');
        message.className = 'empty-message';
        message.textContent = '条件に合うテーマがありません。避けたい話題を減らしてみてください。';
        container.replaceChildren(message);
        return;
    }

    const recommendedIndex = Math.floor(Math.random() * themes.length);
    container.replaceChildren(...themes.map((theme, i) => createThemeCard(theme, i === recommendedIndex)));
}

function createThemeCard(theme, recommended) {
    const card = document.createElement('div');
    card.className = 'theme-card';

    const text = document.createElement('h2');
    text.className = 'theme-text';
    text.textContent = theme.text;
    card.append(text);

    if (recommended) {
        text.classList.add('recommended');
        const label = document.createElement('div');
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
