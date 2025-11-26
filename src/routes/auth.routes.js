import express from "express";
import {
  createUsers,
  getMe,
  login,
  logout,
} from "../controller/auth.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();

// 회원가입
router.post("/auth/register", createUsers);
// 로그인
router.post("/auth/login", login);
// 로그아웃
router.post("/auth/logout", logout);
// 사용자 정보조회
router.get("/auth/me", authMiddleware, getMe);

export default router;
