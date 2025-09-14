const Place = require('../models/Place');
const koreanTourismService = require('../services/koreanTourismService');
const kakaoMapService = require('../services/kakaoMapService');
const integratedSearchService = require('../services/integratedSearchService');

// 핫 플레이스 조회 (자체 DB에서)
const getHotPlaces = async (req, res) => {
  try {
    const { category = '맛집', limit = 10 } = req.query;
    
    // 카테고리 매핑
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
    
    const places = await Place.find({
      contentTypeId,
      'customData.isHot': true,
      'customData.isActive': true
    })
    .sort({ 'customData.viewCount': -1 })
    .limit(parseInt(limit))
    .select('contentId title address images category area customData petTour');

    res.json({
      success: true,
      data: { places }
    });
  } catch (error) {
    console.error('핫 플레이스 조회 실패:', error);
    res.status(500).json({
      success: false,
      message: '핫 플레이스 조회 실패'
    });
  }
};

// 통합 검색
const searchPlaces = async (req, res) => {
  try {
    const searchOptions = {
      keyword: req.query.keyword,
      category: req.query.category || '맛집',
      region: req.query.region,
      latitude: req.query.latitude,
      longitude: req.query.longitude,
      radius: req.query.radius,
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20,
      sort: req.query.sort || 'latest'
    };

    const results = await integratedSearchService.searchPlaces(searchOptions);

    const totalPages = Math.ceil(results.totalCount / searchOptions.limit);

    res.json({
      success: true,
      data: {
        places: results.places,
        pagination: {
          currentPage: searchOptions.page,
          totalPages,
          totalCount: results.totalCount,
          hasNext: searchOptions.page < totalPages,
          hasPrev: searchOptions.page > 1
        },
        source: results.source
      }
    });
  } catch (error) {
    console.error('장소 검색 실패:', error);
    res.status(500).json({
      success: false,
      message: '장소 검색 실패'
    });
  }
};

// 장소 상세 조회 (한국관광공사 API + 자체 DB)
const getPlaceDetail = async (req, res) => {
  try {
    const { id } = req.params;
    
    // 자체 DB에서 먼저 조회
    let place = await Place.findOne({ contentId: id });
    
    if (!place) {
      // 자체 DB에 없으면 한국관광공사 API에서 조회
      try {
        const [commonData, petTourData] = await Promise.all([
          koreanTourismService.getDetailCommon(id),
          koreanTourismService.getDetailPetTour(id)
        ]);
        
        if (commonData) {
          place = new Place({
            contentId: id,
            contentTypeId: commonData.contenttypeid,
            title: commonData.title,
            address: {
              addr1: commonData.addr1,
              addr2: commonData.addr2
            },
            coordinates: {
              mapx: parseFloat(commonData.mapx),
              mapy: parseFloat(commonData.mapy)
            },
            images: {
              firstimage: commonData.firstimage,
              firstimage2: commonData.firstimage2
            },
            contact: {
              tel: commonData.tel,
              homepage: commonData.homepage
            },
            category: {
              cat1: commonData.cat1,
              cat2: commonData.cat2,
              cat3: commonData.cat3
            },
            area: {
              areacode: commonData.areacode,
              sigungucode: commonData.sigungucode
            },
            petTour: petTourData || {},
            customData: {
              description: commonData.overview || '',
              tags: [],
              rating: { average: 0, count: 0 },
              viewCount: 0,
              isHot: false,
              isActive: true
            },
            syncInfo: {
              lastSync: new Date(),
              modifiedtime: commonData.modifiedtime,
              createdtime: commonData.createdtime
            }
          });
          
          await place.save();
        }
      } catch (apiError) {
        console.error('API 조회 실패:', apiError);
        return res.status(404).json({
          success: false,
          message: '장소를 찾을 수 없습니다.'
        });
      }
    }
    
    if (!place) {
      return res.status(404).json({
        success: false,
        message: '장소를 찾을 수 없습니다.'
      });
    }

    // 조회수 증가
    place.customData.viewCount += 1;
    await place.save();

    res.json({
      success: true,
      data: { place }
    });
  } catch (error) {
    console.error('장소 상세 조회 실패:', error);
    res.status(500).json({
      success: false,
      message: '장소 상세 조회 실패'
    });
  }
};

// 주변 장소 검색
const searchNearbyPlaces = async (req, res) => {
  try {
    const { longitude, latitude, radius = 1000, category = '맛집' } = req.query;
    
    if (!longitude || !latitude) {
      return res.status(400).json({
        success: false,
        message: '경도와 위도가 필요합니다.'
      });
    }
    
    const searchOptions = {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      radius: parseInt(radius),
      category,
      limit: 20
    };

    const results = await integratedSearchService.searchPlaces(searchOptions);

    res.json({
      success: true,
      data: { places: results.places }
    });
  } catch (error) {
    console.error('주변 장소 검색 실패:', error);
    res.status(500).json({
      success: false,
      message: '주변 장소 검색 실패'
    });
  }
};

// 즐겨찾기 토글
const toggleFavorite = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const User = require('../models/User');
    const user = await User.findById(userId);
    const placeIndex = user.favorites.indexOf(id);

    let isFavorite;
    if (placeIndex > -1) {
      user.favorites.splice(placeIndex, 1);
      isFavorite = false;
    } else {
      user.favorites.push(id);
      isFavorite = true;
    }

    await user.save();

    res.json({
      success: true,
      data: { isFavorite }
    });
  } catch (error) {
    console.error('즐겨찾기 토글 실패:', error);
    res.status(500).json({
      success: false,
      message: '즐겨찾기 토글 실패'
    });
  }
};

module.exports = {
  getHotPlaces,
  searchPlaces,
  getPlaceDetail,
  searchNearbyPlaces,
  toggleFavorite
};
