import express from "express";

import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  createPosts,
  deletePosts,
  detailOfposts,
  posts,
  updatePosts,
} from "../controller/post.controller.js";

const router = express.Router();

router.post("/posts", authMiddleware, createPosts); //생성
router.get("/posts", posts); //목록 조회
router.get("/posts/:postId", detailOfposts); //게시글 상세 조회 (+댓글 포함 가능)
router.patch("/posts/:postId", authMiddleware, updatePosts); //게시글 수정 (작성자 본인만)
router.delete("/posts/:postId", authMiddleware, deletePosts); //게시글 삭제 (작성자 본인만)

export default router;
