const Festival = require('../models/Festival');

// 현재 축제 조회
const getCurrentFestivals = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const now = new Date();

    const festivals = await Festival.find({
      startDate: { $lte: now },
      endDate: { $gte: now },
      isActive: true
    })
    .sort({ startDate: 1 })
    .limit(parseInt(limit));

    res.json({
      success: true,
      data: { festivals }
    });
  } catch (error) {
    console.error('현재 축제 조회 실패:', error);
    res.status(500).json({
      success: false,
      message: '축제 정보 조회 중 오류가 발생했습니다.'
    });
  }
};

// 축제 상세 조회
const getFestivalDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const festival = await Festival.findById(id);

    if (!festival) {
      return res.status(404).json({
        success: false,
        message: '축제를 찾을 수 없습니다.'
      });
    }

    // 조회수 증가
    festival.viewCount += 1;
    await festival.save();

    res.json({
      success: true,
      data: { festival }
    });
  } catch (error) {
    console.error('축제 상세 조회 실패:', error);
    res.status(500).json({
      success: false,
      message: '축제 상세 조회 중 오류가 발생했습니다.'
    });
  }
};

// 축제 검색
const searchFestivals = async (req, res) => {
  try {
    const { keyword, region, page = 1, limit = 20 } = req.query;

    const query = { isActive: true };

    if (keyword) {
      query.$or = [
        { name: new RegExp(keyword, 'i') },
        { description: new RegExp(keyword, 'i') }
      ];
    }

    if (region) {
      query.region = new RegExp(region, 'i');
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [festivals, totalCount] = await Promise.all([
      Festival.find(query)
        .sort({ startDate: 1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Festival.countDocuments(query)
    ]);

    const totalPages = Math.ceil(totalCount / parseInt(limit));

    res.json({
      success: true,
      data: {
        festivals,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalCount,
          hasNext: parseInt(page) < totalPages,
          hasPrev: parseInt(page) > 1
        }
      }
    });
  } catch (error) {
    console.error('축제 검색 실패:', error);
    res.status(500).json({
      success: false,
      message: '축제 검색 중 오류가 발생했습니다.'
    });
  }
};

module.exports = {
  getCurrentFestivals,
  getFestivalDetail,
  searchFestivals
};
