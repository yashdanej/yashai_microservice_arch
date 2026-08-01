import express from "express";
import Router from "express";
import { loginUser, logout, logoutAll, refreshToken, registerUser, verifyUser } from "../controller/auth.controller.js";

const router = Router();

router.post("/register", registerUser);
router.post("/verify-user", verifyUser);
router.post("/login", loginUser);
router.post("/refresh-token", refreshToken);
router.post("/logout", logout);
router.post("/logout-all", logoutAll);

export default router;