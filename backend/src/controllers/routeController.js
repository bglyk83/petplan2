const Route = require('../models/Route');
const crypto = require('crypto');

// 루트 저장
const saveRoute = async (req, res) => {
  try {
    const { name, description, startDate, days, region, tags, isPublic } = req.body;
    const userId = req.user._id;

    // 공유 코드 생성
    const shareCode = crypto.randomBytes(8).toString('hex');

    const route = new Route({
      name,
      description,
      startDate: new Date(startDate),
      days,
      region,
      tags: tags || [],
      isPublic: isPublic || false,
      shareCode,
      author: userId
    });

    await route.save();

    res.status(201).json({
      success: true,
      message: '루트가 저장되었습니다.',
      data: { route }
    });
  } catch (error) {
    console.error('루트 저장 실패:', error);
    res.status(500).json({
      success: false,
      message: '루트 저장 중 오류가 발생했습니다.'
    });
  }
};

// 사용자 루트 목록 조회
const getUserRoutes = async (req, res) => {
  try {
    const userId = req.user._id;
    const { page = 1, limit = 10 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [routes, totalCount] = await Promise.all([
      Route.find({ author: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('author', 'nickname profileImage'),
      Route.countDocuments({ author: userId })
    ]);

    const totalPages = Math.ceil(totalCount / parseInt(limit));

    res.json({
      success: true,
      data: {
        routes,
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
    console.error('사용자 루트 목록 조회 실패:', error);
    res.status(500).json({
      success: false,
      message: '루트 목록 조회 중 오류가 발생했습니다.'
    });
  }
};

// 루트 상세 조회
const getRouteDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const route = await Route.findById(id)
      .populate('author', 'nickname profileImage')
      .populate('days.places.placeId', 'title address images category');

    if (!route) {
      return res.status(404).json({
        success: false,
        message: '루트를 찾을 수 없습니다.'
      });
    }

    // 조회수 증가
    route.viewCount += 1;
    await route.save();

    res.json({
      success: true,
      data: { route }
    });
  } catch (error) {
    console.error('루트 상세 조회 실패:', error);
    res.status(500).json({
      success: false,
      message: '루트 상세 조회 중 오류가 발생했습니다.'
    });
  }
};

// 루트 삭제
const deleteRoute = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const route = await Route.findOne({ _id: id, author: userId });

    if (!route) {
      return res.status(404).json({
        success: false,
        message: '루트를 찾을 수 없습니다.'
      });
    }

    await Route.findByIdAndDelete(id);

    res.json({
      success: true,
      message: '루트가 삭제되었습니다.'
    });
  } catch (error) {
    console.error('루트 삭제 실패:', error);
    res.status(500).json({
      success: false,
      message: '루트 삭제 중 오류가 발생했습니다.'
    });
  }
};

// 루트 공유
const shareRoute = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const route = await Route.findOne({ _id: id, author: userId });

    if (!route) {
      return res.status(404).json({
        success: false,
        message: '루트를 찾을 수 없습니다.'
      });
    }

    // 공유 코드가 없으면 생성
    if (!route.shareCode) {
      route.shareCode = crypto.randomBytes(8).toString('hex');
      await route.save();
    }

    res.json({
      success: true,
      data: { shareCode: route.shareCode }
    });
  } catch (error) {
    console.error('루트 공유 실패:', error);
    res.status(500).json({
      success: false,
      message: '루트 공유 중 오류가 발생했습니다.'
    });
  }
};

// 추천 루트 조회
const getRecommendedRoutes = async (req, res) => {
  try {
    const { limit = 3 } = req.query;

    const routes = await Route.find({ isPublic: true })
      .sort({ viewCount: -1, 'likes.length': -1 })
      .limit(parseInt(limit))
      .populate('author', 'nickname profileImage');

    res.json({
      success: true,
      data: { routes }
    });
  } catch (error) {
    console.error('추천 루트 조회 실패:', error);
    res.status(500).json({
      success: false,
      message: '추천 루트 조회 중 오류가 발생했습니다.'
    });
  }
};

module.exports = {
  saveRoute,
  getUserRoutes,
  getRouteDetail,
  deleteRoute,
  shareRoute,
  getRecommendedRoutes
};
