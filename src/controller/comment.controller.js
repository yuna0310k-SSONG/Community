import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// 댓글 작성 (로그인 필요)
export const createComment = async (req, res) => {
  const { postId } = req.params;
  const { content } = req.body;

  const comment = await prisma.comments.create({
    data: {
      content,
      post_id: parseInt(postId),
      user_id: req.user.id, // authMiddleware에서 req.user 세팅 필요
      created_at: new Date(),
      updated_at: new Date(),
    },
  });

  return res.success("댓글 작성 완료", comment);
};

// 댓글 목록 조회 (공개)
export const getCommentsByPost = async (req, res) => {
  const { postId } = req.params;

  const comments = await prisma.comments.findMany({
    where: { post_id: parseInt(postId) },
    include: { users: { select: { id: true, nickname: true } } },
    orderBy: { created_at: "desc" },
  });

  return res.success("댓글 목록 조회", comments);
};

// 댓글 수정 (로그인 필요 + 작성자 본인만)
export const updateComment = async (req, res) => {
  const { commentId } = req.params;
  const { content } = req.body;
  const user = req.user;

  console.log("Updating commentId:", commentId, "by user:", user.id);

  const comment = await prisma.comments.findUnique({
    where: { id: parseInt(commentId) },
  });

  if (!comment) return res.boom.notFound("댓글이 존재하지 않습니다.");
  if (comment.user_id !== user.id)
    return res.boom.unauthorized("본인 댓글만 수정 가능합니다.");

  const updated = await prisma.comments.update({
    where: { id: parseInt(commentId) },
    data: { content, updated_at: new Date() },
  });

  console.log("Updated comment:", updated);

  return res.success({ message: "댓글 수정 완료", updated });
};

// 댓글 삭제 (로그인 필요 + 작성자 본인만)
export const deleteComment = async (req, res) => {
  const { commentId } = req.params;

  const comment = await prisma.comments.findUnique({
    where: { id: parseInt(commentId) },
  });

  if (!comment) return res.boom.notFound("댓글이 존재하지 않습니다.");
  if (comment.user_id !== req.user.id)
    return res.boom.unauthorized("본인 댓글만 삭제 가능합니다.");

  await prisma.comments.delete({ where: { id: parseInt(commentId) } });

  return res.success("댓글 삭제 완료");
};
