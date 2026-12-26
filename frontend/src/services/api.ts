
import axios from 'axios';

const api = axios.create({
    baseURL: 'https://localhost:5000',
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Attach the JWT to outgoing requests when one exists.
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
