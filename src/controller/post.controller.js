import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// 게시글 생성
export const createPosts = async (req, res) => {
  const { title, content } = req.body;
  const user = req.user; // authMiddleware에서 세팅됨

  if (!user) return res.status(401).json({ message: "로그인이 필요합니다." });

  const post = await prisma.posts.create({
    data: {
      title,
      content,
      author_id: user.id,
      created_at: new Date(),
      updated_at: new Date(),
    },
  });

  return res.json({ success: true, data: post });
};

// 게시글 목록 조회
export const posts = async (req, res) => {
  const allPosts = await prisma.posts.findMany({
    select: {
      id: true,
      title: true,
      content: true,
      author_id: true,
      created_at: true,
    },
    orderBy: { created_at: "desc" },
  });

  // 실패: 게시글이 없으면 404와 메시지 반환
  if (!allPosts || allPosts.length === 0)
    return req.boom.notFound("게시글이 없습니다.");

  // 성공: 게시글이 있으면 메시지와 함께 반환
  return res.success("게시글 목록 조회 성공", allPosts);
};

// 게시글 상세 조회
export const detailOfposts = async (req, res) => {
  const { postId } = req.params;

  // 게시글 + 댓글 + 댓글 작성자 정보
  const post = await prisma.posts.findUnique({
    where: { id: parseInt(postId) },
    include: {
      comments: {
        include: {
          users: {
            select: {
              id: true,
              nickname: true,
              email: true,
            },
          },
        },
      },
      users: {
        select: {
          id: true,
          nickname: true,
          email: true,
        },
      },
    },
  });

  if (!post) return res.notFound("게시글이 없습니다.");

  return res.success(post);
};

// 게시글 수정
export const updatePosts = async (req, res) => {
  const { postId } = req.params;
  const { title, content } = req.body;
  const user = req.user;

  const post = await prisma.posts.findUnique({
    where: { id: parseInt(postId) },
  });

  if (!post) return res.status(404).json({ message: "게시글이 없습니다." });
  if (post.author_id !== user.id)
    return res.status(403).json({ message: "권한이 없습니다." });

  const updated = await prisma.posts.update({
    where: { id: parseInt(postId) },
    data: { title, content, updated_at: new Date() },
  });

  return res.json({
    success: true,
    message: "게시글 수정 완료",
    data: updated,
  });
};

// 게시글 삭제
export const deletePosts = async (req, res) => {
  const { postId } = req.params;
  const user = req.user;

  const post = await prisma.posts.findUnique({
    where: { id: parseInt(postId) },
  });

  if (!post) return res.status(404).json({ message: "게시글이 없습니다." });
  if (post.author_id !== user.id)
    return res.status(403).json({ message: "권한이 없습니다." });

  await prisma.posts.delete({ where: { id: parseInt(postId) } });

  return res.json({ success: true, message: "게시글 삭제 완료" });
};
