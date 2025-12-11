document.addEventListener("DOMContentLoaded", () => {
    // Restore user session
    const savedUser = localStorage.getItem("currentUser");
    if (savedUser) currentUserEmail = savedUser;
    
    const startBtn = document.querySelector(".start-btn");
    const loginBtn = document.querySelector(".login-btn");

    if (startBtn) startBtn.addEventListener("click", openTopicsMenu);
    if (loginBtn) loginBtn.addEventListener("click", openLoginForm);
});

let currentScreen = "home";
let lastTopic = null;
let lastTopicName = null;
let currentUserEmail = null;

/* Progression Levels */
const PROGRESSION_LEVELS = {
    beginner: { name: "Початківець", minXp: 0, color: "#10b981" },
    intermediate: { name: "Проміжний", minXp: 300, color: "#f59e0b" },
    advanced: { name: "Просунутий", minXp: 800, color: "#ef4444" }
};

/* Topics and Gamification system */
const topics = [
    // Арифметика
    { name: "Додавання", id: "add" },
    { name: "Віднімання", id: "sub" },
    { name: "Множення", id: "mul" },
    { name: "Ділення", id: "div" },
    { name: "Дроби", id: "fractions" },
    
    // Алгебра
    { name: "Лінійні рівняння", id: "linear_eq" },
    { name: "Квадратні рівняння", id: "quadratic" },
    { name: "Степені", id: "powers" },
    
    // Геометрія
    { name: "Периметр", id: "perimeter" },
    { name: "Площа", id: "area" },
    { name: "Об'єм", id: "volume" },
    
    // Тригонометрія
    { name: "Синус/Косинус", id: "trigonometry" },
    { name: "Логіка", id: "logic" },
    
    // Змішаний режим
    { name: "🎲 Змішані завдання", id: "mixed" }
];

const XP_PER_CORRECT = 10;
const XP_PER_LEVEL = 100;

function getOrInitUserStats(email) {
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    let user = users.find(u => u.email === email);
    if (!user) {
        const newUser = { 
            email, xp: 0, level: 1, streak: 0, lastPlayDate: null, 
            progressionLevel: "beginner", topicsCompleted: {},
            topicPerformance: {} // Track accuracy per topic
        };
        // Initialize performance for each topic
        topics.forEach(t => {
            newUser.topicPerformance[t.id] = { correct: 0, total: 0, accuracy: 0 };
        });
        return newUser;
    }
    if (!user.xp) user.xp = 0;
    if (!user.level) user.level = 1;
    if (!user.streak) user.streak = 0;
    if (!user.lastPlayDate) user.lastPlayDate = null;
    if (!user.progressionLevel) user.progressionLevel = "beginner";
    if (!user.topicsCompleted) user.topicsCompleted = {};
    if (!user.topicPerformance) {
        user.topicPerformance = {};
        topics.forEach(t => {
            user.topicPerformance[t.id] = { correct: 0, total: 0, accuracy: 0 };
        });
    }
    return user;
}

function getUserProgressionLevel(xp) {
    if (xp >= PROGRESSION_LEVELS.advanced.minXp) return "advanced";
    if (xp >= PROGRESSION_LEVELS.intermediate.minXp) return "intermediate";
    return "beginner";
}

function recordTopicAttempt(email, topicId, isCorrect) {
    const stats = getOrInitUserStats(email);
    if (!stats.topicPerformance[topicId]) {
        stats.topicPerformance[topicId] = { correct: 0, total: 0, accuracy: 0 };
    }
    stats.topicPerformance[topicId].total++;
    if (isCorrect) stats.topicPerformance[topicId].correct++;
    stats.topicPerformance[topicId].accuracy = 
        Math.round((stats.topicPerformance[topicId].correct / stats.topicPerformance[topicId].total) * 100);
    saveUserStats(email, stats);
}

