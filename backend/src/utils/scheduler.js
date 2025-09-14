const cron = require('node-cron');
const syncService = require('../services/syncService');

// 매일 새벽 2시에 증분 동기화
cron.schedule('0 2 * * *', async () => {
  console.log('일일 증분 동기화 시작...');
  try {
    await syncService.incrementalSync();
    console.log('일일 증분 동기화 완료');
  } catch (error) {
    console.error('일일 증분 동기화 실패:', error);
  }
});

// 매주 일요일 새벽 3시에 전체 동기화
cron.schedule('0 3 * * 0', async () => {
  console.log('주간 전체 동기화 시작...');
  try {
    await syncService.syncAllPlaces();
    console.log('주간 전체 동기화 완료');
  } catch (error) {
    console.error('주간 전체 동기화 실패:', error);
  }
});

console.log('스케줄러가 시작되었습니다.');
console.log('- 매일 새벽 2시: 증분 동기화');
console.log('- 매주 일요일 새벽 3시: 전체 동기화');

module.exports = { cron };
