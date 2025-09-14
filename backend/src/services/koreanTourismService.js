const axios = require('axios');

class KoreanTourismService {
  constructor() {
    this.baseURL = process.env.KOREAN_TOURISM_BASE_URL;
    this.apiKey = process.env.KOREAN_TOURISM_API_KEY;
  }

  // 지역코드 조회
  async getAreaCodes(areaCode = null) {
    try {
      const params = {
        serviceKey: this.apiKey,
        numOfRows: 100,
        pageNo: 1,
        MobileOS: 'ETC',
        MobileApp: 'PetPlanBook',
        _type: 'json'
      };
      
      if (areaCode) params.areaCode = areaCode;
      
      const response = await axios.get(`${this.baseURL}/areaCode`, { params });
      return response.data.response.body.items.item;
    } catch (error) {
      console.error('지역코드 조회 실패:', error);
      throw error;
    }
  }

  // 서비스 분류코드 조회
  async getCategoryCodes(contentTypeId = null, cat1 = null, cat2 = null) {
    try {
      const params = {
        serviceKey: this.apiKey,
        numOfRows: 100,
        pageNo: 1,
        MobileOS: 'ETC',
        MobileApp: 'PetPlanBook',
        _type: 'json'
      };
      
      if (contentTypeId) params.contentTypeId = contentTypeId;
      if (cat1) params.cat1 = cat1;
      if (cat2) params.cat2 = cat2;
      
      const response = await axios.get(`${this.baseURL}/categoryCode`, { params });
      return response.data.response.body.items.item;
    } catch (error) {
      console.error('분류코드 조회 실패:', error);
      throw error;
    }
  }

  // 지역기반 관광정보 조회
  async getAreaBasedList(options = {}) {
    try {
      const params = {
        serviceKey: this.apiKey,
        numOfRows: options.limit || 20,
        pageNo: options.page || 1,
        MobileOS: 'ETC',
        MobileApp: 'PetPlanBook',
        _type: 'json',
        listYN: 'Y',
        arrange: options.sort || 'C' // C=수정일순, A=제목순, D=생성일순
      };
      
      if (options.contentTypeId) params.contentTypeId = options.contentTypeId;
      if (options.areaCode) params.areaCode = options.areaCode;
      if (options.sigunguCode) params.sigunguCode = options.sigunguCode;
      if (options.cat1) params.cat1 = options.cat1;
      if (options.cat2) params.cat2 = options.cat2;
      if (options.cat3) params.cat3 = options.cat3;
      if (options.modifiedtime) params.modifiedtime = options.modifiedtime;
      
      const response = await axios.get(`${this.baseURL}/areaBasedList`, { params });
      
      if (response.data && response.data.response) {
        return response.data.response.body || response.data.response;
      }
      
      throw new Error('API 응답 형식이 올바르지 않습니다.');
    } catch (error) {
      console.error('지역기반 관광정보 조회 실패:', error);
      throw error;
    }
  }

  // 위치기반 관광정보 조회
  async getLocationBasedList(options = {}) {
    try {
      const params = {
        serviceKey: this.apiKey,
        numOfRows: options.limit || 20,
        pageNo: options.page || 1,
        MobileOS: 'ETC',
        MobileApp: 'PetPlanBook',
        _type: 'json',
        listYN: 'Y',
        arrange: options.sort || 'E', // E=거리순
        mapX: options.longitude,
        mapY: options.latitude,
        radius: options.radius || 1000
      };
      
      if (options.contentTypeId) params.contentTypeId = options.contentTypeId;
      
      const response = await axios.get(`${this.baseURL}/locationBasedList`, { params });
      
      if (response.data && response.data.response) {
        return response.data.response.body || response.data.response;
      }
      
      throw new Error('API 응답 형식이 올바르지 않습니다.');
    } catch (error) {
      console.error('위치기반 관광정보 조회 실패:', error);
      throw error;
    }
  }

  // 키워드 검색
  async searchKeyword(options = {}) {
    try {
      const params = {
        serviceKey: this.apiKey,
        numOfRows: options.limit || 20,
        pageNo: options.page || 1,
        MobileOS: 'ETC',
        MobileApp: 'PetPlanBook',
        _type: 'json',
        listYN: 'Y',
        arrange: options.sort || 'C',
        keyword: options.keyword
      };
      
      if (options.contentTypeId) params.contentTypeId = options.contentTypeId;
      if (options.areaCode) params.areaCode = options.areaCode;
      if (options.sigunguCode) params.sigunguCode = options.sigunguCode;
      
      const response = await axios.get(`${this.baseURL}/searchKeyword`, { params });
      
      if (response.data && response.data.response) {
        return response.data.response.body || response.data.response;
      }
      
      throw new Error('API 응답 형식이 올바르지 않습니다.');
    } catch (error) {
      console.error('키워드 검색 실패:', error);
      throw error;
    }
  }

  // 공통정보 조회
  async getDetailCommon(contentId) {
    try {
      const params = {
        serviceKey: this.apiKey,
        MobileOS: 'ETC',
        MobileApp: 'PetPlanBook',
        _type: 'json',
        contentId: contentId,
        defaultYN: 'Y',
        firstImageYN: 'Y',
        areacodeYN: 'Y',
        catcodeYN: 'Y',
        addrinfoYN: 'Y',
        mapinfoYN: 'Y',
        overviewYN: 'Y'
      };
      
      const response = await axios.get(`${this.baseURL}/detailCommon`, { params });
      return response.data.response.body.items.item[0];
    } catch (error) {
      console.error('공통정보 조회 실패:', error);
      throw error;
    }
  }

  // 반려동물 동반여행 정보 조회
  async getDetailPetTour(contentId) {
    try {
      const params = {
        serviceKey: this.apiKey,
        MobileOS: 'ETC',
        MobileApp: 'PetPlanBook',
        _type: 'json',
        contentId: contentId
      };
      
      const response = await axios.get(`${this.baseURL}/detailPetTour`, { params });
      return response.data.response.body.items.item[0];
    } catch (error) {
      console.error('반려동물 동반여행 정보 조회 실패:', error);
      throw error;
    }
  }

  // 이미지 정보 조회
  async getDetailImage(contentId) {
    try {
      const params = {
        serviceKey: this.apiKey,
        MobileOS: 'ETC',
        MobileApp: 'PetPlanBook',
        _type: 'json',
        contentId: contentId,
        imageYN: 'Y'
      };
      
      const response = await axios.get(`${this.baseURL}/detailImage`, { params });
      return response.data.response.body.items.item;
    } catch (error) {
      console.error('이미지 정보 조회 실패:', error);
      throw error;
    }
  }
}

module.exports = new KoreanTourismService();
