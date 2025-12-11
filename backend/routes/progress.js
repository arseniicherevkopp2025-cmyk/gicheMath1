import express from "express";
import Progress from "../models/Progress.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/update", authMiddleware, async (req, res) => {
    const { topicId, level } = req.body;

    let progress = await Progress.findOne({ userId: req.user.id });

    if (!progress.topics[topicId]) {
        progress.topics[topicId] = {};
    }

    progress.topics[topicId][`level${level}`] = true;

    await progress.save();

    res.json({ msg: "Progress saved" });
});

export default router;
