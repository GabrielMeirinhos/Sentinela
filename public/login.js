// ================================
// LÓGICA DE AUTENTICAÇÃO
// ================================
const VALID_USER = 'admin';
const VALID_PASS = 'admin123';
const AUTH_KEY = 'sentinela_logged_in';

document.addEventListener('DOMContentLoaded', function() {
  checkAuthStatus();
  setupLoginForm();
});

function checkAuthStatus() {
  if (sessionStorage.getItem(AUTH_KEY) === 'true') {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('navLinks').classList.remove('hidden');
  }
}

function setupLoginForm() {
  const form = document.getElementById('loginForm');
  const errorMsg = document.getElementById('errorMsg');
  
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    if (username === VALID_USER && password === VALID_PASS) {
      sessionStorage.setItem(AUTH_KEY, 'true');
      window.location.href = '/mqtt.html';
    } else {
      errorMsg.textContent = '❌ Usuário ou senha inválidos!';
      errorMsg.classList.remove('hidden');
    }
  });
}

function logout() {
  sessionStorage.removeItem(AUTH_KEY);
  window.location.href = '/';
}
