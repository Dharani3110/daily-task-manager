// all calls go to /api/... (nginx or the vite proxy forwards them to the backend)
const BASE = '/api/tasks';

async function request(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || 'Something went wrong');
  }
  return res.json();
}

export function getTasks() {
  return request(BASE);
}

export function addTask(task) {
  return request(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task),
  });
}

export function toggleTask(id) {
  return request(`${BASE}/${id}/toggle`, { method: 'PATCH' });
}

export function deleteTask(id) {
  return request(`${BASE}/${id}`, { method: 'DELETE' });
}
