import { request } from './api.js';
import { state } from './state.js';

export const AuthService = {
    
    async login(email, password) {
        try {
            // 1. Llamada a la API (Real o Mock)
            const data = await request('login', 'POST', { email, password });
            
            // 2. Actualizar estado global
            state.setUser(data.user, data.token);
            
            return { success: true };
        } catch (error) {
            return { success: false, message: error.message };
        }
    },

    async register(userData) {
        try {
            const data = await request('register', 'POST', userData);
            // Opcional: Auto-login tras registro
            return { success: true };
        } catch (error) {
            return { success: false, message: error.message };
        }
    },

    logout() {
        state.logout();
        window.location.hash = '#/login'; // Redirección simple
    }
};