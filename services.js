import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from './constants';

// Storage keys
const TOKEN_KEY = '@auth_token';
const USER_KEY = '@user_data';

// Authentication Service
export const AuthService = {
    // Login
    async login(username, password) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Login failed');
            }

            // Store token and user data
            await AsyncStorage.setItem(TOKEN_KEY, data.token);
            await AsyncStorage.setItem(USER_KEY, JSON.stringify({
                username: data.username,
                email: data.email,
                role: data.role,
            }));

            return data;
        } catch (error) {
            throw error;
        }
    },

    // Register
    async register(username, email, password) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Registration failed');
            }

            // Store token and user data
            await AsyncStorage.setItem(TOKEN_KEY, data.token);
            await AsyncStorage.setItem(USER_KEY, JSON.stringify({
                username: data.username,
                email: data.email,
                role: data.role,
            }));

            return data;
        } catch (error) {
            throw error;
        }
    },

    // Logout
    async logout() {
        await AsyncStorage.removeItem(TOKEN_KEY);
        await AsyncStorage.removeItem(USER_KEY);
    },

    // Get Token
    async getToken() {
        return await AsyncStorage.getItem(TOKEN_KEY);
    },

    // Get User Data
    async getUserData() {
        const userData = await AsyncStorage.getItem(USER_KEY);
        return userData ? JSON.parse(userData) : null;
    },

    // Check if logged in
    async isLoggedIn() {
        const token = await this.getToken();
        return token !== null;
    },
};

// Notification Service
export const NotificationService = {
    async getAll() {
        try {
            const response = await fetch(`${API_BASE_URL}/notifications`);
            const data = await response.json();
            return data;
        } catch (error) {
            throw error;
        }
    },

    // Create notification (Admin only)
    async create(title, message, type) {
        try {
            const token = await AuthService.getToken();
            const response = await fetch(`${API_BASE_URL}/notifications`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ title, message, type }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to create notification');
            }

            return data;
        } catch (error) {
            throw error;
        }
    },

    // Update notification (Admin only)
    async update(id, title, message, type) {
        try {
            const token = await AuthService.getToken();
            const response = await fetch(`${API_BASE_URL}/notifications/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ title, message, type }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to update notification');
            }

            return data;
        } catch (error) {
            throw error;
        }
    },

    // Delete notification (Admin only)
    async delete(id) {
        try {
            const token = await AuthService.getToken();
            const response = await fetch(`${API_BASE_URL}/notifications/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to delete notification');
            }

            return true;
        } catch (error) {
            throw error;
        }
    },
};