function getWeakTopics(email) {
    const stats = getOrInitUserStats(email);
    return topics
        .map(t => ({
            ...t,
            accuracy: stats.topicPerformance[t.id]?.accuracy || 0,
            attempts: stats.topicPerformance[t.id]?.total || 0
        }))
        .filter(t => t.attempts > 0)
        .sort((a, b) => a.accuracy - b.accuracy)
        .slice(0, 3);
}

function getHintForTask(task, topicId) {
    const hints = {
        add: [
            "💡 Почніть з більшого числа і додайте менше",
            "💡 Використовуйте пальці або рисуйте паличку",
            "💡 Зберіть числа в групи по 5 або 10"
        ],
        sub: [
            "💡 Рахуйте від більшого числа вниз",
            "💡 Представте це як видалення з групи",
            "💡 Перевірте: відповідь + менше число = більше число"
        ],
        mul: [
            "💡 Помноження — це повторення додавання",
            "💡 3 × 4 = 4 + 4 + 4",
            "💡 Використовуйте таблицю множення"
        ],
        div: [
            "💡 Ділення — це розподіл поділ на рівні групи",
            "💡 Скільки разів менше число входить у більше?",
            "💡 Перевірте: відповідь × дільник = ділене"
        ],
        logic: [
            "💡 Читайте питання дуже уважно",
            "💡 Розберіть на частини",
            "💡 Намалюйте або запишіть відповідь крок за кроком"
        ],
        fractions: [
            "💡 Фракція — це частина цілого",
            "💡 Верхнє число — скільки частин ми маємо",
            "💡 Нижнє число — скільки рівних частин всього"
        ],
        linear_eq: [
            "💡 Перенесіть числа вправо, залиште x вліво",
            "💡 Спочатку визначте коефіцієнт x",
            "💡 Перевірте: підставте відповідь назад"
        ],
        quadratic: [
            "💡 Знайдіть два числа, що дають суму b та добуток c",
            "💡 Розкладіть на множники",
            "💡 Або використовуйте дискримінант: D = b² - 4ac"
        ],
        powers: [
            "💡 Степінь — це повторне множення",
            "💡 3² = 3 × 3 = 9",
            "💡 4³ = 4 × 4 × 4 = 64"
        ],
        perimeter: [
            "💡 Периметр — це сума всіх сторін",
            "💡 Для прямокутника: 2 × (а + b)",
            "💡 Для трикутника: a + b + c"
        ],
        area: [
            "💡 Площа квадрата = сторона²",
            "💡 Площа прямокутника = довжина × ширина",
            "💡 Площа трикутника = (основа × висота) ÷ 2"
        ],
        volume: [
            "💡 Об'єм = довжина × ширина × висота",
            "💡 Для куба все просто: a³",
            "💡 Вимірюється у кубічних одиницях"
        ],
        trigonometry: [
            "💡 sin = протилежна / гіпотенуза",
            "💡 cos = прилегла / гіпотенуза",
            "💡 Запам'ятайте значення для 0°, 30°, 45°, 60°, 90°"
        ],
        mixed: [
            "💡 Це завдання з випадкового розділу!",
            "💡 Визначте тип завдання і застосуйте відповідне правило",
            "💡 Перевірте всі розділи математики разом!"
        ]
    };
    return (hints[topicId] || [])[Math.floor(Math.random() * 3)] || "💡 Спробуйте ще раз, ви близько!";
}

function saveUserStats(email, stats) {
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const idx = users.findIndex(u => u.email === email);
    if (idx >= 0) {
        users[idx].xp = stats.xp;
        users[idx].level = stats.level;
        users[idx].streak = stats.streak;
        users[idx].lastPlayDate = stats.lastPlayDate;
        users[idx].progressionLevel = stats.progressionLevel;
        users[idx].topicsCompleted = stats.topicsCompleted;
        users[idx].topicPerformance = stats.topicPerformance;
    }
    localStorage.setItem("users", JSON.stringify(users));
}

