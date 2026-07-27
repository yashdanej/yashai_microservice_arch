import express from "express";
import Router from "express";
import { registerUser } from "../controller/auth.controller.js";

const router = Router();

router.post("/register", registerUser);
// router.post("/login", loginUser);
// router.post("/logout", logoutUser);

export default router;