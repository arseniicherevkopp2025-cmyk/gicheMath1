import { renderHome } from "./screens/home.js";
import { renderTopics } from "./screens/topics.js";
import { renderLevels } from "./screens/levels.js";
import { renderLesson } from "./screens/lesson.js";
import { renderLogin } from "./screens/login.js";
import { renderComplete } from "./screens/complete.js";
import { renderRegister } from "./screens/register.js";

export const app = document.getElementById("app");

export let currentTopic = null;
export let currentTopicName = null;

export function navigate(screen, data = {}) {
    switch(screen) {
        case "home": renderHome(); break;
        case "topics": renderTopics(); break;
        case "levels": renderLevels(data.topicId, data.topicName); break;
        case "lesson": renderLesson(data); break;
        case "login": renderLogin(); break;
        case "register": renderRegister(); break;
        case "complete": renderComplete(data); break;
    }
}

// expose navigate globally for inline handlers in screens
window.navigate = navigate;

navigate("home");
