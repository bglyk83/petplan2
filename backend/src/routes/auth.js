const express = require('express');
const { body } = require('express-validator');
const { register, login, forgotPassword, resetPassword } = require('../controllers/authController');
const { validationResult } = require('express-validator');

const router = express.Router();

// 유효성 검사 미들웨어
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: '입력 데이터를 확인해주세요.',
      errors: errors.array()
    });
  }
  next();
};

// 회원가입
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('nickname').isLength({ min: 2, max: 20 }),
  body('region').notEmpty()
], validateRequest, register);

// 로그인
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], validateRequest, login);

// 비밀번호 재설정 요청
router.post('/forgot-password', [
  body('email').isEmail().normalizeEmail()
], validateRequest, forgotPassword);

// 비밀번호 재설정
router.post('/reset-password', [
  body('token').notEmpty(),
  body('password').isLength({ min: 6 })
], validateRequest, resetPassword);

module.exports = router;
