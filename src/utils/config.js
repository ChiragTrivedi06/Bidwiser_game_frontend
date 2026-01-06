/**
 * Configuration utility for Bidwiser frontend
 */

export const config = {
    // WebSocket configuration
    wsUrl: import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws/game/bidwiser/',

    // API configuration
    apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',

    // Development mode
    isDev: import.meta.env.VITE_DEV_MODE === 'true' || import.meta.env.DEV,

    // Game configuration
    game: {
        totalRounds: 13,
        cardRange: [1, 13],
        reconnectAttempts: 5,
        reconnectDelay: 1000, // ms
    },

    // UI configuration
    ui: {
        notificationDuration: 3000, // ms
        resultDisplayDuration: 3000, // ms
        confettiDuration: 5000, // ms
    }
};

/**
 * Get authentication token from localStorage
 */
export const getAuthToken = () => {
    return localStorage.getItem('auth_token');
};

/**
 * Get current user ID from localStorage
 */
export const getUserId = () => {
    return localStorage.getItem('user_id');
};

/**
 * Set authentication token in localStorage
 */
export const setAuthToken = (token) => {
    localStorage.setItem('auth_token', token);
};

/**
 * Set user ID in localStorage
 */
export const setUserId = (userId) => {
    localStorage.setItem('user_id', userId);
};

/**
 * Clear authentication data
 */
export const clearAuth = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_id');
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = () => {
    return !!getAuthToken() && !!getUserId();
};

export default config;
