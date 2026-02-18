import { state } from './state.js';
import { renderLogin } from './views/loginview.js';
import { renderPOS } from './views/posview.js';

// import { renderDashboard } from './views/dashboardView.js'; // (La crearemos pronto)

// Mapeo de rutas a funciones de renderizado
const routes = {
    '/': { view: renderLogin, public: true },
    '/login': { view: renderLogin, public: true },
    '/dashboard': { 
        view: () => document.getElementById('app').innerHTML = '<h1>Dashboard (En construcción)</h1>', 
        public: false 
    },
    '/pos': { view: renderPOS, public: false } // Actualizar placeholder por la función real
};

export const Router = {
    init() {
        // Escuchar cambios en la URL (cuando cambia el #)
        window.addEventListener('hashchange', () => this.handleRoute());
        
        // Manejar la ruta inicial al cargar la página
        this.handleRoute();
    },

    handleRoute() {
        let path = window.location.hash.slice(1) || '/';
        
        // Normalizar ruta (quitar slash final si existe)
        if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);

        const route = routes[path] || routes['/'];

        // 🔒 PROTECCIÓN DE RUTAS (Tu responsabilidad de lógica de cliente)
        // Si la ruta NO es pública y el usuario NO está logueado -> Mandar al Login
        if (!route.public && !state.isAuthenticated) {
            console.warn('[Router] Intento de acceso no autorizado. Redirigiendo...');
            window.location.hash = '#/login';
            return;
        }

        // Si el usuario YA está logueado y quiere ir al Login -> Mandar al Dashboard
        if (route.public && state.isAuthenticated && path === '/login') {
            window.location.hash = '#/dashboard';
            return;
        }

        // Renderizar la vista correspondiente
        console.log(`[Router] Navegando a: ${path}`);
        route.view(); 
    }
};