
import axios from 'axios';

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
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

        if (error.response) {
            console.log('API Error:', error.response.data);

            console.log('Status Code:', error.response.status);
        } 
        else if (error.request) {
            console.log('Server is not responding');
        } 
        else {
            console.log('Error:', error.message);
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;