function awardXP(email, amount) {
    const stats = getOrInitUserStats(email);
    stats.xp += amount;
    const newLevel = Math.floor(stats.xp / XP_PER_LEVEL) + 1;
    const leveledUp = newLevel > stats.level;
    stats.level = newLevel;
    
    // Update progression level based on XP
    const newProgressionLevel = getUserProgressionLevel(stats.xp);
    const progressionUnlocked = newProgressionLevel !== stats.progressionLevel;
    stats.progressionLevel = newProgressionLevel;
    
    // Update streak (simple: if played today, continue; else reset)
    const today = new Date().toDateString();
    if (stats.lastPlayDate === today) {
        // Already played today, streak continues
    } else {
        stats.streak = (stats.lastPlayDate === new Date(Date.now() - 86400000).toDateString()) ? stats.streak + 1 : 1;
        stats.lastPlayDate = today;
    }
    saveUserStats(email, stats);
    return { leveledUp, newLevel, xp: stats.xp, progressionUnlocked, newProgressionLevel };
}

function showStatsPanel(email) {
    const stats = getOrInitUserStats(email);
    const xpProgress = (stats.xp % XP_PER_LEVEL);
    const progressPercent = Math.min(100, (xpProgress / XP_PER_LEVEL) * 100);
    const progLevel = PROGRESSION_LEVELS[stats.progressionLevel];
    return `
        <div style="background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.08); padding:12px; border-radius:10px; margin-bottom:14px; text-align:center; color:#000; font-size:0.9rem;">
            <div style="margin-bottom:8px; color:${progLevel.color}; font-weight:600;">🎯 ${progLevel.name}</div>
            <div>⭐ Рівень ${stats.level} | XP: ${stats.xp} | 🔥 Серія: ${stats.streak}</div>
            <div style="background: rgba(0,0,0,0.2); height:6px; border-radius:3px; margin-top:6px; overflow:hidden;">
                <div style="background: linear-gradient(180deg,#6d28d9,#4c1d95); height:100%; width:${progressPercent}%;"></div>
            </div>
        </div>
    `;
}

function showDetailedStats(email) {
    currentScreen = "stats";
    const stats = getOrInitUserStats(email);
    const topicsCompleted = stats.topicsCompleted || {};
    const totalProblemsCompleted = Object.values(topicsCompleted).reduce((sum, count) => sum + count, 0);
    const topicsCompletedCount = Object.keys(topicsCompleted).length;
    
    let topicsHtml = topics.map(t => {
        const count = topicsCompleted[t.id] || 0;
        return `<div style="padding:8px; background:rgba(255,255,255,0.04); border-radius:6px; margin:4px 0; display:flex; justify-content:space-between;">
            <span>${t.name}</span>
            <span style="color:#6d28d9; font-weight:600;">${count} рівнів</span>
        </div>`;
    }).join("");

    document.body.innerHTML = `
        <header><h1 class="logo">Гійче <span>Math</span></h1></header>
        <button class="back-btn" onclick="goBack()">⬅ Назад</button>
        
        <main class="lesson" style="max-width:600px;">
            <h2>📊 Статистика</h2>
            
            <div style="background: linear-gradient(135deg, rgba(109,40,217,0.15), rgba(76,29,149,0.15)); border: 1px solid rgba(109,40,217,0.3); padding:16px; border-radius:12px; margin:16px 0;">
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:12px;">
                    <div style="background:rgba(255,255,255,0.08); padding:12px; border-radius:8px; text-align:center;">
                        <div style="color:#888; font-size:0.8rem;">Рівень</div>
                        <div style="color:#6d28d9; font-size:1.8rem; font-weight:800;">${stats.level}</div>
                    </div>
                    <div style="background:rgba(255,255,255,0.08); padding:12px; border-radius:8px; text-align:center;">
                        <div style="color:#888; font-size:0.8rem;">Всього XP</div>
                        <div style="color:#6d28d9; font-size:1.8rem; font-weight:800;">${stats.xp}</div>
                    </div>
                    <div style="background:rgba(255,255,255,0.08); padding:12px; border-radius:8px; text-align:center;">
                        <div style="color:#888; font-size:0.8rem;">Серія</div>
                        <div style="color:#ff6b6b; font-size:1.8rem; font-weight:800;">🔥 ${stats.streak}</div>
                    </div>
                    <div style="background:rgba(255,255,255,0.08); padding:12px; border-radius:8px; text-align:center;">
                        <div style="color:#888; font-size:0.8rem;">Завдань</div>
                        <div style="color:#6d28d9; font-size:1.8rem; font-weight:800;">${totalProblemsCompleted * 5}</div>
                    </div>
                </div>
            </div>

            <div style="background:rgba(255,255,255,0.04); padding:12px; border-radius:8px; margin:12px 0;">
                <h3 style="margin:0 0 10px 0; color:#999;">Прогрес по темам:</h3>
                ${topicsHtml}
            </div>

            <button onclick="openTopicsMenu()" style="width:100%; padding:12px; margin-top:16px; background:linear-gradient(135deg,#6d28d9,#4c1d95); border:none; color:white; font-weight:600; border-radius:8px; cursor:pointer;">
                До меню
            </button>
        </main>
    `;
}

