const express = require('express');
const { body } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// 프로필 조회
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '프로필 조회 중 오류가 발생했습니다.'
    });
  }
});

// 프로필 수정
router.put('/profile', auth, [
  body('nickname').optional().isLength({ min: 2, max: 20 }),
  body('region').optional().notEmpty()
], async (req, res) => {
  try {
    const { nickname, region, pets } = req.body;
    const userId = req.user._id;

    const updateData = {};
    if (nickname) updateData.nickname = nickname;
    if (region) updateData.region = region;
    if (pets) updateData.pets = pets;

    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      success: true,
      message: '프로필이 수정되었습니다.',
      data: { user }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '프로필 수정 중 오류가 발생했습니다.'
    });
  }
});

// 프로필 이미지 업로드
router.post('/profile/image', auth, upload.single('profileImage'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: '이미지 파일을 선택해주세요.'
      });
    }

    const userId = req.user._id;
    const profileImage = `/uploads/profiles/${req.file.filename}`;

    const user = await User.findByIdAndUpdate(
      userId,
      { profileImage },
      { new: true }
    ).select('-password');

    res.json({
      success: true,
      message: '프로필 이미지가 업로드되었습니다.',
      data: { user }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '프로필 이미지 업로드 중 오류가 발생했습니다.'
    });
  }
});

// 즐겨찾기 목록 조회
router.get('/favorites', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('favorites', 'title address images category')
      .select('favorites');

    res.json({
      success: true,
      data: { favorites: user.favorites }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '즐겨찾기 목록 조회 중 오류가 발생했습니다.'
    });
  }
});

module.exports = router;
