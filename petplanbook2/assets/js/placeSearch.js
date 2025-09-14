// 장소 검색 페이지 관리자
class PlaceSearchManager {
  constructor() {
    this.apiClient = new ApiClient();
    this.currentFilters = {
      category: '맛집',
      region: '',
      keyword: '',
      page: 1,
      limit: 20,
      sort: 'latest'
    };
    this.map = null;
    this.markers = [];
  }

  async initMap() {
    if (typeof kakao !== 'undefined') {
      this.map = this.initKakaoMap();
    }
  }

  initKakaoMap() {
    const container = document.getElementById('map');
    if (!container) return null;
    
    const options = {
      center: new kakao.maps.LatLng(37.5665, 126.9780), // 서울 중심
      level: 8
    };
    
    const map = new kakao.maps.Map(container, options);
    
    // 지도 타입 컨트롤 추가
    const mapTypeControl = new kakao.maps.MapTypeControl();
    map.addControl(mapTypeControl, kakao.maps.ControlPosition.TOPRIGHT);
    
    // 줌 컨트롤 추가
    const zoomControl = new kakao.maps.ZoomControl();
    map.addControl(zoomControl, kakao.maps.ControlPosition.RIGHT);
    
    return map;
  }

  async search() {
    try {
      const params = new URLSearchParams(this.currentFilters);
      const response = await this.apiClient.get(`/places/search?${params}`);
      
      if (response.success) {
        this.renderResults(response.data.places);
        this.renderPagination(response.data.pagination);
        this.updateMap(response.data.places);
      }
    } catch (error) {
      console.error('검색 실패:', error);
      this.showError('검색 중 오류가 발생했습니다.');
    }
  }

