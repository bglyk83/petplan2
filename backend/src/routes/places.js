const express = require('express');
const { 
  getHotPlaces, 
  searchPlaces, 
  getPlaceDetail, 
  searchNearbyPlaces,
  toggleFavorite 
} = require('../controllers/placeController');
const auth = require('../middleware/auth');

const router = express.Router();

// 핫 플레이스 조회
router.get('/hot', getHotPlaces);

// 장소 검색
router.get('/search', searchPlaces);

// 주변 장소 검색
router.get('/nearby', searchNearbyPlaces);

// 장소 상세 조회
router.get('/:id', getPlaceDetail);

// 즐겨찾기 토글 (인증 필요)
router.post('/:id/favorite', auth, toggleFavorite);

module.exports = router;
