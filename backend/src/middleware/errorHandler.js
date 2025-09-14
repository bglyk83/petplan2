const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Multer 에러
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: '파일 크기가 너무 큽니다. (최대 5MB)'
    });
  }

  // JWT 에러
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: '유효하지 않은 토큰입니다.'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: '토큰이 만료되었습니다.'
    });
  }

  // MongoDB 에러
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({
      success: false,
      message: '입력 데이터를 확인해주세요.',
      errors
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({
      success: false,
      message: `${field}이(가) 이미 사용 중입니다.`
    });
  }

  // 기본 에러
  res.status(500).json({
    success: false,
    message: '서버 오류가 발생했습니다.'
  });
};

module.exports = errorHandler;