function goBack() {
    if (currentScreen === "topics") location.reload();
    if (currentScreen === "levels") openTopicsMenu();
    if (currentScreen === "tasks") openLevels(lastTopic, lastTopicName);
    if (currentScreen === "login") location.reload();
    if (currentScreen === "register") openLoginForm();
    if (currentScreen === "end") openLevels(lastTopic, lastTopicName);
    if (currentScreen === "stats") openTopicsMenu();
}

function openTopicsMenu() {
    currentScreen = "topics";
    const stats = currentUserEmail ? getOrInitUserStats(currentUserEmail) : null;
    const statsPanel = stats ? showStatsPanel(currentUserEmail) : "";
    const statsBtn = stats ? `<button onclick="showDetailedStats('${currentUserEmail}')" style="width:100%; padding:10px; background:rgba(109,40,217,0.2); border:1px solid rgba(109,40,217,0.4); color:#000; border-radius:6px; margin-bottom:12px; cursor:pointer; font-weight:500;">📊 Моя статистика</button>` : "";
    
    // Adaptive learning recommendations
    let adaptiveInfo = "";
    if (stats) {
        const weakTopics = getWeakTopics(currentUserEmail);
        if (weakTopics.length > 0) {
            const topWeak = weakTopics[0];
            adaptiveInfo = `<div style="background:linear-gradient(135deg, rgba(239,68,68,0.15), rgba(220,38,38,0.15)); border:1px solid rgba(239,68,68,0.3); padding:12px; border-radius:8px; margin-bottom:12px;">
                <div style="color:#000; font-size:0.85rem; font-weight:600;">🎯 Рекомендуємо повторити:</div>
                <div style="color:#000; margin-top:6px; font-size:0.9rem;"><strong>${topWeak.name}</strong> (Точність: ${topWeak.accuracy}%)</div>
            </div>`;
        }
    }
    
    // Show progression info
    let progressionInfo = "";
    if (stats) {
        const nextLevel = stats.progressionLevel === "beginner" ? "Проміжний" : stats.progressionLevel === "intermediate" ? "Просунутий" : null;
        const nextXp = stats.progressionLevel === "beginner" ? PROGRESSION_LEVELS.intermediate.minXp : stats.progressionLevel === "intermediate" ? PROGRESSION_LEVELS.advanced.minXp : null;
        if (nextLevel && nextXp) {
            const xpNeeded = Math.max(0, nextXp - stats.xp);
            progressionInfo = `<div style="background:rgba(255,255,255,0.04); padding:10px; border-radius:8px; margin-bottom:12px; text-align:center; color:#000; font-size:0.85rem;">
                📈 До рівня "<strong>${nextLevel}</strong>": ${xpNeeded} XP
            </div>`;
        }
    }
    
    document.body.innerHTML = `
        <header><h1 class="logo">Гійче <span>Math</span></h1></header>

        <button class="back-btn" onclick="goBack()">⬅ Назад</button>

        <main class="topics-menu">
            ${statsPanel}
            ${adaptiveInfo}
            ${progressionInfo}
            ${statsBtn}
            <h2>📚 Обери тему</h2>
            <div class="topics-grid">
                ${topics.map((t, idx) => {
        const preview = tasks[t.id].slice(0, 3);
        return `
                        <div class="topic-card" onclick="openLevels('${t.id}', '${t.name}')">
                            <h3>${t.name}</h3>
                            <p>30 завдань</p>
                            <div class="topic-preview">
                                ${preview.map(p => `<span>${p.q}</span>`).join("")}
                            </div>
                        </div>
                    `;
    }).join("")}
            </div>
        </main>
    `;
}

