import axios from 'axios';

import API_CONFIG from '../config';

const api = axios.create({
    baseURL: API_CONFIG.FULL_URL,
});

// Interceptor to add auth token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const auth = {
    login: (email, password) => api.post('/login', { email, password }),
    signup: (data) => api.post('/signup', data),
};

export const portal = {
    getUsage: (apiKeyId = 'all') => api.get(`/portal/usage?apiKeyId=${apiKeyId}`),
    getAPIKeys: () => api.get('/portal/api-keys'),
    createAPIKey: (targetPlan, name) => api.post('/portal/api-keys', { targetPlan, name }),
    revokeAPIKey: (id) => api.delete(`/portal/api-keys/${id}`),
};

export default api;
