const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

// JWT 토큰 생성
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN
  });
};

// 회원가입
const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: '입력 데이터를 확인해주세요.',
        errors: errors.array()
      });
    }

    const { email, password, passwordConfirm, nickname, region, pets, profileImage } = req.body;

    // 비밀번호 확인
    if (password !== passwordConfirm) {
      return res.status(400).json({
        success: false,
        message: '비밀번호가 일치하지 않습니다.'
      });
    }

    // 이메일 중복 확인
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: '이미 사용 중인 이메일입니다.'
      });
    }

    // 사용자 생성
    const user = new User({
      email,
      password,
      nickname,
      region,
      pets: pets || [],
      profileImage
    });

    await user.save();

    // 토큰 생성
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: '회원가입이 완료되었습니다.',
      data: {
        token,
        user: {
          id: user._id,
          email: user.email,
          nickname: user.nickname,
          region: user.region,
          pets: user.pets,
          profileImage: user.profileImage
        }
      }
    });
  } catch (error) {
    console.error('회원가입 실패:', error);
    res.status(500).json({
      success: false,
      message: '회원가입 중 오류가 발생했습니다.'
    });
  }
};

// 로그인
const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: '입력 데이터를 확인해주세요.',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;

    // 사용자 찾기
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: '이메일 또는 비밀번호가 올바르지 않습니다.'
      });
    }

    // 비밀번호 확인
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: '이메일 또는 비밀번호가 올바르지 않습니다.'
      });
    }

    // 마지막 로그인 시간 업데이트
    user.lastLogin = new Date();
    await user.save();

    // 토큰 생성
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: '로그인되었습니다.',
      data: {
        token,
        user: {
          id: user._id,
          email: user.email,
          nickname: user.nickname,
          region: user.region,
          pets: user.pets,
          profileImage: user.profileImage
        }
      }
    });
  } catch (error) {
    console.error('로그인 실패:', error);
    res.status(500).json({
      success: false,
      message: '로그인 중 오류가 발생했습니다.'
    });
  }
};

// 비밀번호 재설정 요청
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '해당 이메일로 등록된 사용자를 찾을 수 없습니다.'
      });
    }

    // TODO: 이메일 발송 로직 구현
    // const resetToken = generateResetToken(user._id);
    // await sendPasswordResetEmail(user.email, resetToken);

    res.json({
      success: true,
      message: '비밀번호 재설정 이메일이 발송되었습니다.'
    });
  } catch (error) {
    console.error('비밀번호 재설정 요청 실패:', error);
    res.status(500).json({
      success: false,
      message: '비밀번호 재설정 요청 중 오류가 발생했습니다.'
    });
  }
};

// 비밀번호 재설정
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    // TODO: 토큰 검증 및 비밀번호 재설정 로직 구현

    res.json({
      success: true,
      message: '비밀번호가 성공적으로 재설정되었습니다.'
    });
  } catch (error) {
    console.error('비밀번호 재설정 실패:', error);
    res.status(500).json({
      success: false,
      message: '비밀번호 재설정 중 오류가 발생했습니다.'
    });
  }
};

module.exports = {
  register,
  login,
  forgotPassword,
  resetPassword
};