function openLevels(topicId, topicName) {
    currentScreen = "levels";
    lastTopic = topicId;
    lastTopicName = topicName;

    let html = `
        <header><h1 class="logo">Гійче <span>Math</span></h1></header>

        <button class="back-btn" onclick="goBack()">⬅ Назад</button>

        <main class="levels-menu">
            <h2>${topicName}: обери рівень</h2>
            <div class="levels-grid">
    `;

    for (let i = 1; i <= 6; i++) {
        html += `
            <div class="level-card" onclick="startLevel('${topicId}', ${i})">
                <h3>Рівень ${i}</h3>
                <p>5 завдань</p>
            </div>
        `;
    }

    html += "</div></main>";
    document.body.innerHTML = html;
}

/* Task generators - create infinite examples */
const taskGenerators = {
    add: () => {
        const a = Math.floor(Math.random() * 50) + 1;
        const b = Math.floor(Math.random() * 50) + 1;
        return { q: `${a} + ${b}`, a: a + b };
    },

    sub: () => {
        const a = Math.floor(Math.random() * 100) + 10;
        const b = Math.floor(Math.random() * a);
        return { q: `${a} - ${b}`, a: a - b };
    },

    mul: () => {
        const a = Math.floor(Math.random() * 20) + 1;
        const b = Math.floor(Math.random() * 20) + 1;
        return { q: `${a} × ${b}`, a: a * b };
    },

    div: () => {
        const b = Math.floor(Math.random() * 12) + 2;
        const r = Math.floor(Math.random() * 20) + 1;
        return { q: `${r * b} ÷ ${b}`, a: r };
    },

    logic: () => {
        const questions = [
            { q: "Що більше: 9 чи 7?", a: 9 },
            { q: "Скільки кутів має квадрат?", a: 4 },
            { q: "2+2*2 = ?", a: 6 },
            { q: "Скільки сторін у трикутнику?", a: 3 },
            { q: "Скільки днів у тижні?", a: 7 },
            { q: "12 ÷ 3 = ?", a: 4 },
            { q: "5 × 5 = ?", a: 25 },
            { q: "Що менше: 15 чи 20?", a: 15 }
        ];
        return questions[Math.floor(Math.random() * questions.length)];
    },

    fractions: () => {
        const a = Math.floor(Math.random() * 10) + 1;
        const b = Math.floor(Math.random() * 10) + 1;
        const c = Math.floor(Math.random() * 10) + 1;
        return { q: `${a}/${b} + ${c}/${b}`, a: (a + c) };
    },

    // АЛГЕБРА
    linear_eq: () => {
        const x = Math.floor(Math.random() * 20) + 1;
        const b = Math.floor(Math.random() * 30) + 5;
        const a = Math.floor(Math.random() * 5) + 1;
        return { q: `${a}x + ${b - a * x} = ${b}. x = ?`, a: x };
    },

    quadratic: () => {
        const x1 = Math.floor(Math.random() * 10) + 1;
        const x2 = Math.floor(Math.random() * 10) + 1;
        const a = 1;
        const b = -(x1 + x2);
        const c = x1 * x2;
        return { q: `x² + ${b}x + ${c} = 0. x = ?`, a: x1 };
    },

    powers: () => {
        const base = Math.floor(Math.random() * 5) + 2;
        const exp = Math.floor(Math.random() * 4) + 2;
        const result = Math.pow(base, exp);
        return { q: `${base}^${exp} = ?`, a: result };
    },

    // ГЕОМЕТРІЯ
    perimeter: () => {
        const a = Math.floor(Math.random() * 15) + 3;
        const b = Math.floor(Math.random() * 15) + 3;
        const shape = Math.random() > 0.5;
        if (shape) {
            // Прямокутник
            const p = 2 * (a + b);
            return { q: `Периметр прямокутника зі сторонами ${a} і ${b}`, a: p };
        } else {
            // Трикутник
            const c = Math.floor(Math.random() * 15) + 3;
            const p = a + b + c;
            return { q: `Периметр трикутника: ${a} + ${b} + ${c}`, a: p };
        }
    },

    area: () => {
        const shape = Math.floor(Math.random() * 3);
        if (shape === 0) {
            // Квадрат
            const a = Math.floor(Math.random() * 15) + 2;
            return { q: `Площа квадрата зі стороною ${a}`, a: a * a };
        } else if (shape === 1) {
            // Прямокутник
            const a = Math.floor(Math.random() * 15) + 2;
            const b = Math.floor(Math.random() * 15) + 2;
            return { q: `Площа прямокутника ${a} × ${b}`, a: a * b };
        } else {
            // Трикутник
            const a = Math.floor(Math.random() * 20) + 2;
            const h = Math.floor(Math.random() * 20) + 2;
            const area = Math.floor((a * h) / 2);
            return { q: `Площа трикутника: основа ${a}, висота ${h}`, a: area };
        }
    },

    volume: () => {
        const a = Math.floor(Math.random() * 10) + 2;
        const b = Math.floor(Math.random() * 10) + 2;
        const c = Math.floor(Math.random() * 10) + 2;
        const v = a * b * c;
        return { q: `Об'єм куба ${a} × ${b} × ${c}`, a: v };
    },

    // ТРИГОНОМЕТРІЯ
    trigonometry: () => {
        const angles = [0, 30, 45, 60, 90];
        const angle = angles[Math.floor(Math.random() * angles.length)];
        const trig_type = Math.floor(Math.random() * 2);
        
        const values = {
            0: { sin: 0, cos: 1 },
            30: { sin: "1/2", cos: "√3/2" },
            45: { sin: "√2/2", cos: "√2/2" },
            60: { sin: "√3/2", cos: "1/2" },
            90: { sin: 1, cos: 0 }
        };
        
        if (trig_type === 0) {
            return { q: `sin(${angle}°) = ?`, a: values[angle].sin };
        } else {
            return { q: `cos(${angle}°) = ?`, a: values[angle].cos };
        }
    },

    logic: () => {
        const questions = [
            { q: "Що більше: 9 чи 7?", a: 9 },
            { q: "Скільки кутів має квадрат?", a: 4 },
            { q: "2+2*2 = ?", a: 6 },
            { q: "Скільки сторін у трикутнику?", a: 3 },
            { q: "Скільки днів у тижні?", a: 7 },
            { q: "12 ÷ 3 = ?", a: 4 },
            { q: "5 × 5 = ?", a: 25 },
            { q: "Що менше: 15 чи 20?", a: 15 }
        ];
        return questions[Math.floor(Math.random() * questions.length)];
    },

    mixed: () => {
        // Get random topic (excluding mixed itself)
        const allTopics = topics.filter(t => t.id !== 'mixed');
        const randomTopic = allTopics[Math.floor(Math.random() * allTopics.length)];
        return generateTask(randomTopic.id);
    }
};

