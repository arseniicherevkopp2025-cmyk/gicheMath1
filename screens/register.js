import { navigate } from "../app.js";

export function renderRegister() {
    document.getElementById("app").innerHTML = `
        <div class="lesson">
            <h2>🧾 Реєстрація</h2>

            <input id="email" type="text" placeholder="Email">
            <input id="pass1" type="password" placeholder="Пароль">
            <input id="pass2" type="password" placeholder="Повторіть пароль">

            <button id="regBtn">Зареєструватись</button>
        </div>
    `;

    document.getElementById("regBtn").onclick = () => {
        let email = email.value.trim();
        let pass1 = pass1.value.trim();
        let pass2 = pass2.value.trim();

        let users = JSON.parse(localStorage.getItem("users") || "[]");

        if (!email.includes("@")) {
            return alert("❌ Невірний email");
        }

        if (pass1.length < 4) {
            return alert("❌ Пароль має містити мінімум 4 символи");
        }

        if (pass1 !== pass2) {
            return alert("❌ Паролі не співпадають");
        }

        if (users.some(u => u.email === email)) {
            return alert("⚠ Такий email вже існує!");
        }

        users.push({ email, password: pass1, xp: 0 });
        localStorage.setItem("users", JSON.stringify(users));
        localStorage.setItem("currentUser", email);

        alert("✔ Реєстрація успішна!");
        navigate("topics");
    };
}
