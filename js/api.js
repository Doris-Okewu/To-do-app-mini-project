

const AUTH_BASE = 'https://x8ki-letl-twmt.n7.xano.io/api:ZuDtFQnv';
const TASK_BASE = 'https://x8ki-letl-twmt.n7.xano.io/api:P1c5LU3H';

function getAuthHeaders() {
  const token = sessionStorage.getItem('todo_token');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` })
  };
} 


export async function register({ name, email, password }) {
  const res = await fetch(`${AUTH_BASE}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Signup failed: ${res.status} - ${err}`);
  }
  
  const data = await res.json();
  
  
  if (data.authToken) {
    sessionStorage.setItem('todo_token', data.authToken);
  }
  
  return data;
}


export async function login({ email, password }) {
  const res = await fetch(`${AUTH_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Login failed: ${res.status} - ${err}`);
  }
  
  const data = await res.json();
  
  // Store token if provided
  if (data.authToken) {
    sessionStorage.setItem('todo_token', data.authToken);
  }
  
  return data;
}

// LOGOUT
export function logout() {
  sessionStorage.removeItem('todo_token');
  window.location.href = 'login.html';
}

// CHECK AUTHENTICATION
export function isAuthenticated() {
  return sessionStorage.getItem('todo_token') !== null;
}

// GET ALL TASKS
export async function getTodos() {
  const res = await fetch(`${TASK_BASE}/task`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error('Failed to load tasks');
  return res.json();
}


export async function createTodo(todo) {
  const res = await fetch(`${TASK_BASE}/task`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(todo)
  });
  if (!res.ok) throw new Error('Failed to create task');
  return res.json();
}




export async function updateTodoCompletion(taskId, isCompleted) {
  const res = await fetch(`${TASK_BASE}/task/${taskId}`, {
    method: 'PATCH', 
    headers: getAuthHeaders(),
    body: JSON.stringify({
      is_completed: isCompleted  
    })
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Failed to update completion: ${res.status} - ${err}`);
  }

  return res.json();
}


// DELETE TASK
export async function deleteTodo(taskId) {
  const res = await fetch(`${TASK_BASE}/task/${taskId}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Failed to delete task: ${res.status} - ${err}`);
  }
}


export async function updateTask(taskId, updates) {
  const res = await fetch(`${TASK_BASE}/task/${taskId}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(updates)
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Failed to update task: ${res.status} - ${err}`);
  }

  return res.json();
}