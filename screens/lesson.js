import { navigate } from "../app.js";
import { tasksDB } from "../data/tasks.js";

export function renderLesson({ topicId, level, topicName, index = 0 }) {

    const selected = tasksDB[topicId].slice((level-1)*5, level*5);

    if (index >= selected.length) {
        navigate("complete", { topicId, level, topicName });
        return;
    }

    const task = selected[index];

    document.getElementById("app").innerHTML = `
        <button class="back-btn" onclick="navigate('levels',{topicId:'${topicId}', topicName:'${topicName}'})">⬅ Назад</button>

        <div class="lesson">
            <h2>${task.q} = ?</h2>
            <input id="answer" type="text" placeholder="Ваша відповідь">
            <button id="check">Відповісти</button>
        </div>
    `;

    document.getElementById("check").onclick = () => {
        const v = document.getElementById("answer").value.trim();
        if (v == task.a)
            navigate("lesson", { topicId, level, topicName, index: index+1 });
        else
            alert("❌ Неправильно!");
    };
}
