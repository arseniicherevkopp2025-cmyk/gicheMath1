import { navigate } from "../app.js";

export function renderComplete({ topicId, level, topicName }) {
    document.getElementById("app").innerHTML = `
        <div class="lesson">
            <h2>🎉 Рівень ${level} пройдено!</h2>
            <button onclick="navigate('levels',{topicId:'${topicId}', topicName:'${topicName}'})">
                До рівнів
            </button>
        </div>
    `;
}
