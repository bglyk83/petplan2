const mongoose = require('mongoose');

const placeSchema = new mongoose.Schema({
  // 한국관광공사 API 데이터
  contentId: {
    type: String,
    required: true,
    unique: true // 한국관광공사 API의 contentId
  },
  contentTypeId: {
    type: String,
    required: true,
    enum: ['12', '14', '15', '28', '32', '38', '39'] // 관광지, 문화시설, 행사/공연/축제, 레포츠, 숙박, 쇼핑, 음식점
  },
  title: {
    type: String,
    required: true
  },
  address: {
    addr1: String, // 주소
    addr2: String  // 상세주소
  },
  coordinates: {
    mapx: Number, // GPS X좌표 (경도)
    mapy: Number  // GPS Y좌표 (위도)
  },
  images: {
    firstimage: String,   // 대표이미지(원본)
    firstimage2: String   // 대표이미지(썸네일)
  },
  contact: {
    tel: String,
    homepage: String
  },
  category: {
    cat1: String, // 대분류
    cat2: String, // 중분류
    cat3: String  // 소분류
  },
  area: {
    areacode: String,     // 지역코드
    sigungucode: String   // 시군구코드
  },
  
  // 반려동물 동반여행 정보
  petTour: {
    acmpyTypeCd: String,        // 동반유형코드
    acmpyPsblCpam: String,      // 동반가능동물
    acmpyNeedMtr: String,       // 동반시 필요사항
    etcAcmpyInfo: String,       // 기타 동반 정보
    relaAcdntRiskMtr: String,   // 관련 사고 대비사항
    relaPosesFclty: String,     // 관련 구비 시설
    relaFrnshPrdlst: String,    // 관련 비치 품목
    relaPurcPrdlst: String,     // 관련 구매 품목
    relaRntlPrdlst: String      // 관련 렌탈 품목
  },
  
  // 자체 데이터
  customData: {
    description: String,
    tags: [String],
    rating: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0 }
    },
    viewCount: { type: Number, default: 0 },
    isHot: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true }
  },
  
  // 동기화 정보
  syncInfo: {
    lastSync: { type: Date, default: Date.now },
    modifiedtime: String, // 한국관광공사 API의 수정일
    createdtime: String   // 한국관광공사 API의 등록일
  }
}, {
  timestamps: true
});

// 인덱스 설정
placeSchema.index({ contentId: 1 });
placeSchema.index({ contentTypeId: 1, 'area.areacode': 1 });
placeSchema.index({ coordinates: '2dsphere' });
placeSchema.index({ title: 'text', 'customData.description': 'text' });

module.exports = mongoose.model('Place', placeSchema);
