// トークテーマのデータと、絞り込みの処理（画面には触らない）

const CATEGORIES = {
    FOOD: '食べ物・飲み物',
    ENTERTAINMENT: 'エンタメ',
    HOBBY: '趣味',
    PLACE: '場所・旅行',
    LIFESTYLE: 'ライフスタイル',
    PERSONAL: '自分のこと',
    MEMORY: '思い出',
    WORK: '仕事・キャリア',
    FUTURE: '将来・夢',
    CHALLENGE: 'チャレンジ',
    RELATIONSHIP: '人間関係',
    OPINION: '意見・考え'
};

// 相手との距離。選んだ距離以下の level のテーマを出す
const DISTANCES = [
    { level: 1, label: 'はじめまして', description: '誰でも気軽に答えやすいテーマ' },
    { level: 2, label: '顔見知り', description: '人柄が少し見えるテーマも加える' },
    { level: 3, label: '仲良し', description: '踏み込んだ深い話も加える' }
];

// level ごとに [テーマ, カテゴリ...] を並べる。カテゴリは CATEGORIES のキーで書く
const THEMES_BY_LEVEL = {
    // 1: 初対面でも答えやすい
    1: [
        ['好きな食べ物は？', 'FOOD'],
        ['好きな果物は？', 'FOOD'],
        ['好きなお菓子は？', 'FOOD'],
        ['好きな飲み物は？', 'FOOD'],
        ['好きなカフェは？', 'FOOD', 'PLACE'],
        ['好きなレストランは？', 'FOOD', 'PLACE'],
        ['自分で作る得意料理は？', 'FOOD', 'HOBBY'],
        ['食べてみたい世界の料理は？', 'FOOD', 'PLACE'],
        ['朝食に必ず食べるものは？', 'FOOD', 'LIFESTYLE'],
        ['思い出の味は？', 'FOOD', 'MEMORY'],
        ['一生食べられないとしたら困るものは？', 'FOOD'],
        ['最近ハマっている食べ物や飲み物は？', 'FOOD'],

        ['好きなアニメは？', 'ENTERTAINMENT', 'HOBBY'],
        ['好きな映画は？', 'ENTERTAINMENT', 'HOBBY'],
        ['好きな音楽は？', 'ENTERTAINMENT', 'HOBBY'],
        ['好きな本は？', 'ENTERTAINMENT', 'HOBBY'],
        ['好きなアーティストは？', 'ENTERTAINMENT'],
        ['好きなキャラクターは？', 'ENTERTAINMENT'],
        ['好きなジャンルは？', 'ENTERTAINMENT'],
        ['最近見た映画やドラマで印象に残っているのは？', 'ENTERTAINMENT'],
        ['子供の頃好きだったテレビ番組は？', 'ENTERTAINMENT', 'MEMORY'],
        ['映画館で見た中で一番感動した映画は？', 'ENTERTAINMENT', 'MEMORY'],
        ['最近のエンタメ業界のトレンドについてどう思う？', 'ENTERTAINMENT', 'OPINION'],
        ['好きなYouTuberやインフルエンサーは？', 'ENTERTAINMENT'],

        ['好きなスポーツは？', 'HOBBY'],
        ['好きなゲームは？', 'HOBBY', 'ENTERTAINMENT'],
        ['好きなことは？', 'HOBBY', 'PERSONAL'],
        ['最近ハマっていることは？', 'HOBBY'],
        ['休日の過ごし方は？', 'HOBBY', 'LIFESTYLE'],
        ['没頭できる趣味は？', 'HOBBY'],
        ['新しく始めたい趣味は？', 'HOBBY', 'FUTURE', 'CHALLENGE'],
        ['子供の頃の趣味は？', 'HOBBY', 'MEMORY'],
        ['誰かに教えたい自分の趣味は？', 'HOBBY', 'RELATIONSHIP'],

        ['好きな場所は？', 'PLACE'],
        ['好きな国は？', 'PLACE'],
        ['好きな都道府県は？', 'PLACE'],
        ['好きな街は？', 'PLACE'],
        ['好きなお店は？', 'PLACE', 'LIFESTYLE'],
        ['好きなスポットは？', 'PLACE'],
        ['今一番行きたい場所は？', 'PLACE'],
        ['今一番行きたい国は？', 'PLACE'],
        ['今一番行きたい都道府県は？', 'PLACE'],
        ['今一番行きたい街は？', 'PLACE'],
        ['思い出の旅行先は？', 'PLACE', 'MEMORY'],
        ['行ってみたい秘境や絶景は？', 'PLACE', 'FUTURE'],
        ['地元のおすすめスポットは？', 'PLACE'],
        ['旅行で必ず持っていくものは？', 'PLACE', 'LIFESTYLE'],
        ['一人旅と団体旅行、どちらが好き？', 'PLACE'],
        ['旅行で体験した文化の違いは？', 'PLACE', 'MEMORY'],
        ['将来住みたい場所は？', 'PLACE', 'FUTURE'],

        ['好きな季節は？', 'PERSONAL'],
        ['好きな色は？', 'PERSONAL'],
        ['好きな動物は？', 'PERSONAL'],
        ['好きな花は？', 'PERSONAL'],
        ['好きな言葉は？', 'PERSONAL', 'OPINION'],
        ['好きな形は？', 'PERSONAL'],
        ['好きな数字は？', 'PERSONAL'],
        ['好きな香りは？', 'PERSONAL', 'LIFESTYLE'],
        ['好きな天気は？', 'PERSONAL'],
        ['好きな時間は？', 'PERSONAL', 'LIFESTYLE'],
        ['自分を動物に例えると？', 'PERSONAL'],
        ['朝型？夜型？', 'PERSONAL', 'LIFESTYLE'],

        ['好きな服は？', 'LIFESTYLE'],
        ['好きなアクセサリーは？', 'LIFESTYLE'],
        ['今一番欲しいものは？', 'LIFESTYLE'],
        ['最近の楽しみは？', 'LIFESTYLE'],
        ['朝起きてから最初にすることは？', 'LIFESTYLE'],
        ['寝る前の習慣は？', 'LIFESTYLE'],
        ['自分なりのストレス解消法は？', 'LIFESTYLE'],
        ['最近買ってよかったものは？', 'LIFESTYLE'],
        ['今の流行についてどう思う？', 'LIFESTYLE', 'OPINION'],
        ['理想の休日の過ごし方は？', 'LIFESTYLE'],

        ['子供のときになりたかった職業は？', 'WORK', 'MEMORY'],
        ['仕事のやりがいは？', 'WORK'],
        ['理想の働き方は？', 'WORK', 'LIFESTYLE'],

        ['最近笑ったことは？', 'MEMORY'],
        ['最近驚いたことは？', 'MEMORY'],
        ['最近挑戦したことは？', 'CHALLENGE'],
        ['今チャレンジしていることは？', 'CHALLENGE'],
        ['諦めずに続けていることは？', 'CHALLENGE'],
        ['尊敬する人は？', 'RELATIONSHIP'],
        ['初対面の人と話すときのコツは？', 'RELATIONSHIP'],
        ['最近知った豆知識は？', 'OPINION'],
        ['テクノロジーの進化についてどう思う？', 'OPINION', 'FUTURE'],
        ['未来の技術で体験してみたいことは？', 'FUTURE', 'OPINION']
    ],

    // 2: 何度か話した相手なら聞きやすい
    2: [
        ['人生を変えた本や映画は？', 'ENTERTAINMENT', 'MEMORY'],
        ['趣味に使う予算はどれくらい？', 'HOBBY', 'LIFESTYLE'],
        ['趣味で得た一番の学びは？', 'HOBBY'],

        ['座右の銘は？', 'PERSONAL', 'OPINION'],
        ['自分の長所と短所は？', 'PERSONAL'],
        ['自分の性格を一言で表すと？', 'PERSONAL'],
        ['最近変わったと思うことは？', 'PERSONAL'],
        ['自分のこだわりは？', 'PERSONAL', 'LIFESTYLE'],

        ['健康のために気をつけていることは？', 'LIFESTYLE'],
        ['節約のコツは？', 'LIFESTYLE'],

        ['今なりたい職業は？', 'WORK', 'FUTURE'],
        ['仕事で大切にしていることは？', 'WORK', 'OPINION'],
        ['仕事で学んだ最も重要なことは？', 'WORK'],
        ['尊敬する上司や同僚の特徴は？', 'WORK', 'RELATIONSHIP'],
        ['仕事とプライベートのバランスについて思うことは？', 'WORK', 'LIFESTYLE', 'OPINION'],
        ['今の仕事を選んだ理由は？', 'WORK'],
        ['仕事で成長したと感じる瞬間は？', 'WORK'],
        ['副業や複業について思うことは？', 'WORK', 'OPINION'],
        ['仕事の成功体験は？', 'WORK', 'MEMORY'],

        ['将来の夢は？', 'FUTURE'],
        ['10年後の自分はどうなっていると思う？', 'FUTURE'],
        ['叶えたいバケットリストは？', 'FUTURE'],
        ['未来の自分へのメッセージは？', 'FUTURE'],
        ['今の延長線上にない、挑戦してみたいことは？', 'FUTURE', 'CHALLENGE'],
        ['理想の生活は？', 'FUTURE', 'LIFESTYLE'],

        ['最近の失敗談は？', 'MEMORY'],
        ['最近の成功体験は？', 'MEMORY', 'CHALLENGE'],
        ['子供の頃の思い出は？', 'MEMORY'],
        ['学生時代の思い出は？', 'MEMORY'],
        ['人生で一番嬉しかったことは？', 'MEMORY'],
        ['友達との思い出は？', 'MEMORY', 'RELATIONSHIP'],
        ['最近感動したことは？', 'MEMORY'],
        ['人生で一番の冒険は？', 'MEMORY', 'CHALLENGE'],
        ['初めて〇〇したときの思い出は？', 'MEMORY'],

        ['困難だけどやりがいを感じたことは？', 'CHALLENGE'],
        ['挑戦して良かったと思うことは？', 'CHALLENGE'],

        ['影響を受けた人は？', 'RELATIONSHIP'],
        ['友達の作り方は？', 'RELATIONSHIP'],
        ['一番長く付き合いのある友人との思い出は？', 'RELATIONSHIP', 'MEMORY'],
        ['人に言われて嬉しかった言葉は？', 'RELATIONSHIP', 'MEMORY'],

        ['人生で大切にしていることは？', 'OPINION', 'PERSONAL'],
        ['最近考えさせられたニュースは？', 'OPINION']
    ],

    // 3: 価値観・悩み・家族・政治など、踏み込んだ話
    3: [
        ['最近の悩みは？', 'PERSONAL'],
        ['老後の過ごし方について考えることは？', 'FUTURE', 'LIFESTYLE'],
        ['転職経験や転職について思うことは？', 'WORK', 'OPINION'],
        ['家族との思い出は？', 'MEMORY', 'RELATIONSHIP'],
        ['忘れられない失敗談は？', 'MEMORY'],
        ['人生の転機となった出来事は？', 'MEMORY'],
        ['失敗を乗り越えた経験は？', 'CHALLENGE', 'MEMORY'],
        ['自分の限界を感じたときの話は？', 'CHALLENGE'],
        ['今までで一番難しかった決断は？', 'CHALLENGE'],
        ['大切にしている友人関係は？', 'RELATIONSHIP'],
        ['家族との関係で大切にしていることは？', 'RELATIONSHIP'],
        ['人間関係で大切にしていることは？', 'RELATIONSHIP', 'OPINION'],
        ['人間関係で学んだことは？', 'RELATIONSHIP'],
        ['今の政治についてどう思う？', 'OPINION'],
        ['今の社会問題についてどう思う？', 'OPINION'],
        ['教育について思うことは？', 'OPINION'],
        ['環境問題についてどう考える？', 'OPINION'],
        ['幸せとは何だと思う？', 'OPINION', 'PERSONAL'],
        ['成功とは何だと思う？', 'OPINION', 'PERSONAL'],
        ['理想の社会とは？', 'OPINION', 'FUTURE'],
        ['変えたいと思う社会の仕組みは？', 'OPINION', 'FUTURE'],
        ['自分と反対の意見を聞いたときどう対応する？', 'OPINION', 'RELATIONSHIP']
    ]
};

const themaList = Object.entries(THEMES_BY_LEVEL).flatMap(([level, rows]) =>
    rows.map(([text, ...categories]) => ({ text, level: Number(level), categories }))
);

// distance: 相手との距離（1〜3）
// wanted: 話したいカテゴリ。どれか1つでも合えば出す。空なら全部から選ぶ
// avoided: 避けたいカテゴリ。1つでも含むテーマは出さない
function filterThemes(themes, { distance, wanted = [], avoided = [] }) {
    return themes.filter(theme =>
        theme.level <= distance &&
        (wanted.length === 0 || theme.categories.some(c => wanted.includes(c))) &&
        !theme.categories.some(c => avoided.includes(c))
    );
}

// テスト（Node）から読むときだけ公開する。ブラウザでは script.js がそのまま参照する
if (typeof module !== 'undefined') {
    module.exports = { CATEGORIES, DISTANCES, themaList, filterThemes };
}
