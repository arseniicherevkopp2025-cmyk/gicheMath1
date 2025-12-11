import { app, navigate, currentTopic, currentTopicName } from "../app.js";
import { topicsList, tasksDB } from "../data/tasks.js";

export function renderTopics() {
    app.innerHTML = `
        <button class="back-btn" onclick="location.reload()">⬅ Назад</button>
        <h2 style="text-align:center;">📚 Обери тему</h2>

        <div class="topics-grid">
            ${topicsList.map(t => {
        const prev = tasksDB[t.id].slice(0,3);
        return `
                <div class="topic-card" data-id="${t.id}" data-name="${t.name}">
                    <h3>${t.name}</h3>
                    <p>30 завдань</p>
                    <div class="topic-preview">
                        ${prev.map(x => `<span>${x.q}</span>`).join("")}
                    </div>
                </div>
                `;
    }).join("")}
        </div>
    `;

    document.querySelectorAll(".topic-card").forEach(card => {
        card.onclick = () =>
            navigate("levels", { topicId: card.dataset.id, topicName: card.dataset.name });
    });
}