  async searchNearby() {
    try {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) => {
          const { latitude, longitude } = position.coords;
          
          const response = await this.apiClient.get('/places/nearby', {
            latitude,
            longitude,
            radius: 1000,
            category: this.currentFilters.category
          });
          
          if (response.success) {
            this.renderResults(response.data.places);
            this.updateMap(response.data.places);
          }
        });
      } else {
        alert('위치 정보를 사용할 수 없습니다.');
      }
    } catch (error) {
      console.error('주변 검색 실패:', error);
    }
  }

  updateMap(places) {
    if (this.map && places.length > 0) {
      // 기존 마커 제거
      this.markers.forEach(marker => marker.setMap(null));
      this.markers = [];
      
      // 새 마커 추가
      this.markers = this.displayPlaceMarkers(places);
    }
  }

  displayPlaceMarkers(places) {
    if (!this.map) return [];
    
    const markers = [];
    const bounds = new kakao.maps.LatLngBounds();
    
    places.forEach((place, index) => {
      if (place.coordinates?.mapx && place.coordinates?.mapy) {
        const marker = new kakao.maps.Marker({
          position: new kakao.maps.LatLng(place.coordinates.mapy, place.coordinates.mapx),
          title: place.title
        });
        
        const infowindow = new kakao.maps.InfoWindow({
          content: `
            <div style="padding: 10px; width: 200px;">
              <h4 style="margin: 0 0 5px 0;">${place.title}</h4>
              <p style="margin: 0 0 5px 0; font-size: 12px;">${place.address?.addr1 || ''}</p>
              ${place.petTour?.acmpyTypeCd ? 
                `<p style="margin: 0 0 5px 0; font-size: 12px; color: #007bff;">🐕 ${place.petTour.acmpyTypeCd}</p>` : ''}
              <button onclick="showPlaceDetail('${place.contentId}')" 
                      style="background: #007bff; color: white; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer;">
                상세보기
              </button>
            </div>
          `
        });
        
        kakao.maps.event.addListener(marker, 'click', function() {
          infowindow.open(this.map, marker);
        });
        
        marker.setMap(this.map);
        markers.push(marker);
        bounds.extend(new kakao.maps.LatLng(place.coordinates.mapy, place.coordinates.mapx));
      }
    });
    
    // 지도 범위 조정
    if (places.length > 0) {
      this.map.setBounds(bounds);
    }
    
    return markers;
  }

  renderResults(places) {
    const listContainer = document.querySelector('.location-list .list');
    if (!listContainer) return;
    
    listContainer.innerHTML = places.map((place, index) => `
      <li class="item">
        <label for="checkbox${index + 1}" class="hide">즐겨찾기</label>
        <input type="checkbox" id="checkbox${index + 1}" name="favor" class="favor-check" 
               ${this.isFavorite(place.contentId) ? 'checked' : ''} 
               onchange="toggleFavorite('${place.contentId}')">
        <a href="/html/PL/PLC0201D.html?id=${place.contentId}" class="link">
          <figure class="img-box">
            <img src="${place.images?.firstimage2 || '/assets/imgs/temp/temp-place1.jpg'}" 
                 alt="${place.title}">
          </figure>
          <div class="info-box">
            <h4 class="title">${place.title}</h4>
            <div class="address">${place.address?.addr1 || ''}</div>
            ${place.petTour?.acmpyTypeCd ? 
              `<div class="pet-info">🐕 ${place.petTour.acmpyTypeCd}</div>` : ''}
            <div class="flags">
              ${this.generateTags(place).map(tag => 
                `<span class="flag">${tag}</span>`
              ).join('')}
            </div>
          </div>
        </a>
      </li>
    `).join('');
  }

  generateTags(place) {
    const tags = [];
    
    if (place.category?.cat1) {
      tags.push(this.getCategoryName(place.category.cat1));
    }
    
    if (place.petTour?.acmpyTypeCd) {
      tags.push('반려동물동반');
    }
    
    if (place.area?.areacode) {
      tags.push(this.getAreaName(place.area.areacode));
    }
    
    return tags.slice(0, 3);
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

  updateFilters(filters) {
    this.currentFilters = { ...this.currentFilters, ...filters, page: 1 };
    this.search();
  }

  renderPagination(pagination) {
    // 페이지네이션 UI 업데이트 로직
    console.log('Pagination:', pagination);
  }

  showError(message) {
    alert(message);
  }

  isFavorite(placeId) {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    return favorites.includes(placeId);
  }
}

// 전역 함수들
function showPlaceDetail(contentId) {
  window.location.href = `/html/PL/PLC0201D.html?id=${contentId}`;
}

function toggleFavorite(placeId) {
  const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
  const index = favorites.indexOf(placeId);
  
  if (index > -1) {
    favorites.splice(index, 1);
  } else {
    favorites.push(placeId);
  }
  
  localStorage.setItem('favorites', JSON.stringify(favorites));
}

// 검색 이벤트 바인딩
document.addEventListener('DOMContentLoaded', () => {
  const placeSearchManager = new PlaceSearchManager();
  placeSearchManager.initMap();
  
  // 검색 버튼 클릭
  const searchBtn = document.querySelector('.search-btn');
  if (searchBtn) {
    searchBtn.addEventListener('click', () => {
      const keyword = document.querySelector('#search01')?.value || '';
      placeSearchManager.updateFilters({ keyword });
    });
  }
  
  // 주변 검색 버튼
  const nearbyBtn = document.querySelector('.nearby-btn');
  if (nearbyBtn) {
    nearbyBtn.addEventListener('click', () => {
      placeSearchManager.searchNearby();
    });
  }
  
  // 카테고리 변경
  document.querySelectorAll('.select-val').forEach(select => {
    select.addEventListener('change', (e) => {
      const field = e.target.closest('.unit')?.querySelector('.title')?.textContent;
      if (field === '카테고리') {
        placeSearchManager.updateFilters({ category: e.target.value });
      } else if (field === '지역') {
        placeSearchManager.updateFilters({ region: e.target.value });
      }
    });
  });
});
