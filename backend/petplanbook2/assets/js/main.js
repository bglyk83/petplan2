// 메인 페이지 관리자
class MainPageManager {
  constructor() {
    this.apiClient = new ApiClient();
  }

  async loadHotPlaces() {
    try {
      const categories = ['맛집', '관광지', '숙소'];
      
      for (let i = 0; i < categories.length; i++) {
        const category = categories[i];
        const response = await this.apiClient.get('/places/hot', {
          category,
          limit: 10
        });
        
        if (response.success) {
          this.renderHotPlaces(`tabs-panel${i + 1}`, response.data.places);
        }
      }
    } catch (error) {
      console.error('핫 플레이스 로드 실패:', error);
    }
  }

  async loadCurrentFestivals() {
    try {
      const response = await this.apiClient.get('/festivals/current', { limit: 10 });
      
      if (response.success) {
        this.renderFestivals(response.data.festivals);
      }
    } catch (error) {
      console.error('축제 정보 로드 실패:', error);
    }
  }

  async loadRecommendedPlans() {
    try {
      const response = await this.apiClient.get('/routes/recommended', { limit: 3 });
      
      if (response.success) {
        this.renderRecommendedPlans(response.data.routes);
      }
    } catch (error) {
      console.error('추천 플랜 로드 실패:', error);
    }
  }

  renderHotPlaces(panelId, places) {
    const panel = document.getElementById(panelId);
    if (!panel) return;
    
    const swiperWrapper = panel.querySelector('.swiper-wrapper');
    if (!swiperWrapper) return;
    
    swiperWrapper.innerHTML = places.map(place => `
      <div class="swiper-slide">
        <a href="/html/PL/PLC0201D.html?id=${place.contentId}" class="place-unit">
          <figure class="img-box">
            <img src="${place.images?.firstimage2 || '/assets/imgs/temp/temp-place1.jpg'}" 
                 alt="${place.title}">
          </figure>
          <div class="txt-box">
            <p class="name">${place.title}</p>
            <p class="sub-txt">${place.address?.addr1 || ''}</p>
            ${place.petTour?.acmpyTypeCd ? `<p class="pet-info">🐕 ${place.petTour.acmpyTypeCd}</p>` : ''}
          </div>
          <ul class="tags">
            ${this.generateTags(place).map(tag => `<li>#${tag}</li>`).join('')}
          </ul>
        </a>
      </div>
    `).join('');
  }

  renderFestivals(festivals) {
    const swiperWrapper = document.querySelector('.festival-swiper .swiper-wrapper');
    if (!swiperWrapper) return;
    
    swiperWrapper.innerHTML = festivals.map(festival => `
      <div class="swiper-slide">
        <a href="/html/FE/FE0101D.html?id=${festival._id}" class="place-unit">
          <figure class="img-box">
            <img src="${festival.images?.[0]?.url || '/assets/imgs/temp/temp-festival1.jpg'}" 
                 alt="${festival.name}">
          </figure>
          <div class="txt-box">
            <p class="name">${festival.name}</p>
            <p class="sub-txt">${this.formatDateRange(festival.startDate, festival.endDate)}</p>
            <p class="add-txt">${festival.address}</p>
          </div>
        </a>
      </div>
    `).join('');
  }

  renderRecommendedPlans(routes) {
    const plansContainer = document.querySelector('.plans');
    if (!plansContainer) return;
    
    plansContainer.innerHTML = routes.map(route => `
      <li class="item">
        <div class="img-box">
          <div class="flags">
            ${route.tags.map(tag => `<span class="flag">${tag}</span>`).join('')}
          </div>
          <img src="${route.thumbnail || '/assets/imgs/temp/temp-plans01.png'}" alt="${route.name}">
        </div>
        <span class="add">${route.region}</span>
        <strong class="title">${route.name}</strong>
        <p class="txt">${route.description}</p>
        <div class="view-count">
          <span class="like">${route.likes?.length || 0}</span>
          <span class="view">${route.viewCount || 0}</span>
        </div>
      </li>
    `).join('');
  }

  generateTags(place) {
    const tags = [];
    
    // 카테고리 태그
    if (place.category?.cat1) {
      tags.push(this.getCategoryName(place.category.cat1));
    }
    
    // 반려동물 동반 정보
    if (place.petTour?.acmpyTypeCd) {
      tags.push('반려동물동반');
    }
    
    // 지역 태그
    if (place.area?.areacode) {
      tags.push(this.getAreaName(place.area.areacode));
    }
    
    return tags.slice(0, 3); // 최대 3개 태그
  }

  getCategoryName(cat1) {
    const categoryNames = {
      'A01': '자연',
      'A02': '인문',
      'A05': '음식',
      'B02': '숙박'
    };
    return categoryNames[cat1] || '기타';
  }

  getAreaName(areaCode) {
    const areaNames = {
      '1': '서울',
      '31': '경기',
      '32': '강원',
      '33': '충북',
      '34': '충남',
      '35': '경북',
      '36': '경남',
      '37': '전북',
      '38': '전남',
      '39': '제주'
    };
    return areaNames[areaCode] || '기타';
  }

  formatDateRange(startDate, endDate) {
    const start = new Date(startDate).toLocaleDateString('ko-KR');
    const end = new Date(endDate).toLocaleDateString('ko-KR');
    return `${start} ~ ${end}`;
  }
}

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', () => {
  const mainPageManager = new MainPageManager();
  mainPageManager.loadHotPlaces();
  mainPageManager.loadCurrentFestivals();
  mainPageManager.loadRecommendedPlans();
});
