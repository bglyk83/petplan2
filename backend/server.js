const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

// 스케줄러 시작
require('./src/utils/scheduler');

const app = express();

// 보안 미들웨어
app.use(helmet());
app.use(compression());

// CORS 설정
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:8080',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15분
  max: 100 // 최대 100 요청
});
app.use(limiter);

// 로깅
app.use(morgan('combined'));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 정적 파일 서빙
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 데이터베이스 연결
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('MongoDB 연결 성공');
}).catch((error) => {
  console.error('MongoDB 연결 실패:', error);
});

// 라우트
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/places', require('./src/routes/places'));
app.use('/api/routes', require('./src/routes/routes'));
app.use('/api/users', require('./src/routes/users'));
app.use('/api/festivals', require('./src/routes/festivals'));

// 동기화 API (관리자용)
app.use('/api/admin', require('./src/routes/admin'));

// 에러 핸들링
const errorHandler = require('./src/middleware/errorHandler');
app.use(errorHandler);

// 404 핸들링
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: '요청한 리소스를 찾을 수 없습니다.'
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`서버가 포트 ${PORT}에서 실행 중입니다.`);
  console.log(`한국관광공사 API 연동 활성화`);
  console.log(`카카오 맵 API 연동 활성화`);
  console.log(`프론트엔드 URL: ${process.env.FRONTEND_URL || 'http://localhost:8080'}`);
});
