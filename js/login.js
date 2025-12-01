
import { login, register, isAuthenticated } from './api.js';

document.addEventListener('DOMContentLoaded', () => {
  initializeTheme();
  initializeThemeToggle();
  
  
  if (isAuthenticated()) {
    window.location.href = 'dashboard.html';
    return;
  }
  
  const authForm = document.getElementById('authForm');
  const emailInput = document.getElementById('emailInput');
  const passwordInput = document.getElementById('passwordInput');
  const nameInput = document.getElementById('nameInput');
  const passwordToggle = document.getElementById('passwordToggle');
  const authButton = document.getElementById('authButton');
  const errorMessage = document.getElementById('errorMessage');
  const toggleAuthLink = document.getElementById('toggleAuthLink');
  
  let isLoginMode = document.body.dataset.authMode === 'login';
  

if (passwordToggle) {
  
  passwordToggle.innerHTML = '<img src="../img/icons8-closed-eye-48.png" class="eye-icon" alt="Show password">';

  passwordToggle.addEventListener('click', () => {
    if (passwordInput.type === 'password') {
      
      passwordInput.type = 'text';
      passwordToggle.innerHTML = '<img src="../img/icons8-eye-48.png" class="eye-icon" alt="Hide password">';
    } else {
      
      passwordInput.type = 'password';
      passwordToggle.innerHTML = '<img src="../img/icons8-closed-eye-48.png" class="eye-icon" alt="Show password">';
    }
  });
}



  // Form submission
  authForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const name = nameInput ? nameInput.value.trim() : '';
    
    if (!email || !password) {
      showError('Please fill in all fields');
      return;
    }
    
    if (!isLoginMode && !name) {
      showError('Please enter your name');
      return;
    }
    
    if (password.length < 6) {
      showError('Password must be at least 6 characters');
      return;
    }
    
    authButton.disabled = true;
    authButton.textContent = isLoginMode ? 'Logging in...' : 'Signing up...';
    hideError();
    
    try {
      if (isLoginMode) {
        await login({ email, password });
      } else {
        await register({ name, email, password });
      }
      
    
      window.location.href = 'dashboard.html';
    } catch (error) {
      showError(error.message || 'Authentication failed. Please try again.');
    } finally {
      authButton.disabled = false;
      authButton.textContent = isLoginMode ? 'Log In' : 'Sign Up';
    }
  });
  
  
  if (toggleAuthLink) {
    toggleAuthLink.addEventListener('click', (event) => {
      event.preventDefault();
      if (isLoginMode) {
        window.location.href = 'signup.html';
      } else {
        window.location.href = 'login.html';
      }
    });
  }
  
  function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
  }
  
  function hideError() {
    errorMessage.classList.remove('show');
  }
});


function initializeTheme() {
  const savedTheme = localStorage.getItem('theme') || 'dark mode';
  document.documentElement.setAttribute('data-theme', savedTheme);
}

function initializeThemeToggle() {
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    updateThemeIcon();
    
    themeToggle.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark mode' ? 'light mode' :  'dark mode';
      
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
      updateThemeIcon();
    });
  }
}

function updateThemeIcon() {
  const themeToggle = document.getElementById('themeToggle');
  const currentTheme = document.documentElement.getAttribute('data-theme');
    
  if (themeToggle) {
    
    themeToggle.innerHTML = currentTheme === 'dark mode' 
      ? '<img src="../img/icons8-moon-48.png" alt="Dark Mode">'
:  '<img src="../img/icons8-sun.svg" alt="Light Mode">';
  }

}
 