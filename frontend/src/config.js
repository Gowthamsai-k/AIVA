/**
 * AIVA Frontend Configuration
 * Centralized settings for API endpoints and environment variables.
 */

const isDevelopment = import.meta.env.MODE === 'development';

export const API_CONFIG = {
    // Primary API Base URL
    // Switch between local (127.0.0.1) and production URLs here
    BASE_URL: import.meta.env.VITE_API_URL || (isDevelopment ? 'http://127.0.0.1:5000' : window.location.origin),
    
    // API Version
    VERSION: '/v1',

    // Full URL helper
    get FULL_URL() {
        return `${this.BASE_URL}${this.VERSION}`;
    }
};

export default API_CONFIG;
