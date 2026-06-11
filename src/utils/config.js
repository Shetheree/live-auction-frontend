const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

function getWsUrl() {
  if (import.meta.env.VITE_WS_URL) {
    return import.meta.env.VITE_WS_URL;
  }
  return API_BASE_URL.replace(/\/api\/?$/, '') + '/ws';
}

export { API_BASE_URL, getWsUrl };
