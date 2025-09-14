// API 클라이언트
class ApiClient {
  constructor(baseURL = 'http://localhost:3001/api') {
    this.baseURL = baseURL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = localStorage.getItem('authToken');
    
    const defaultOptions = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      }
    };

    const requestOptions = {
      ...defaultOptions,
      ...options,
      headers: {
        ...defaultOptions.headers,
        ...options.headers
      }
    };

    try {
      const response = await fetch(url, requestOptions);
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'API 요청 실패');
      }
      
      return result;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  async get(endpoint, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    return this.request(url);
  }

  async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  async delete(endpoint) {
    return this.request(endpoint, {
      method: 'DELETE'
    });
  }
}

// 전역 API 클라이언트
const api = new ApiClient();

// 로그인 상태 관리
function updateLoginStatus(user) {
  // 로그인 버튼 숨기기
  const loginBtn = document.querySelector('.btn-login');
  if (loginBtn) loginBtn.style.display = 'none';
  
  // 프로필 표시
  const profile = document.querySelector('.profile');
  if (profile) {
    profile.style.display = 'block';
    const profileImg = profile.querySelector('img');
    if (profileImg) {
      profileImg.src = user.profileImage || '/assets/imgs/temp/temp-People0.jpg';
    }
  }
  
  // 로그아웃 버튼 표시
  const logoutBtn = document.querySelector('.btn-logout');
  if (logoutBtn) logoutBtn.classList.remove('none');
}

function logout() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
  
  // UI 초기화
  const loginBtn = document.querySelector('.btn-login');
  if (loginBtn) loginBtn.style.display = 'block';
  
  const profile = document.querySelector('.profile');
  if (profile) profile.style.display = 'none';
  
  const logoutBtn = document.querySelector('.btn-logout');
  if (logoutBtn) logoutBtn.classList.add('none');
  
  // 페이지 새로고침
  location.reload();
}

// 페이지 로드 시 로그인 상태 확인
document.addEventListener('DOMContentLoaded', () => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (user) {
    updateLoginStatus(user);
  }
});
