import express from "express";

import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  createComment,
  deleteComment,
  getCommentsByPost,
  updateComment,
} from "../controller/comment.controller.js";

const router = express.Router();

// 댓글 작성 (로그인 필요)
router.post("/posts/:postId/comments", authMiddleware, createComment);

// 댓글 목록 조회 (공개)
router.get("/posts/:postId/comments", getCommentsByPost);

// 댓글 수정 (로그인 필요, 본인만)
router.patch("/comments/:commentId", authMiddleware, updateComment);

// 댓글 삭제 (로그인 필요, 본인만)
router.delete("/comments/:commentId", authMiddleware, deleteComment);

export default router;
