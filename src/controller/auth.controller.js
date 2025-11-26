import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import { v6 as uuidv6 } from "uuid";

const prisma = new PrismaClient();

// 회원가입
export const createUsers = async (req, res) => {
  const { id, password, nickname, email } = req.body;

  // 비밀번호 해싱
  const bcryptPW = await bcrypt.hash(password, 10);

  // 회원 생성
  await prisma.users.create({
    data: { id, email, nickname, password: bcryptPW, created_at: new Date() },
  });

  return res.success("회원가입 완료");
};

// 로그인
export const login = async (req, res) => {
  const { email, password } = req.body;

  // 회원 조회
  const user = await prisma.users.findUnique({ where: { email } });
  if (!user) return res.boom.unauthorized("email 또는 PW를 다시 입력하세요");

  // 비밀번호 확인
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.boom.unauthorized("email 또는 PW를 다시 입력하세요");

  // 세션 생성
  const sessionId = uuidv6();
  const createdAt = new Date();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 3);

  await prisma.sessions.create({
    data: {
      session_id: sessionId,
      user_id: user.id,
      created_at: createdAt,
      expires_at: expiresAt,
    },
  });

  res.cookie("sessionID", sessionId, {
    httpOnly: true, // 브라우저 JS 접근 불가
    maxAge: 1000 * 60 * 3,
    sameSite: "lax", // Postman/브라우저에서 쿠키 자동 전송 가능
  });

  return res.success({
    userId: user.id,
    email: user.email,
    nickname: user.nickname,
  });
};

//로그아웃
export const logout = async (req, res) => {
  // 1) 쿠키에서 sessionID 가져오기
  const sessionId = req.cookies?.sessionID;
  if (!sessionId) return req.boom.unauthorized("로그인 상태가 아닙니다.");

  // 2) DB에서 세션 삭제
  await prisma.sessions.delete({
    where: { session_id: sessionId },
  });

  // 3) 클라이언트 쿠키 만료(삭제)
  res.clearCookie("sessionID", { httpOnly: true });

  // 4) 응답
  return res.success("로그아웃 완료");
};

// 현재 로그인 사용자 정보
export const getMe = async (req, res) => {
  if (!req.user)
    return res.status(401).json({ message: "로그인이 필요합니다." });

  const { id, email, nickname, created_at } = req.user;
  return res.json({
    success: true,
    message: "현재 사용자 정보",
    data: { id, email, nickname, created_at },
  });
};