function generateTask(topicId) {
    return taskGenerators[topicId] ? taskGenerators[topicId]() : { q: "Завдання", a: 0 };
}

function generateTasks(topicId, count) {
    return Array.from({length: count}, () => generateTask(topicId));
}

const tasks = {
    add: [],
    sub: [],
    mul: [],
    div: [],
    fractions: [],
    linear_eq: [],
    quadratic: [],
    powers: [],
    perimeter: [],
    area: [],
    volume: [],
    trigonometry: [],
    logic: [],
    mixed: []
};

// Initialize with some pre-generated tasks for preview
topics.forEach(t => {
    tasks[t.id] = generateTasks(t.id, 30);
});

function startLevel(topicId, levelNumber) {
    currentScreen = "tasks";
    // Generate 5 fresh tasks for this level
    const selected = generateTasks(topicId, 5);
    runExercise(selected, 0, topicId, levelNumber);
}

function runExercise(selected, index, topicId, levelNumber) {
    if (index >= selected.length) {
        return showCompletion(topicId, levelNumber);
    }

    const task = selected[index];
    const hint = getHintForTask(task, topicId);

    document.body.innerHTML = `
        <header><h1 class="logo">Гійче <span>Math</span></h1></header>

        <button class="back-btn" onclick="goBack()">⬅ Назад</button>

        <main class="lesson">
            <h2>${task.q} = ?</h2>
            <input id="answer" type="text" placeholder="Ваша відповідь">
            <div style="display:flex; gap:10px;">
                <button onclick="checkTask(${task.a}, ${index}, '${topicId}', ${levelNumber})">Відповісти</button>
                <button onclick="alert('${hint}')" style="background:rgba(16,185,129,0.3); border:1px solid #10b981; color:#000;">💡 Підказка</button>
            </div>
        </main>
    `;
}

