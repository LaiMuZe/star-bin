// ============================================================
//  数据池
// ============================================================
const DATA = {
    gender: ['男', '女', '非二元'],

    firstName: {
        male: ['卡斯特', '德雷克', '索林', '奥德里克', '瓦伦', '埃德蒙', '格里芬', '莱昂', '西奥多', '阿尔德里克'],
        female: ['莉安娜', '艾莉丝', '希拉', '瑟琳', '伊索尔达', '米拉', '芙蕾雅', '维拉', '奥菲莉亚', '塞拉菲娜'],
        neutral: ['艾克斯', '维恩', '索尔', '瑞文', '无尘', '影', '烬', '霜']
    },

    lastName: ['冯·艾森伯格', '坦格利安', '莫尔蒙', '奥丁森', '影月', '灰风', '铁砧', '晨星', '血刃', '霜鬃', '暗炉', '鹰眼'],

    age: [19, 22, 25, 28, 31, 34, 38, 42, 47, 53, 59, 64],

    family: ['边境伯爵次子', '商贾独女', '没落王室后裔', '铁匠养子', '流放贵族', '平民神童', '军阀遗孤', '圣殿骑士之后', '海商世家', '密林部落之女', '学士之子', '佣兵头领之女'],

    ability: ['战术预判', '元素操控', '读心术', '剑术巅峰', '毒药精通', '驭兽天赋', '暗影潜行', '治愈之手', '器械奇才', '语言通晓', '易容伪装', '预言之眼'],

    faction: ['北境军团', '皇家科学院', '暗影议会', '圣光教廷', '东部商盟', '自由之刃', '灰烬先锋', '深林守望者', '龙焰骑士团', '无形之网', '霜狼氏族', '黄金方阵'],

    trait: ['外冷内热', '张扬狂妄', '沉静隐忍', '偏执忠诚', '玩世不恭', '慈悲果决', '孤傲疏离', '炽烈如火', '狡黠机敏', '敦厚坚毅', '忧郁深邃', '乐观豁达'],

    friend: ['军需官艾琳·瓦尔特', '佣兵队长洛克·铁颚', '叛教修女塞拉·莫恩', '侏儒工匠布林·铜锤', '精灵游侠凯恩·影步', '前朝史官维托', '流浪剑客伊莎', '驯鹰人奥尔加', '赌徒法师齐诺', '铁匠之女玛拉', '斥候长雷恩', '药剂师莫莉'],

    love: ['吟游诗人莉安娜·索尔', '敌方将领之女', '青梅竹马', '无（独身）', '神秘占卜师', '森林女巫', '帝国公主', '流浪骑士', '酒馆老板', '无（心系使命）', '船长的女儿', '神殿祭司']
};

// ============================================================
//  维度配置
// ============================================================
const DIMS = [
    { key: 'gender', label: '性别' },
    { key: 'name', label: '姓名' },
    { key: 'age', label: '年龄' },
    { key: 'family', label: '家庭背景' },
    { key: 'ability', label: '自身能力' },
    { key: 'faction', label: '帝国势力' },
    { key: 'trait', label: '性格' },
    { key: 'friend', label: '友人' },
    { key: 'love', label: '爱人' }
];

// ============================================================
//  工具
// ============================================================
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function getOptionsForDim(key, gender) {
    if (key === 'gender') return DATA.gender;
    if (key === 'name') {
        const g = gender || '男';
        let firsts;
        if (g === '男') firsts = DATA.firstName.male;
        else if (g === '女') firsts = DATA.firstName.female;
        else firsts = DATA.firstName.neutral;
        return firsts.map(f => f + '·' + pick(DATA.lastName));
    }
    const map = {
        age: DATA.age.map(a => a + '岁'),
        family: DATA.family,
        ability: DATA.ability,
        faction: DATA.faction,
        trait: DATA.trait,
        friend: DATA.friend,
        love: DATA.love
    };
    return map[key] || [];
}

// ============================================================
//  状态
// ============================================================
let state = {
    step: 0,
    isSpinning: false,
    values: {},
    genderCache: '男'
};

// ============================================================
//  DOM 引用
// ============================================================
const $ = id => document.getElementById(id);

const entryContainer = $('entryContainer');
const wheelContainer = $('wheelContainer');
const resultContainer = $('resultContainer');

const canvas = $('wheelCanvas');
const ctx = canvas.getContext('2d');

const dimLabel = $('dimLabel');
const resultLabel = $('resultLabel');
const resultValue = $('resultValue');
const wheelBtn = $('wheelBtn');
const progressBar = $('progressBar');
const progressText = $('progressText');
const statusMsg = $('statusMsg');

