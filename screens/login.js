import { navigate } from "../app.js";

export function renderLogin() {
    document.getElementById("app").innerHTML = `
        <div class="lesson">
            <h2>🔐 Увійти</h2>

            <input id="email" type="text" placeholder="Email">
            <input id="pass" type="password" placeholder="Пароль">

            <button id="logBtn">Увійти</button>
            <button onclick="navigate('register')" style="margin-top:10px;">Створити акаунт</button>
        </div>
    `;

    document.getElementById("logBtn").onclick = () => {
        const emailVal = email.value.trim();
        const passVal = pass.value.trim();

        const users = JSON.parse(localStorage.getItem("users") || "[]");

        const user = users.find(u => u.email === emailVal && u.password === passVal);

        if (user) {
            localStorage.setItem("currentUser", user.email);
            navigate("topics");
        } else {
            alert("❌ Невірний email або пароль");
        }
    };
}
