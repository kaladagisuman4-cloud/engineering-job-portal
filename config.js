const API_BASE = 'http://localhost:5000/api';

let allJobs = [];

async function apiFetch(endpoint, options = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

async function loadJobs() {
  allJobs = await apiFetch('/jobs');
  return allJobs;
}
