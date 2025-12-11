import { navigate } from "../app.js";

export function renderHome() {
    document.getElementById("app").innerHTML = `
        <section class="hero-section">
            <div class="hero-content">
                <h2>Навчайся з посмішкою</h2>
                <p>Веселе вивчення математики у стилі Duolingo</p>

                <div class="buttons">
                    <button class="start-btn">Почати</button>
                    <button class="login-btn">Увійти</button>
                    <button class="login-btn register-btn">Реєстрація</button>
                </div>
            </div>

            <div class="hero-image">
                <img src="images/yura.png">
            </div>
        </section>
    `;

    document.querySelector(".start-btn").onclick = () => navigate("topics");
    document.querySelector(".login-btn").onclick = () => navigate("login");
    document.querySelector(".register-btn").onclick = () => navigate("register");
}
