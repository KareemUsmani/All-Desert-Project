
import axios from 'axios';

const DEFAULT_API_URL = 'https://all-desert-appliance-production-c8b594d4.up.railway.app/api'

const axiosInstance = axios.create({
    baseURL: (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/+$/, ''),
    headers: {
        'Content-Type': 'application/json'
    },
    withCredentials: true
});

// Request Interceptor
axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor
axiosInstance.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default axiosInstance;
