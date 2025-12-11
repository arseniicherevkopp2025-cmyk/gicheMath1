import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import User from "./user.js";

const Progress = sequelize.define("Progress", {
    correct: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    total: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
});

// 1 user → many progress records
Progress.belongsTo(User);

export default Progress;