function checkTask(correct, index, topicId, levelNumber) {
    const value = document.getElementById("answer").value.trim();
    if (value == correct) {
        // Track successful attempt
        if (currentUserEmail) {
            recordTopicAttempt(currentUserEmail, topicId, true);
        }
        const selected = tasks[topicId].slice((levelNumber - 1) * 5, levelNumber * 5);
        runExercise(selected, index + 1, topicId, levelNumber);
    } else {
        // Track failed attempt
        if (currentUserEmail) {
            recordTopicAttempt(currentUserEmail, topicId, false);
        }
        const hint = getHintForTask({}, topicId);
        alert(`❌ Неправильно!\n\n${hint}`);
    }
}

function showCompletion(topicId, levelNumber) {
    currentScreen = "end";
    
    let levelUpMsg = "";
    let progressionMsg = "";
    if (currentUserEmail) {
        const xpReward = 50;
        const result = awardXP(currentUserEmail, xpReward);
        levelUpMsg = result.leveledUp ? `<div style="color:#ffd700; font-size:1.1rem; margin:10px 0;">⭐ РІВЕНЬ ПОВИЩЕНО НА ${result.newLevel}! ⭐</div>` : `<div style="color:#8dd3f7; font-size:0.9rem; margin:10px 0;">+${xpReward} XP</div>`;
        
        if (result.progressionUnlocked) {
            const progLevel = PROGRESSION_LEVELS[result.newProgressionLevel];
            progressionMsg = `<div style="color:${progLevel.color}; font-size:1rem; margin:16px 0; padding:12px; background:rgba(255,255,255,0.08); border-radius:8px; font-weight:600;">
                🎊 РІВЕНЬ РОЗБЛОКОВАНИЙ: ${progLevel.name}! 🎊
            </div>`;
        }
        
        // Track topic completion
        const stats = getOrInitUserStats(currentUserEmail);
        if (!stats.topicsCompleted) stats.topicsCompleted = {};
        stats.topicsCompleted[topicId] = (stats.topicsCompleted[topicId] || 0) + 1;
        saveUserStats(currentUserEmail, stats);
    }

    document.body.innerHTML = `
        <header><h1 class="logo">Гійче <span>Math</span></h1></header>

        <button class="back-btn" onclick="goBack()">⬅ Назад</button>

        <main class="lesson">
            <h2>🎉 Рівень ${levelNumber} пройдено!</h2>
            ${levelUpMsg}
            ${progressionMsg}
            <button onclick="openLevels('${topicId}', lastTopicName)">До рівнів</button>
        </main>
    `;
}

