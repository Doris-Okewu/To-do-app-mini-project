
import { getTodos, createTodo, updateTodoCompletion, deleteTodo, logout, isAuthenticated, updateTask} from './api.js';


let allTodos = [];
let currentFilter = 'all';
let editingTodoId = null;


let taskListElement;
let taskTitleInput;
let taskDescriptionInput;
let taskDueDateInput;
let addTaskForm;
let progressBarFill;
let progressCount;
let filterButtons;
let logoutButton;
let themeToggle;

document.addEventListener('DOMContentLoaded', async () => {
  
  if (!isAuthenticated()) {
    window.location.href = 'login.html';
    return;
  }
  
  initializeDOMElements();
  initializeTheme();
  initializeEventListeners();
  
  await loadTodos();
});


function initializeDOMElements() {
  taskListElement = document.getElementById('taskList');
  taskTitleInput = document.getElementById('taskTitle');
  taskDescriptionInput = document.getElementById('taskDescription');
  taskDueDateInput = document.getElementById('taskDueDate');
  addTaskForm = document.getElementById('addTaskForm');
  progressBarFill = document.getElementById('progressBarFill');
  progressCount = document.getElementById('progressCount');
  filterButtons = document.querySelectorAll('.filter-button');
  logoutButton = document.getElementById('logoutButton');
  themeToggle = document.getElementById('themeToggle');
}

function initializeEventListeners() {
  
  addTaskForm.addEventListener('submit', handleAddTask);
  
  
  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      currentFilter = button.dataset.filter;
      filterButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');
      renderTasks();
    });
  });
  
  
  if (logoutButton) {
    logoutButton.addEventListener('click', () => {
      logout();
    });
  }
  
  
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
    updateThemeIcon();
  }

  

   const historyButton = document.getElementById('historyButton');
   if (historyButton) {
   historyButton.addEventListener('click', () => {
      window.location.href = 'history.html';
    });
  }
}

async function loadTodos() {
  try {
    showLoading();
    allTodos = await getTodos();
    
    renderTasks();
    updateProgress();
  } catch (error) {
    showFeedback('Failed to load tasks. Please try again.', 'error');
  } finally {
    hideLoading();
  }
}

