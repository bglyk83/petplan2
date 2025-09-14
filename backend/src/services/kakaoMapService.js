const axios = require('axios');

class KakaoMapService {
  constructor() {
    this.baseURL = process.env.KAKAO_MAP_BASE_URL;
    this.apiKey = process.env.KAKAO_MAP_API_KEY;
  }

  // 주소 검색
  async searchAddress(query) {
    try {
      const response = await axios.get(`${this.baseURL}/local/search/address.json`, {
        headers: {
          'Authorization': `KakaoAK ${this.apiKey}`
        },
        params: {
          query: query
        }
      });
      return response.data.documents;
    } catch (error) {
      console.error('주소 검색 실패:', error);
      throw error;
    }
  }

  // 키워드 검색
  async searchKeyword(query, options = {}) {
    try {
      const params = {
        query: query,
        ...options
      };
      
      const response = await axios.get(`${this.baseURL}/local/search/keyword.json`, {
        headers: {
          'Authorization': `KakaoAK ${this.apiKey}`
        },
        params
      });
      return response.data.documents;
    } catch (error) {
      console.error('키워드 검색 실패:', error);
      throw error;
    }
  }

  // 좌표를 주소로 변환
  async coordToAddress(longitude, latitude) {
    try {
      const response = await axios.get(`${this.baseURL}/local/geo/coord2address.json`, {
        headers: {
          'Authorization': `KakaoAK ${this.apiKey}`
        },
        params: {
          x: longitude,
          y: latitude
        }
      });
      return response.data.documents;
    } catch (error) {
      console.error('좌표 변환 실패:', error);
      throw error;
    }
  }
}

module.exports = new KakaoMapService();
