/**
 * state.js
 * Single Source of Truth con esteroides (Pub/Sub pattern simple).
 */

const initialState = {
    user: null,
    isAuthenticated: false,
    token: null,
    cart: [] // <--- Nuevo: Array para el carrito
};

// Recuperar sesión
const savedSession = localStorage.getItem('nearbuy_session');
const startState = savedSession ? JSON.parse(savedSession) : initialState;

// Sistema de suscripción (Observers)
const listeners = [];

export const state = {
    ...startState,

    // --- SISTEMA DE OBSERVADORES (Reactividad) ---
    subscribe(listener) {
        listeners.push(listener);
    },

    notify() {
        listeners.forEach(listener => listener(this));
        this.persist();
    },

    // --- AUTH ---
    setUser(user, token) {
        this.user = user;
        this.token = token;
        this.isAuthenticated = !!user;
        this.notify();
    },

    logout() {
        this.user = null;
        this.token = null;
        this.isAuthenticated = false;
        this.cart = [];
        localStorage.removeItem('nearbuy_session');
        this.notify();
    },

    // --- LOGICA DEL POS (Carrito) ---
    addToCart(product) {
        const existingItem = this.cart.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity++;
        } else {
            this.cart.push({ ...product, quantity: 1 });
        }
        this.notify(); // ¡Avisa a la vista que se actualice!
    },

    removeFromCart(productId) {
        this.cart = this.cart.filter(item => item.id !== productId);
        this.notify();
    },

    updateQuantity(productId, change) {
        const item = this.cart.find(item => item.id === productId);
        if (item) {
            item.quantity += change;
            // Si baja a 0, lo eliminamos
            if (item.quantity <= 0) {
                this.removeFromCart(productId);
            } else {
                this.notify();
            }
        }
    },

    clearCart() {
        this.cart = [];
        this.notify();
    },

    // Getters útiles
    getCartTotal() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    },

    getCartCount() {
        return this.cart.reduce((count, item) => count + item.quantity, 0);
    },

    persist() {
        localStorage.setItem('nearbuy_session', JSON.stringify({
            user: this.user,
            token: this.token,
            isAuthenticated: this.isAuthenticated,
            cart: this.cart // Guardamos el carrito también
        }));
    }
};