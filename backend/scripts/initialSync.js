const mongoose = require('mongoose');
require('dotenv').config();

const syncService = require('../src/services/syncService');

async function initialSync() {
  try {
    console.log('MongoDB 연결 중...');
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB 연결 성공');

    console.log('초기 데이터 동기화 시작...');
    
    // 전체 데이터 동기화
    const totalSynced = await syncService.syncAllPlaces();
    
    console.log(`초기 동기화 완료: ${totalSynced}개 장소`);
    
    // 연결 종료
    await mongoose.connection.close();
    console.log('MongoDB 연결 종료');
    
  } catch (error) {
    console.error('초기 동기화 실패:', error);
    process.exit(1);
  }
}

// 스크립트 실행
if (require.main === module) {
  initialSync();
}

module.exports = initialSync;
