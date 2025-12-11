import { Sequelize } from "sequelize";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

// потрібні для __dirname (бо в ES-модулях його нема)
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// шлях до SQLite файлу
const dbPath = path.join(__dirname, "../database.sqlite");

// створюємо Sequelize підключення
const sequelize = new Sequelize({
    dialect: "sqlite",
    storage: dbPath,
    logging: false,
});

// тест конекту
try {
    await sequelize.authenticate();
    console.log("SQLite connected ✔");
} catch (err) {
    console.error("DB error:", err);
}

export { sequelize };