async function handleAddTask(event) {
  event.preventDefault();
  
  const title = taskTitleInput.value.trim();
  const description = taskDescriptionInput.value.trim();
  const dueDate = taskDueDateInput.value;
  
  if (!title) {
    showFeedback('Please enter a task title', 'error');
    return;
  }
  
  try {
    if (editingTodoId) {
    
      await updateTask(editingTodoId, {
        title: title,
        description: description || null,
        due_at: dueDate ? new Date(dueDate).toISOString() : null
      });

      const todoToUpdate = allTodos.find(todo => todo.id === editingTodoId);
      if (todoToUpdate) {
        todoToUpdate.title = title;
        todoToUpdate.description = description || null;
        todoToUpdate.due_at = dueDate ? new Date(dueDate).toISOString() : null;
      }

      editingTodoId = null;
      showFeedback('Task updated successfully!', 'success');
      
    } else {
      
      const newTodo = await createTodo({
        title: title,
        description: description || null,
        due_at: dueDate ? new Date(dueDate).toISOString() : null
      });
      
      allTodos.push(newTodo);
      showFeedback('Task added successfully!', 'success');
    }

    // Clear form in both cases
    taskTitleInput.value = '';
    taskDescriptionInput.value = '';
    taskDueDateInput.value = '';

    renderTasks();
    updateProgress();

    
    setTimeout(() => {
      const taskCards = document.querySelectorAll('.task-card');
      if (taskCards.length > 0) {
        taskCards[taskCards.length - 1].scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);

  } catch (error) {
    showFeedback('Failed to save task. Please try again.', 'error');
  }
}

function renderTasks() {
  const filteredTodos = getFilteredTodos();
  
  if (filteredTodos.length === 0) {
    taskListElement.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon"><img src="../img/empty.png" alt="No Task"></div>
        <p>${getEmptyStateMessage()}</p>
      </div>
    `;
    return;
  }
  
  taskListElement.innerHTML = filteredTodos.map(todo => createTaskCard(todo)).join('');
  
  
  filteredTodos.forEach(todo => {
    const taskCard = document.querySelector(`[data-task-id="${todo.id}"]`);
    if (taskCard) {
      setupTaskCardListeners(taskCard, todo);
    }
  });
}

function createTaskCard(todo) {
  const isOverdue = todo.due_at && new Date(todo.due_at) < new Date() && !todo.is_completed;
  const dueDateFormatted = todo.due_at ? formatDueDate(todo.due_at) : '';
  
  return `
    <div class="task-card ${todo.is_completed ? 'completed' : ''} fade-in" data-task-id="${todo.id}">
      <div class="custom-checkbox ${todo.is_completed ? 'checked' : ''}" data-task-id="${todo.id}"></div>
      <div class="task-content">
        <div class="task-title">${escapeHtml(todo.title)}</div>
        ${todo.description ? `<div class="task-description">${escapeHtml(todo.description)}</div>` : ''}
        ${todo.due_at ? `<div class="task-due-date ${isOverdue ? 'overdue' : ''}"> Due: ${dueDateFormatted}</div>` : ''}
      </div>
      <div class="task-actions">
        <img src="../img/edit-icon1.png" alt="Edit" class="action-icon edit-icon" data-task-id="${todo.id}">
        <img src="../img/delete-icon.png" alt="Delete" class="action-icon delete-icon" data-task-id="${todo.id}">
      </div>
    </div>
  `;
}

function setupTaskCardListeners(taskCard, todo) {
  const checkbox = taskCard.querySelector('.custom-checkbox');
  const editIcon = taskCard.querySelector('.edit-icon');
  const deleteIcon = taskCard.querySelector('.delete-icon');
  
  
checkbox.addEventListener('click', async () => {
  const newCompletedState = !todo.is_completed;

  
  todo.is_completed = newCompletedState;
  renderTasks();
  updateProgress();

  try {
    await updateTodoCompletion(todo.id, newCompletedState);
    showFeedback(
      newCompletedState ? 'Task completed!' : 'Task reopened',
      'success'
    );
  } catch (error) {
    
    todo.is_completed = !newCompletedState;
    renderTasks();
    updateProgress();
    showFeedback('Sync failed — try again', 'error');
  }
});
  
  // Edit task
  editIcon.addEventListener('click', () => {
    editTask(todo);
  });
  
  // Delete task
  deleteIcon.addEventListener('click', () => {
    showDeleteConfirmation(todo.id);
  });
}





function editTask(todo) {
  editingTodoId = todo.id;
  
  taskTitleInput.value = todo.title;
  taskDescriptionInput.value = todo.description || '';
  
  if (todo.due_at) {
    const date = new Date(todo.due_at);
    const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    taskDueDateInput.value = localDate.toISOString().slice(0, 16);
  } else {
    taskDueDateInput.value = '';
  }
  
  taskTitleInput.focus();
  taskTitleInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
  
  showFeedback('Editing task - modify and submit to save changes', 'success');
}

function showDeleteConfirmation(todoId) {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal">
      <h3>Delete Task</h3>
      <p>Are you sure you want to delete this task? This action cannot be undone.</p>
      <div class="modal-actions">
        <button class="modal-button cancel">Cancel</button>
        <button class="modal-button confirm">Delete</button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  const cancelButton = modal.querySelector('.cancel');
  const confirmButton = modal.querySelector('.confirm');
  
  cancelButton.addEventListener('click', () => {
    document.body.removeChild(modal);
  });
  
  confirmButton.addEventListener('click', async () => {
    document.body.removeChild(modal);
    await deleteTask(todoId);
  });
  
  // Close on overlay click
  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      document.body.removeChild(modal);
    }
  });
}

async function deleteTask(todoId) {
  try {
    await deleteTodo(todoId);
    allTodos = allTodos.filter(todo => todo.id !== todoId);
    
    renderTasks();
    updateProgress();
    
    showFeedback('Task deleted successfully', 'success');
  } catch (error) {
    showFeedback('Failed to delete task. Please try again.', 'error');
  }
}

function updateProgress() {
  const completedCount = allTodos.filter(todo => todo.is_completed).length;
  const totalCount = allTodos.length;
  const percentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
  
  progressBarFill.style.width = `${percentage}%`;
  progressCount.textContent = `${completedCount}/${totalCount} Completed`;
}

function getFilteredTodos() {
  switch (currentFilter) {
    case 'completed':
      return allTodos.filter(todo => todo.is_completed);
    case 'pending':
      return allTodos.filter(todo => !todo.is_completed);
    default:
      return allTodos;
  }
}

function getEmptyStateMessage() {
  switch (currentFilter) {
    case 'completed':
      return 'No completed tasks yet. Keep working!';
    case 'pending':
      return 'No pending tasks. Great job!';
    default:
      return 'No tasks yet. Add your first task to get started!';
  }
}




function formatDueDate(dateString) {
  if (!dateString) return '';

  const date = new Date(dateString);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const taskDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  const diffTime = taskDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  let dateLabel = '';
  if (diffDays === 0) {
    dateLabel = 'Today';
  } else if (diffDays === 1) {
    dateLabel = 'Tomorrow';
  } else if (diffDays === -1) {
    dateLabel = 'Yesterday';
  } else if (diffDays > 1 && diffDays <= 7) {
    dateLabel = date.toLocaleDateString('en-GB', { weekday: 'long' }); 
  } else {
    dateLabel = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); 
  }

  const timeLabel = date.toLocaleTimeString('en-GB', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }) 

  return `${dateLabel} by ${timeLabel}`;
}


function checkUpcomingReminders() {
  const now = new Date();
  const fifteenMinutesFromNow = new Date(now.getTime() + 15 * 60 * 1000);

  allTodos.forEach(todo => {
    if (!todo.is_completed && todo.due_at && !todo.notified) {
      const due = new Date(todo.due_at);
      if (due > now && due <= fifteenMinutesFromNow) {
        const minutesLeft = Math.ceil((due - now) / 60000);
showFeedback(`${minutesLeft} minute${minutesLeft > 1 ? 's' : ''} to "${todo.title}"!`, 'success');
        playLoudAlarm();

        // POPUP NOTIFICATION
        if (Notification.permission === "granted") {
          new Notification("Task Due Soon!", {
            body:  `"${todo.title}" is due in ${minutesLeft} minute${minutesLeft > 1 ? 's' : ''}!`,
            icon: "../img/clipboard_check.svg",
            tag: "task-reminder", // prevents duplicates
            requireInteraction: true
          });
        }
        todo.notified = true;
      }
    }
  });
}


setInterval(checkUpcomingReminders, 30000);
checkUpcomingReminders(); 

document.body.addEventListener('click', () => {
  if (Notification.permission === "default") {
    Notification.requestPermission();
  }
}, { once: true });



function playLoudAlarm() {
  
  const calmRing = 'https://cdn.pixabay.com/download/audio/2025/06/25/audio_ed7daa1ada.mp3?filename=ringtone-021-365652.mp3';

  const audio = new Audio(calmRing);
  audio.volume = 0.9;

  audio.play().catch(() => {
    
    let btn = document.getElementById('unlock-jingle-btn');
    if (btn) btn.remove();

    btn = document.createElement('button');
    btn.id = 'unlock-jingle-btn';
    btn.textContent = 'TAP TO SET ALERT SOUND';
    btn.style.cssText = 'position:fixed;top:20px;left:50%;transform:translate. translateX(-50%);z-index:99999;padding:18px 35px;font-size:20px;background:#10B981;color:white;border:none;border-radius:12px;cursor:pointer;font-weight:bold;';
    document.body.appendChild(btn);

    btn.onclick = () => {
      audio.play();
      btn.remove();
      showFeedback('Sweet reminder unlocked forever!', 'success');
    };

    showFeedback('Tap green button to unlock sound', 'success');
  });
}               




function showFeedback(message, type = 'success') {
  const existingFeedback = document.querySelector('.feedback-message');
  if (existingFeedback) {
    existingFeedback.remove();
  }
  
  const feedback = document.createElement('div');
  feedback.className = `feedback-message ${type}`;
  feedback.innerHTML = `<p>${escapeHtml(message)}</p>`;
  
  document.body.appendChild(feedback);
  
  setTimeout(() => {
    if (feedback.parentNode) {
      feedback.remove();
    }
  }, 4000);
}

function showLoading() {
  taskListElement.innerHTML = `
    <div class="loading">
      <div class="spinner"></div>
      <p>Loading your tasks...</p>
    </div>
  `;
}

function hideLoading() {
  const loading = taskListElement.querySelector('.loading');
  if (loading) {
    loading.remove();
  }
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