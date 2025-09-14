// 루트 관리자
class RouteManager {
  constructor() {
    this.apiClient = new ApiClient();
    this.currentRoute = {
      name: '',
      description: '',
      startDate: '',
      days: [],
      region: '',
      tags: [],
      isPublic: false
    };
  }

  async saveRoute() {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        alert('로그인이 필요합니다.');
        return;
      }

      // 현재 폼 데이터 수집
      this.collectFormData();
      
      const response = await this.apiClient.post('/routes', this.currentRoute);
      
      if (response.success) {
        alert('루트가 저장되었습니다.');
        this.showShareCode(response.data.route.shareCode);
      } else {
        throw new Error(response.message);
      }
    } catch (error) {
      console.error('루트 저장 실패:', error);
      alert('루트 저장에 실패했습니다.');
    }
  }

  collectFormData() {
    // 플랜명
    const planNameInput = document.querySelector('#search01');
    if (planNameInput) {
      this.currentRoute.name = planNameInput.value;
    }
    
    // 시작일
    this.currentRoute.startDate = this.getStartDate();
    
    // 일정 데이터
    this.currentRoute.days = this.collectDaysData();
    
    // 지역 (첫 번째 장소의 지역으로 설정)
    if (this.currentRoute.days.length > 0 && this.currentRoute.days[0].places.length > 0) {
      this.currentRoute.region = this.currentRoute.days[0].places[0].region;
    }
  }

  getStartDate() {
    // 실제 구현에서는 날짜 선택기에서 가져옴
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  collectDaysData() {
    const days = [];
    const dayButtons = document.querySelectorAll('.days-button');
    
    dayButtons.forEach((dayButton, index) => {
      const dayNumber = index + 1;
      const date = dayButton.querySelector('.date')?.textContent || '';
      
      // 해당 날짜의 장소들 수집 (실제 구현에서는 지도에서 드래그한 장소들)
      const places = this.getPlacesForDay(dayNumber);
      
      days.push({
        dayNumber,
        date,
        places
      });
    });
    
    return days;
  }

  getPlacesForDay(dayNumber) {
    // 실제 구현에서는 지도에서 드래그한 장소들을 수집
    // 현재는 빈 배열 반환
    return [];
  }

  async loadUserRoutes() {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        alert('로그인이 필요합니다.');
        return;
      }

      const response = await this.apiClient.get('/routes/user');
      
      if (response.success) {
        this.renderUserRoutes(response.data.routes);
      }
    } catch (error) {
      console.error('루트 목록 조회 실패:', error);
    }
  }

  renderUserRoutes(routes) {
    const listContainer = document.querySelector('#tabs-panel2 .location-list .list');
    if (!listContainer) return;
    
    listContainer.innerHTML = routes.map(route => `
      <li class="item">
        <a href="/html/RO/ROT0301D.html?id=${route._id}" class="link">
          <figure class="img-box">
            <img src="${route.thumbnail || '/assets/imgs/temp/temp-plans01.png'}" alt="${route.name}">
          </figure>
          <div class="info-box">
            <h4 class="title">${route.name}</h4>
            <div class="address">${route.region}</div>
            <div class="flags">
              ${route.tags.map(tag => `<span class="flag">${tag}</span>`).join('')}
            </div>
            <div class="meta">
              <span class="likes">${route.likes?.length || 0}</span>
              <span class="views">${route.viewCount || 0}</span>
            </div>
          </div>
        </a>
      </li>
    `).join('');
  }

  showShareCode(shareCode) {
    const shareUrl = `${window.location.origin}/html/RO/ROT0301D.html?share=${shareCode}`;
    alert(`공유 코드: ${shareCode}\n공유 URL: ${shareUrl}`);
  }
}

// 전역 함수들
function saveRoute() {
  const routeManager = new RouteManager();
  routeManager.saveRoute();
}

function loadUserRoutes() {
  const routeManager = new RouteManager();
  routeManager.loadUserRoutes();
}

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', () => {
  // 저장 버튼 이벤트
  const saveBtn = document.querySelector('.icon-button.-download');
  if (saveBtn) {
    saveBtn.addEventListener('click', saveRoute);
  }
  
  // 사용자 루트 탭 클릭 시 로드
  const userRouteTab = document.querySelector('#tab2');
  if (userRouteTab) {
    userRouteTab.addEventListener('click', loadUserRoutes);
  }
});
