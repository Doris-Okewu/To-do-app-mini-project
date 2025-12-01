
import { getTodos, isAuthenticated } from './api.js';

let allTodos = [];
let currentTab = 'completed';

document.addEventListener('DOMContentLoaded', async () => {
  if (!isAuthenticated()) {
    window.location.href = 'login.html';
    return;
  }
  
  initializeTheme();
  initializeThemeToggle();
  initializeEventListeners();
  
  await loadHistory();
});

function initializeEventListeners() {
  const backButton = document.getElementById('backButton');
  const historyTabs = document.querySelectorAll('.history-tab');
  const themeToggle = document.getElementById('themeToggle');
  
  if (backButton) {
    backButton.addEventListener('click', () => {
      window.location.href = 'dashboard.html';
    });
  }
  
  historyTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      currentTab = tab.dataset.tab;
      historyTabs.forEach(tabItem => tabItem.classList.remove('active'));
      tab.classList.add('active');
      renderHistory();
    });
  });
  
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
    updateThemeIcon();
  }
}

async function loadHistory() {
  try {
    showLoading();
    allTodos = await getTodos();
    renderHistory();
  } catch (error) {
    showError('Failed to load task history');
  } finally {
    hideLoading();
  }
}

function renderHistory() {
  const completedTodos = allTodos.filter(todo => todo.is_completed);
  const overdueTodos = allTodos.filter(todo => {
    return todo.due_at && new Date(todo.due_at) < new Date() && !todo.is_completed;
  });
  
  updateTabCounts(completedTodos.length, overdueTodos.length);
  
  const historyList = document.getElementById('historyList');
  
  if (currentTab === 'completed') {
    renderCompletedTasks(historyList, completedTodos);
  } else {
    renderOverdueTasks(historyList, overdueTodos);
  }
}

function renderCompletedTasks(container, todos) {
  if (todos.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">✓</div>
        <p>No completed tasks yet</p>
      </div>
    `;
    return;
  }
  
  const sorted = [...todos].sort((firstTodo, secondTodo) => {
    const firstDate = firstTodo.completed_at || firstTodo.created_at;
    const secondDate = secondTodo.completed_at || secondTodo.created_at;
    return new Date(secondDate) - new Date(firstDate);
  });
  
  container.innerHTML = sorted.map(todo => `
    <div class="history-card fade-in">
      <div class="status-icon completed">✓</div>
      <div class="history-content">
        <div class="history-task-title">${escapeHtml(todo.title)}</div>
        ${todo.description ? `<div class="history-task-description">${escapeHtml(todo.description)}</div>` : ''}
      </div>
      <div class="history-card-date">${formatHistoryDate(todo.due_at || todo.created_at)}</div>
    </div>
  `).join('');
}

function renderOverdueTasks(container, todos) {
  if (todos.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon"><img src="../img/icons8-thumbs-up-48.png" alt="No overdue tasks"></div>
        <p>No overdue tasks!</p>
      </div>
    `;
    return;
  }
  
  const sorted = [...todos].sort((firstTodo, secondTodo) => new Date(firstTodo.due_at) - new Date(secondTodo.due_at));
  
  container.innerHTML = sorted.map(todo => `
    <div class="history-card fade-in">
      <div class="status-icon overdue">!</div>
      <div class="history-content">
        <div class="history-task-title">${escapeHtml(todo.title)}</div>
        ${todo.description ? `<div class="history-task-description">${escapeHtml(todo.description)}</div>` : ''}
        <div class="history-date overdue">Due: ${formatHistoryDate(todo.due_at)}</div>
      </div>
      <div class="history-card-date overdue">${formatHistoryDate(todo.due_at)}</div>
    </div>
  `).join('');
}

function updateTabCounts(completedCount, overdueCount) {
  const completedTab = document.querySelector('[data-tab="completed"] .tab-count');
  const overdueTab = document.querySelector('[data-tab="overdue"] .tab-count');
  
  if (completedTab) {
    completedTab.textContent = `(${completedCount})`;
  }
  
  if (overdueTab) {
    overdueTab.textContent = `(${overdueCount})`;
  }
}

function formatHistoryDate(dateString) {
  if (!dateString) return 'N/A';
  
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function showLoading() {
  const historyList = document.getElementById('historyList');
  historyList.innerHTML = `
    <div class="loading">
      <div class="spinner"></div>
      <p>Loading history...</p>
    </div>
  `;
}

function hideLoading() {
  const loading = document.querySelector('.loading');
  if (loading) {
    loading.remove();
  }
}

function showError(message) {
  const historyList = document.getElementById('historyList');
  historyList.innerHTML = `
    <div class="empty-state">
      <div class="empty-state-icon"><img src="../img/icons8-warning-48.png" alt="failed to load history"></div>
      <p>${escapeHtml(message)}</p>
    </div>
  `;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function initializeTheme() {
  const savedTheme = localStorage.getItem('theme') || 'dark mode';
  document.documentElement.setAttribute('data-theme', savedTheme);
}

function initializeThemeToggle() {
  updateThemeIcon();
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark mode' ? 'light mode' : 'dark mode';
  
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
  updateThemeIcon();
}



function updateThemeIcon() {
  const themeToggle = document.getElementById('themeToggle');
  const currentTheme = document.documentElement.getAttribute('data-theme');
    
  if (themeToggle) {
    
    themeToggle.innerHTML = currentTheme === 'dark mode' 
      ?  '<img src="../img/icons8-moon-48.png" alt="Dark Mode">'
: '<img src="../img/icons8-sun.svg" alt="Light Mode">';
  }

}
