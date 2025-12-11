import { app, navigate } from "../app.js";

export function renderLevels(topicId, topicName) {
    app.innerHTML = `
        <button class="back-btn" onclick="history.back()">⬅ Назад</button>
        <h2 style="text-align:center">${topicName}: обери рівень</h2>

        <div class="levels-grid">
            ${[1,2,3,4,5,6].map(i => `
                <div class="level-card" data-i="${i}">
                    <h3>Рівень ${i}</h3>
                    <p>5 завдань</p>
                </div>
            `).join("")}
        </div>
    `;

    document.querySelectorAll(".level-card").forEach(card => {
        card.onclick = () =>
            navigate("lesson", { topicId, level: Number(card.dataset.i), topicName });
    });
}
