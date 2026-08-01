import Router from "express";
import { Me } from "../controller/user.controller.js";

const router = Router();

router.get("/me", Me);

export default router;