const r = {
    gender: $('rGender'),
    name: $('rName'),
    age: $('rAge'),
    family: $('rFamily'),
    ability: $('rAbility'),
    faction: $('rFaction'),
    trait: $('rTrait'),
    friend: $('rFriend'),
    love: $('rLove'),
    narrative: $('rNarrative')
};

// ============================================================
//  转盘绘制
// ============================================================
let currentRotation = 0;

function drawWheel(options, highlightIndex) {
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const radius = Math.min(w, h) / 2 - 10;
    const count = options.length;
    const sliceAngle = (2 * Math.PI) / count;

    ctx.clearRect(0, 0, w, h);

    const colors = [
        '#c9a84c', '#8a7a5a', '#6a5e4e', '#a09078', '#5a4e3e',
        '#b89a44', '#7a6a4a', '#988868', '#4a3e32', '#c8b058',
        '#9a8a6a', '#6a5a42'
    ];

    for (let i = 0; i < count; i++) {
        const start = currentRotation + i * sliceAngle;
        const end = start + sliceAngle;

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, start, end);
        ctx.closePath();

        ctx.fillStyle = colors[i % colors.length];
        ctx.fill();

        ctx.strokeStyle = '#2a2520';
        ctx.lineWidth = 2;
        ctx.stroke();

        const mid = start + sliceAngle / 2;
        const textRadius = radius * 0.65;
        const tx = cx + Math.cos(mid) * textRadius;
        const ty = cy + Math.sin(mid) * textRadius;
        
       const currentDim = getCurrentDim();
       const isAge = currentDim && currentDim.key === 'age';
       const fontSize = isAge ? 'bold 22px' : 'bold 13px';

        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(mid + (mid > Math.PI / 2 ? Math.PI : 0));
        ctx.fillStyle = '#000000';
       ctx.font = `${fontSize} "Segoe UI", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const label = options[i].length > 8 ? options[i].slice(0, 7) + '…' : options[i];
        ctx.fillText(label, 0, 0);
        ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, 2 * Math.PI);
    ctx.fillStyle = '#1a1714';
    ctx.fill();
    ctx.strokeStyle = '#c9a84c';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#c9a84c';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦', cx, cy + 1);

    if (highlightIndex !== undefined && highlightIndex >= 0) {
        const hs = currentRotation + highlightIndex * sliceAngle;
        const he = hs + sliceAngle;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, hs, he);
        ctx.closePath();
        ctx.fillStyle = 'rgba(255, 215, 0, 0.25)';
        ctx.fill();
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 3;
        ctx.stroke();
    }
}

// ============================================================
//  获取当前维度数据
// ============================================================
function getCurrentDim() {
    return DIMS[state.step];
}

function getCurrentOptions() {
    const dim = getCurrentDim();
    return getOptionsForDim(dim.key, state.genderCache);
}

// ============================================================
//  转盘旋转
// ============================================================
function spinWheel() {
    if (state.isSpinning) return;
    if (state.step >= DIMS.length) {
        console.warn('所有维度已抽完，不能继续');
        return;
    }

    const dim = getCurrentDim();
    if (!dim) {
        console.error('当前维度无效');
        return;
    }

    const options = getCurrentOptions();
    if (options.length === 0) return;

    state.isSpinning = true;
    wheelBtn.disabled = true;
    statusMsg.textContent = '⏳ 命运之轮转动中...';
    resultValue.textContent = '...';
    resultValue.classList.remove('highlight');

    const targetIndex = Math.floor(Math.random() * options.length);
    const extraSpins = 3 + Math.random() * 4;
    const targetAngle = -targetIndex * (2 * Math.PI / options.length) + extraSpins * 2 * Math.PI + (Math.random() - 0.5) * 0.3;

    const startRotation = currentRotation;
    const endRotation = startRotation + targetAngle;
    const duration = 2500 + Math.random() * 1000;
    const startTime = performance.now();

    function animate(time) {
        const elapsed = time - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 4);
        currentRotation = startRotation + targetAngle * eased;
        drawWheel(options, -1);

        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            // 定格
            currentRotation = endRotation;
            const result = options[targetIndex];
            state.values[dim.key] = result;

            if (dim.key === 'gender') {
                state.genderCache = result;
            }

            drawWheel(options, targetIndex);
            resultValue.textContent = result;
            resultValue.classList.add('highlight');

            state.step++;
            progressBar.style.width = (state.step / DIMS.length * 100) + '%';
            progressText.textContent = state.step + ' / ' + DIMS.length;

            statusMsg.textContent = '✓ ' + dim.label + ' → ' + result;

            state.isSpinning = false;
            wheelBtn.disabled = false;

            // 检查是否全部完成
            if (state.step >= DIMS.length) {
                wheelBtn.textContent = '✦ 完成 ✦';
                wheelBtn.disabled = true;
                statusMsg.textContent = '✦ 九重命运全部揭晓！';
                setTimeout(showResult, 800);
            } else {
                const nextDim = getCurrentDim();
                if (!nextDim) {
                    console.error('下一维度无效');
                    return;
                }
                wheelBtn.textContent = '🎲 下一项';
                dimLabel.textContent = nextDim.label;
                resultLabel.textContent = nextDim.label;
                resultValue.textContent = '???';
                resultValue.classList.remove('highlight');
                const nextOptions = getCurrentOptions();
                drawWheel(nextOptions, -1);
                statusMsg.textContent = '点击转盘，抽取 ' + nextDim.label;
            }
        }
    }

    requestAnimationFrame(animate);
}

// ============================================================
//  进入转盘
// ============================================================
function enterWheel() {
    entryContainer.style.display = 'none';
    wheelContainer.style.display = 'block';
    resultContainer.style.display = 'none';

    state.step = 0;
    state.values = {};
    state.genderCache = '男';
    state.isSpinning = false;

    progressBar.style.width = '0%';
    progressText.textContent = '0 / 9';
    dimLabel.textContent = DIMS[0].label;
    resultLabel.textContent = DIMS[0].label;
    resultValue.textContent = '???';
    resultValue.classList.remove('highlight');
    wheelBtn.textContent = '🎲 转动命运';
    wheelBtn.disabled = false;
    statusMsg.textContent = '点击转盘，命运开始旋转';

    const options = getCurrentOptions();
    currentRotation = 0;
    drawWheel(options, -1);
}

// ============================================================
//  显示人物档案
// ============================================================
function showResult() {
    wheelContainer.style.display = 'none';
    resultContainer.style.display = 'block';

    const v = state.values;

    r.gender.textContent = v.gender || '—';
    r.name.textContent = v.name || '—';
    r.age.textContent = v.age || '—';
    r.family.textContent = v.family || '—';
    r.ability.textContent = v.ability || '—';
    r.faction.textContent = v.faction || '—';
    r.trait.textContent = v.trait || '—';
    r.friend.textContent = v.friend || '—';
    r.love.textContent = v.love || '—';

    const templates = [
        `在帝国北境的烽火与霜雪之间，${v.name}以「${v.ability}」闻名。身为${v.family}，他/她效忠于${v.faction}，以${v.trait}的性情行走于刀锋之上。友人${v.friend}曾言：“他/她的剑比言语更诚实。”而关于${v.love}，则是另一段未曾写尽的传说。`,

        `${v.name}，${v.age}，出身${v.family}。凭借${v.ability}，他/她在${v.faction}中博得一席之地。${v.trait}的底色下，藏着对${v.friend}的绝对信任。至于${v.love}——那是他/她唯一不愿计算的变数。`,

        `人们说，${v.faction}的${v.name}是一把双刃剑。${v.family}的背景赋予他/她傲慢的资本，而${v.ability}则让这份傲慢有了重量。${v.trait}的他/她，只对${v.friend}展露软肋。而${v.love}，是他/她黑暗行途中唯一的烛火。`,

        `${v.name}从${v.family}的阴影中走出，带着${v.ability}与一身孤勇，叩响了${v.faction}的大门。${v.trait}的秉性让他/她与${v.friend}结成生死之交。而${v.love}，则是命运在棋盘上落下的一枚意外之棋。`
    ];
    r.narrative.textContent = pick(templates);
}

// ============================================================
//  重置
// ============================================================
function resetAll() {
    entryContainer.style.display = 'block';
    wheelContainer.style.display = 'none';
    resultContainer.style.display = 'none';
}

// ============================================================
//  事件绑定
// ============================================================
$('enterBtn').addEventListener('click', enterWheel);
$('retryBtn').addEventListener('click', resetAll);
wheelBtn.addEventListener('click', spinWheel);

// ============================================================
//  初始化
// ============================================================
window.addEventListener('DOMContentLoaded', function() {
    entryContainer.style.display = 'block';
    wheelContainer.style.display = 'none';
    resultContainer.style.display = 'none';
});