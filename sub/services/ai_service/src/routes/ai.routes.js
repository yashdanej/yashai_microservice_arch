import { Router } from "express";
import { chatWithAgent, uploadAndProcessKnowledge } from "../controller/ai.controller.js";
import { upload } from "../middleware/upload.middleware.js";

const router = Router();
router.post("/knowledge/upload", upload.single("file"), uploadAndProcessKnowledge)
router.post("/chat", chatWithAgent);

export default router;