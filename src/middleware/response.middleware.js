// responseMiddleware.js
import boom from "express-boom";

export const responseMiddleware = (req, res, next) => {
  // ==========================
  // 성공 응답
  // ==========================
  res.success = (message = "성공", data = null, statusCode = 200) => {
    return res.status(statusCode).json({ success: true, message, data });
  };

  // ==========================
  // 실패 응답
  // ==========================

  // 인증 실패 (401 Unauthorized)
  res.unAuthorized = (message = "인증이 필요합니다.") => {
    const err = res.boom.unauthorized(message);
    return res.status(err.output.statusCode).json(err.output.payload);
  };

  // 리소스 없음 (404 Not Found)
  res.notFound = (message = "요청한 리소스를 찾을 수 없습니다.") => {
    const err = res.boom.notFound(message);
    return res.status(err.output.statusCode).json(err.output.payload);
  };

  // 리소스 중복 (409 Conflict)
  res.conflict = (message = "리소스 충돌") => {
    const err = res.boom.conflict(message);
    return res.status(err.output.statusCode).json(err.output.payload);
  };

  // 유효성 검증 실패 (422 Unprocessable)
  res.validationError = (message = "유효하지 않은 입력") => {
    const err = res.boom.badData(message);
    return res.status(err.output.statusCode).json(err.output.payload);
  };

  next();
};
