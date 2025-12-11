import cors from "cors";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";
import { sequelize } from "./config/db.js";

import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "./models/User.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

// CORS + JSON
app.use(cors());
app.use(express.json());

// SQLite sync
sequelize.sync().then(() => {
    console.log("SQLite DB synced ✔");
});


// ===========================
//        AUTH LOGIN
// ===========================
app.post("/auth/login", async (req, res) => {
    const { email, pass } = req.body;

    if (!email || !pass) {
        return res.status(400).json({ message: "Введіть email і пароль" });
    }

    try {
        // У тебе email використовується як username
        const user = await User.findOne({ where: { username: email } });

        if (!user) {
            return res.status(404).json({ message: "Користувача не знайдено" });
        }

        // Перевіряємо пароль
        const valid = await bcrypt.compare(pass, user.password);

        if (!valid) {
            return res.status(401).json({ message: "Невірний пароль" });
        }

        // Генеруємо токен
        const token = jwt.sign(
            { id: user.id, username: user.username },
            "super_secret_key",          // ПОМІНЯЙ!!!
            { expiresIn: "7d" }
        );

        return res.json({ token });
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Помилка сервера" });
    }
});


// ===========================
//       STATIC + MAIN PAGE
// ===========================
app.use(express.static(path.join(__dirname, "../screens")));
app.use(express.static(path.join(__dirname, "../")));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../riwe.html"));
});


// ===========================
//        START SERVER
// ===========================
app.listen(5000, () => console.log("Server running on port 5000"));






