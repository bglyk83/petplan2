// 인증 관리자
class AuthManager {
  constructor() {
    this.apiClient = new ApiClient();
  }

  async register(userData) {
    try {
      const response = await this.apiClient.post('/auth/register', userData);
      
      if (response.success) {
        // 토큰 저장
        localStorage.setItem('authToken', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        // 로그인 상태 업데이트
        updateLoginStatus(response.data.user);
        
        // 모달 닫기
        this.closeModal();
        
        return response;
      } else {
        throw new Error(response.message);
      }
    } catch (error) {
      console.error('회원가입 실패:', error);
      throw error;
    }
  }

  async login(credentials) {
    try {
      const response = await this.apiClient.post('/auth/login', credentials);
      
      if (response.success) {
        // 토큰 저장
        localStorage.setItem('authToken', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        // 로그인 상태 업데이트
        updateLoginStatus(response.data.user);
        
        // 모달 닫기
        this.closeModal();
        
        return response;
      } else {
        throw new Error(response.message);
      }
    } catch (error) {
      console.error('로그인 실패:', error);
      throw error;
    }
  }

  logout() {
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

  closeModal() {
    const modal = document.querySelector('.modal');
    if (modal) {
      modal.style.display = 'none';
    }
  }

  openModal() {
    const modal = document.querySelector('.modal');
    if (modal) {
      modal.style.display = 'block';
    }
  }
}

// 전역 함수들
function openLoginModal() {
  const authManager = new AuthManager();
  authManager.openModal();
}

function closeLoginModal() {
  const authManager = new AuthManager();
  authManager.closeModal();
}

function logout() {
  const authManager = new AuthManager();
  authManager.logout();
}

// 로그인 폼 처리
async function handleLogin(event) {
  event.preventDefault();
  
  const formData = new FormData(event.target);
  const credentials = {
    email: formData.get('email'),
    password: formData.get('password')
  };

  try {
    const authManager = new AuthManager();
    await authManager.login(credentials);
    alert('로그인되었습니다.');
  } catch (error) {
    alert('로그인에 실패했습니다: ' + error.message);
  }
}

// 회원가입 폼 처리
async function handleRegister(event) {
  event.preventDefault();
  
  const formData = new FormData(event.target);
  const userData = {
    email: formData.get('email'),
    password: formData.get('password'),
    passwordConfirm: formData.get('passwordConfirm'),
    nickname: formData.get('nickname'),
    region: formData.get('region'),
    pets: [] // 실제로는 폼에서 수집
  };

  try {
    const authManager = new AuthManager();
    await authManager.register(userData);
    alert('회원가입이 완료되었습니다.');
  } catch (error) {
    alert('회원가입에 실패했습니다: ' + error.message);
  }
}

// 페이지 로드 시 이벤트 바인딩
document.addEventListener('DOMContentLoaded', () => {
  // 로그인 버튼 클릭
  const loginBtn = document.querySelector('.btn-login');
  if (loginBtn) {
    loginBtn.addEventListener('click', openLoginModal);
  }
  
  // 로그아웃 버튼 클릭
  const logoutBtn = document.querySelector('.btn-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
  }
  
  // 로그인 폼 제출
  const loginForm = document.querySelector('#loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }
  
  // 회원가입 폼 제출
  const registerForm = document.querySelector('#registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', handleRegister);
  }
  
  // 모달 닫기 버튼
  const closeBtn = document.querySelector('.modal .close');
  if (closeBtn) {
    closeBtn.addEventListener('click', closeLoginModal);
  }
  
  // 모달 외부 클릭 시 닫기
  const modal = document.querySelector('.modal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeLoginModal();
      }
    });
  }
});
