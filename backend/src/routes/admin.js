const express = require('express');
const { 
  syncAllData, 
  incrementalSync, 
  getSyncStatus 
} = require('../controllers/adminController');

const router = express.Router();

// 전체 데이터 동기화
router.post('/sync/all', syncAllData);

// 증분 데이터 동기화
router.post('/sync/incremental', incrementalSync);

// 동기화 상태 조회
router.get('/sync/status', getSyncStatus);

module.exports = router;