function openLoginForm() {
    currentScreen = "login";

    document.body.innerHTML = `
        <header><h1 class="logo">Гійче <span>Math</span></h1></header>

        <button class="back-btn" onclick="goBack()">⬅ Назад</button>

        <main class="lesson">
            <h2>🔐 Увійти</h2>
            <input id="email" type="text" placeholder="Email">
            <input id="pass" type="password" placeholder="Пароль">
            <button onclick="login()">Увійти</button>
            <button onclick="openRegisterForm()" style="margin-top:10px;">Створити акаунт</button>
        </main>
    `;
}

function openRegisterForm() {
    currentScreen = "register";

    document.body.innerHTML = `
        <header><h1 class="logo">Гійче <span>Math</span></h1></header>

        <button class="back-btn" onclick="goBack()">⬅ Назад</button>

        <main class="lesson">
            <h2>🧾 Реєстрація</h2>
            <input id="reg_name" type="text" placeholder="Ваше ім'я">
            <input id="reg_email" type="text" placeholder="Email">
            <input id="reg_pass1" type="password" placeholder="Пароль">
            <input id="reg_pass2" type="password" placeholder="Повторіть пароль">
            <button onclick="registerAccount()">Зареєструватись</button>
        </main>
    `;
}

function registerAccount() {
    const nameEl = document.getElementById("reg_name");
    const emailEl = document.getElementById("reg_email");
    const pass1El = document.getElementById("reg_pass1");
    const pass2El = document.getElementById("reg_pass2");

    if (!nameEl || !emailEl || !pass1El || !pass2El) return;

    const name = nameEl.value.trim();
    const email = emailEl.value.trim();
    const pass1 = pass1El.value.trim();
    const pass2 = pass2El.value.trim();

    const users = JSON.parse(localStorage.getItem("users") || "[]");

    if (!name) return alert("❌ Введіть своє ім'я");
    if (!email.includes("@")) return alert("❌ Невірний email");
    if (pass1.length < 4) return alert("❌ Пароль має містити мінімум 4 символи");
    if (pass1 !== pass2) return alert("❌ Паролі не співпадають");
    if (users.some(u => u.email === email)) return alert("⚠ Такий email вже існує!");

    const newUser = { name, email, password: pass1, xp: 0, level: 1, streak: 0, lastPlayDate: null, progressionLevel: "beginner", topicsCompleted: {}, topicPerformance: {} };
    topics.forEach(t => {
        newUser.topicPerformance[t.id] = { correct: 0, total: 0, accuracy: 0 };
    });
    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentUser", email);
    currentUserEmail = email;

    alert(`✔ Реєстрація успішна! Привіт, ${name}!`);
    openTopicsMenu();
}

async function login()
{
    console.log("LOGIN FUNCTION CALLED");

    const email = document.getElementById("email").value.trim();
    const pass = document.getElementById("pass").value.trim();

    if (!email || !pass) {
        alert("⚠️ Введіть email та пароль");
        return;
    }

    // First try localStorage users (offline / local accounts)
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const localUser = users.find(u => u.email === email && u.password === pass);

    if (localUser) {
        localStorage.setItem("token", "local:" + email);
        localStorage.setItem("currentUser", email);
        currentUserEmail = email;
        getOrInitUserStats(email); // Initialize gamification stats if missing
        openTopicsMenu();
        return;
    }

    // If no local user, try server authentication
    try {
        const res = await fetch("http://127.0.0.1:5000/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, pass })
        });

        const data = await res.json();

        if (!res.ok) {
            // server rejected — show message and allow user to try local registration/login
            alert("❌ " + (data && data.message ? data.message : "Помилка авторизації"));
            return;
        }

        localStorage.setItem("token", data.token);
        if (data.email) localStorage.setItem("currentUser", data.email);

        openTopicsMenu();

    } catch (err) {
        console.error(err);
        alert("⚠️ Помилка підключення до сервера. Якщо у вас є локальний акаунт, зареєструйтесь спершу локально.");
    }
}



