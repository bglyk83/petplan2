# 펫 플랜 북 백엔드 서버

반려동물 동반여행 플랫폼의 백엔드 API 서버입니다.

## 🚀 주요 기능

- **한국관광공사 API 연동**: 실시간 관광정보 및 반려동물 동반여행 정보
- **카카오 맵 API 연동**: 지도 서비스 및 위치 기반 검색
- **사용자 인증**: JWT 기반 인증 시스템
- **장소 검색**: 통합 검색 시스템 (한국관광공사 API + 자체 DB)
- **루트 관리**: 여행 루트 생성, 저장, 공유
- **축제 정보**: 현재 진행 중인 축제 정보
- **실시간 동기화**: 자동 데이터 동기화 스케줄러

## 🛠 기술 스택

- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.18+
- **Database**: MongoDB 6.0+
- **Authentication**: JWT + bcrypt
- **External APIs**: 
  - 한국관광공사 KorPetTourService
  - 카카오 맵 API
- **File Upload**: Multer
- **Validation**: Joi + express-validator
- **Security**: Helmet, CORS, Rate Limiting

## 📁 프로젝트 구조

```
backend/
├── src/
│   ├── controllers/     # API 컨트롤러
│   ├── models/         # MongoDB 모델
│   ├── routes/         # API 라우트
│   ├── middleware/     # 미들웨어 (인증, 업로드, 에러처리)
│   ├── services/       # 외부 API 서비스
│   └── utils/          # 유틸리티 (스케줄러)
├── scripts/            # 초기화 스크립트
├── uploads/            # 업로드 파일
├── server.js           # 서버 진입점
└── package.json
```

## 🔧 설치 및 실행

### 1. 의존성 설치
```bash
npm install
```

### 2. 환경 변수 설정
```bash
cp env.example .env
```

`.env` 파일을 편집하여 필요한 값들을 설정하세요:
- MongoDB URI
- JWT Secret
- API Keys (한국관광공사, 카카오 맵)

### 3. 초기 데이터 동기화 (선택사항)
```bash
npm run sync
```

### 4. 서버 실행
```bash
# 개발 모드
npm run dev

# 프로덕션 모드
npm start
```

## 📚 API 문서

### 인증 API
- `POST /api/auth/register` - 회원가입
- `POST /api/auth/login` - 로그인
- `POST /api/auth/forgot-password` - 비밀번호 재설정 요청
- `POST /api/auth/reset-password` - 비밀번호 재설정

### 장소 API
- `GET /api/places/hot` - 핫 플레이스 조회
- `GET /api/places/search` - 장소 검색
- `GET /api/places/nearby` - 주변 장소 검색
- `GET /api/places/:id` - 장소 상세 조회
- `POST /api/places/:id/favorite` - 즐겨찾기 토글

### 루트 API
- `GET /api/routes/recommended` - 추천 루트 조회
- `POST /api/routes` - 루트 저장
- `GET /api/routes/user` - 사용자 루트 목록
- `GET /api/routes/:id` - 루트 상세 조회
- `DELETE /api/routes/:id` - 루트 삭제
- `POST /api/routes/:id/share` - 루트 공유

### 축제 API
- `GET /api/festivals/current` - 현재 축제 조회
- `GET /api/festivals/search` - 축제 검색
- `GET /api/festivals/:id` - 축제 상세 조회

### 사용자 API
- `GET /api/users/profile` - 프로필 조회
- `PUT /api/users/profile` - 프로필 수정
- `POST /api/users/profile/image` - 프로필 이미지 업로드
- `GET /api/users/favorites` - 즐겨찾기 목록

### 관리자 API
- `POST /api/admin/sync/all` - 전체 데이터 동기화
- `POST /api/admin/sync/incremental` - 증분 데이터 동기화
- `GET /api/admin/sync/status` - 동기화 상태 조회

## 🔄 데이터 동기화

서버는 자동으로 한국관광공사 API와 데이터를 동기화합니다:

- **매일 새벽 2시**: 증분 동기화 (수정된 데이터만)
- **매주 일요일 새벽 3시**: 전체 동기화

수동 동기화가 필요한 경우 관리자 API를 사용하세요.

## 🔐 보안

- **JWT 인증**: 토큰 기반 인증
- **Rate Limiting**: API 호출 제한
- **CORS**: Cross-Origin 요청 제어
- **Helmet**: 보안 헤더 설정
- **입력 검증**: Joi + express-validator

## 🌐 프론트엔드 연동

프론트엔드 서버 (포트 8080)와 연동되어 CORS가 설정되어 있습니다.

프론트엔드에서 API 호출 시:
```javascript
const api = new ApiClient();
const response = await api.get('/places/hot', { category: '맛집' });
```

## 📝 로그

서버는 Morgan을 사용하여 HTTP 요청을 로깅합니다.

## 🚀 배포

1. 환경 변수를 프로덕션 값으로 설정
2. `npm start`로 서버 실행
3. PM2 또는 Docker를 사용한 프로세스 관리 권장

## 📞 지원

문제가 발생하면 이슈를 등록하거나 개발팀에 문의하세요.
