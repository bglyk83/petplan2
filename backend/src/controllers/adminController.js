const syncService = require('../services/syncService');

// 전체 데이터 동기화
const syncAllData = async (req, res) => {
  try {
    console.log('관리자 요청: 전체 데이터 동기화 시작');
    
    const totalSynced = await syncService.syncAllPlaces();
    
    res.json({
      success: true,
      message: '전체 데이터 동기화가 완료되었습니다.',
      data: { totalSynced }
    });
  } catch (error) {
    console.error('전체 데이터 동기화 실패:', error);
    res.status(500).json({
      success: false,
      message: '전체 데이터 동기화 중 오류가 발생했습니다.'
    });
  }
};

// 증분 데이터 동기화
const incrementalSync = async (req, res) => {
  try {
    console.log('관리자 요청: 증분 데이터 동기화 시작');
    
    const totalSynced = await syncService.incrementalSync();
    
    res.json({
      success: true,
      message: '증분 데이터 동기화가 완료되었습니다.',
      data: { totalSynced }
    });
  } catch (error) {
    console.error('증분 데이터 동기화 실패:', error);
    res.status(500).json({
      success: false,
      message: '증분 데이터 동기화 중 오류가 발생했습니다.'
    });
  }
};

// 동기화 상태 조회
const getSyncStatus = async (req, res) => {
  try {
    const Place = require('../models/Place');
    
    const [totalPlaces, lastSync] = await Promise.all([
      Place.countDocuments(),
      Place.findOne().sort({ 'syncInfo.lastSync': -1 }).select('syncInfo.lastSync')
    ]);
    
    res.json({
      success: true,
      data: {
        totalPlaces,
        lastSync: lastSync?.syncInfo?.lastSync || null
      }
    });
  } catch (error) {
    console.error('동기화 상태 조회 실패:', error);
    res.status(500).json({
      success: false,
      message: '동기화 상태 조회 중 오류가 발생했습니다.'
    });
  }
};

module.exports = {
  syncAllData,
  incrementalSync,
  getSyncStatus
};
