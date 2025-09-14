const koreanTourismService = require('./koreanTourismService');
const kakaoMapService = require('./kakaoMapService');
const Place = require('../models/Place');

class IntegratedSearchService {
  // 통합 검색
  async searchPlaces(searchOptions) {
    const {
      keyword,
      category,
      region,
      latitude,
      longitude,
      radius,
      page = 1,
      limit = 20
    } = searchOptions;

    let results = {
      places: [],
      totalCount: 0,
      source: 'hybrid'
    };

    try {
      if (keyword) {
        // 키워드 검색 - 한국관광공사 API 우선
        results = await this.searchByKeyword(keyword, category, region, page, limit);
      } else if (latitude && longitude) {
        // 위치 기반 검색 - 한국관광공사 API 사용
        results = await this.searchByLocation(latitude, longitude, radius, category, limit);
      } else {
        // 일반 검색 - 자체 DB 사용
        results = await this.searchFromDatabase(category, region, page, limit);
      }

      // 결과에 카카오 맵 정보 추가
      results.places = await this.enrichWithKakaoData(results.places);

      return results;
    } catch (error) {
      console.error('통합 검색 실패:', error);
      throw error;
    }
  }

  // 키워드 검색
  async searchByKeyword(keyword, category, region, page, limit) {
    const categoryMap = {
      '맛집': '39',
      '관광지': '12',
      '숙소': '32',
      '문화시설': '14',
      '행사/공연/축제': '15',
      '레포츠': '28',
      '쇼핑': '38'
    };

    const contentTypeId = categoryMap[category] || '39';
    const areaCode = region ? this.getAreaCode(region) : null;

    const response = await koreanTourismService.searchKeyword({
      keyword,
      contentTypeId,
      areaCode,
      page,
      limit,
      sort: 'C' // 수정일순
    });

    return {
      places: response.items?.item || [],
      totalCount: response.totalCount || 0,
      source: 'korean_tourism_api'
    };
  }

  // 위치 기반 검색
  async searchByLocation(latitude, longitude, radius, category, limit) {
    const categoryMap = {
      '맛집': '39',
      '관광지': '12',
      '숙소': '32',
      '문화시설': '14',
      '행사/공연/축제': '15',
      '레포츠': '28',
      '쇼핑': '38'
    };

    const contentTypeId = categoryMap[category] || '39';

    const response = await koreanTourismService.getLocationBasedList({
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      radius: parseInt(radius) || 1000,
      contentTypeId,
      limit
    });

    return {
      places: response.items?.item || [],
      totalCount: response.totalCount || 0,
      source: 'korean_tourism_api'
    };
  }

  // 자체 DB 검색
  async searchFromDatabase(category, region, page, limit) {
    const categoryMap = {
      '맛집': '39',
      '관광지': '12',
      '숙소': '32',
      '문화시설': '14',
      '행사/공연/축제': '15',
      '레포츠': '28',
      '쇼핑': '38'
    };

    const contentTypeId = categoryMap[category] || '39';
    const query = {
      contentTypeId,
      'customData.isActive': true
    };

    if (region) {
      query['area.areacode'] = this.getAreaCode(region);
    }

    const skip = (page - 1) * limit;
    const [places, totalCount] = await Promise.all([
      Place.find(query)
        .sort({ 'syncInfo.lastSync': -1 })
        .skip(skip)
        .limit(limit)
        .select('contentId title address images category area customData petTour'),
      Place.countDocuments(query)
    ]);

    return {
      places,
      totalCount,
      source: 'database'
    };
  }

  // 카카오 맵 데이터로 보강
  async enrichWithKakaoData(places) {
    return Promise.all(places.map(async (place) => {
      try {
        // 카카오 맵에서 추가 정보 검색
        const kakaoResults = await kakaoMapService.searchKeyword(
          place.title,
          { x: place.coordinates?.mapx, y: place.coordinates?.mapy, radius: 100 }
        );

        if (kakaoResults && kakaoResults.length > 0) {
          const kakaoPlace = kakaoResults[0];
          place.kakaoData = {
            placeName: kakaoPlace.place_name,
            roadAddress: kakaoPlace.road_address_name,
            phone: kakaoPlace.phone,
            categoryName: kakaoPlace.category_name,
            placeUrl: kakaoPlace.place_url
          };
        }
      } catch (error) {
        console.error('카카오 데이터 보강 실패:', error);
      }

      return place;
    }));
  }

  // 지역명을 지역코드로 변환
  getAreaCode(regionName) {
    const areaCodeMap = {
      '서울특별시': '1',
      '인천광역시': '2',
      '대전광역시': '3',
      '대구광역시': '4',
      '광주광역시': '5',
      '부산광역시': '6',
      '울산광역시': '7',
      '세종특별자치시': '8',
      '경기도': '31',
      '강원특별자치도': '32',
      '충청북도': '33',
      '충청남도': '34',
      '경상북도': '35',
      '경상남도': '36',
      '전라북도': '37',
      '전라남도': '38',
      '제주특별자치도': '39'
    };

    return areaCodeMap[regionName] || null;
  }
}

module.exports = new IntegratedSearchService();
