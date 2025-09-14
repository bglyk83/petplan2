const express = require('express');
const { 
  getCurrentFestivals, 
  getFestivalDetail, 
  searchFestivals 
} = require('../controllers/festivalController');

const router = express.Router();

// 현재 축제 조회
router.get('/current', getCurrentFestivals);

// 축제 검색
router.get('/search', searchFestivals);

// 축제 상세 조회
router.get('/:id', getFestivalDetail);

module.exports = router;
