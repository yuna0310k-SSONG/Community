import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export const authMiddleware = async (req, res, next) => {
  const { sessionID } = req.cookies || {};

  if (!sessionID) {
    return res.status(401).json({ message: "로그인이 필요합니다." });
  }

  // 여기서 세션 조회
  const session = await prisma.sessions.findUnique({
    where: { session_id: sessionID }, // UUID 컬럼 사용
  });

  if (!session) {
    return res.status(401).json({ message: "세션이 유효하지 않습니다." });
  }

  if (new Date(session.expires_at) < new Date()) {
    return res.status(401).json({ message: "세션 만료" });
  }

  // 세션에서 user 정보 조회
  const user = await prisma.users.findUnique({
    where: { id: session.user_id },
    select: { id: true, email: true, nickname: true, created_at: true },
  });

  if (!user) {
    return res.status(401).json({ message: "사용자를 찾을 수 없습니다." });
  }

  req.user = user; // req.user 세팅
  next(); // 다음 미들웨어/컨트롤러로 이동
};
