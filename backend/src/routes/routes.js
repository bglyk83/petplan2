const express = require('express');
const { 
  saveRoute, 
  getUserRoutes, 
  getRouteDetail, 
  deleteRoute, 
  shareRoute,
  getRecommendedRoutes 
} = require('../controllers/routeController');
const auth = require('../middleware/auth');

const router = express.Router();

// 추천 루트 조회 (인증 불필요)
router.get('/recommended', getRecommendedRoutes);

// 루트 저장 (인증 필요)
router.post('/', auth, saveRoute);

// 사용자 루트 목록 (인증 필요)
router.get('/user', auth, getUserRoutes);

// 루트 상세 조회
router.get('/:id', getRouteDetail);

// 루트 삭제 (인증 필요)
router.delete('/:id', auth, deleteRoute);

// 루트 공유 (인증 필요)
router.post('/:id/share', auth, shareRoute);

module.exports = router;
