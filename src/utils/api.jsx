
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';


const inflightRequests = new Map();

export async function api(endpoint, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const token = localStorage.getItem('token');
  const cacheKey = `${method}:${endpoint}:${token || ''}`;


  if (method === 'GET' && inflightRequests.has(cacheKey)) {
    return inflightRequests.get(cacheKey);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000); 

  const requestPromise = (async () => {
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      };

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
        signal: options.signal || controller.signal,
      });

      const text = await response.text();
      let data = null;

      if (text) {
        try {
          data = JSON.parse(text);
        } catch {
          data = { detail: text };
        }
      }

      if (!response.ok) {
        throw new Error(data?.detail || `Request failed with status ${response.status}`);
      }

      return data;
    } catch (err) {
      if (err.name === 'AbortError') {
        throw new Error('Request timed out. Check that the backend server is running.');
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
      inflightRequests.delete(cacheKey);
    }
  })();

  if (method === 'GET') {
    inflightRequests.set(cacheKey, requestPromise);
  }

  return requestPromise;
}