import { request } from '../api.js';
import { state } from '../state.js';
import { ProductCard } from '../components/productCard.js';

let productsCache = []; // Guardamos los productos en memoria local de la vista

export async function renderPOS() {
    const app = document.getElementById('app');
    
    // 1. Estructura base (Layout de 2 columnas)
    app.innerHTML = `
        <div class="pos-layout" style="display: grid; grid-template-columns: 2fr 1fr; height: 100vh; gap: 20px; padding: 20px; background: #f4f6f9;">
            
            <div class="pos-products-container" style="background: white; padding: 20px; border-radius: 8px; overflow-y: auto;">
                <header style="display: flex; justify-content: space-between; margin-bottom: 20px;">
                    <h2>Productos</h2>
                    <input type="text" id="search-products" placeholder="Buscar..." style="padding: 8px; width: 200px;">
                </header>
                
                <div id="products-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 15px;">
                    <p>Cargando productos...</p>
                </div>
            </div>

            <div class="pos-cart-container" style="background: white; padding: 20px; border-radius: 8px; display: flex; flex-direction: column;">
                <h2>Ticket de Venta</h2>
                
                <div id="cart-items" style="flex-grow: 1; overflow-y: auto; margin: 15px 0; border-top: 1px solid #eee; border-bottom: 1px solid #eee;">
                    </div>

                <div class="cart-summary">
                    <div style="display: flex; justify-content: space-between; font-size: 1.2em; font-weight: bold; margin-bottom: 15px;">
                        <span>Total:</span>
                        <span id="cart-total">$0.00</span>
                    </div>
                    <button id="btn-checkout" style="width: 100%; padding: 15px; background: #28a745; color: white; border: none; font-size: 1.1em; cursor: pointer; border-radius: 5px;">
                        Cobrar
                    </button>
                    <button id="btn-clear" style="width: 100%; padding: 10px; background: #dc3545; color: white; border: none; margin-top: 10px; cursor: pointer; border-radius: 5px;">
                        Cancelar Venta
                    </button>
                </div>
            </div>
        </div>
    `;

    // 2. Cargar Productos
    try {
        const response = await request('products');
        productsCache = response; // Guardar en caché para el buscador
        renderProductGrid(productsCache);
    } catch (error) {
        document.getElementById('products-grid').innerHTML = `<p style="color:red">Error cargando productos: ${error.message}</p>`;
    }

    // 3. Renderizar Carrito Inicial
    renderCart();

    // 4. Suscribirse a cambios del estado (Para que el carrito se actualice solo)
    state.subscribe(() => {
        renderCart();
    });

    // 5. Configurar Eventos
    setupEventListeners();
}

// --- FUNCIONES AUXILIARES ---

function renderProductGrid(products) {
    const grid = document.getElementById('products-grid');
    if (products.length === 0) {
        grid.innerHTML = '<p>No se encontraron productos.</p>';
        return;
    }
    grid.innerHTML = products.map(p => ProductCard(p)).join('');
}

function renderCart() {
    const container = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total');
    
    // Si no existe el contenedor (cambio de vista), no hacer nada
    if (!container) return;

    if (state.cart.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999; margin-top: 20px;">Carrito vacío</p>';
        totalEl.innerText = '$0.00';
        return;
    }

    // Generar HTML del carrito
    container.innerHTML = state.cart.map(item => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #f0f0f0;">
            <div>
                <div style="font-weight: bold;">${item.name}</div>
                <div style="font-size: 0.85em; color: #666;">$${item.price} x ${item.quantity}</div>
            </div>
            <div style="display: flex; align-items: center; gap: 5px;">
                <button onclick="window.updateQty(${item.id}, -1)" style="padding: 2px 8px;">-</button>
                <span>${item.quantity}</span>
                <button onclick="window.updateQty(${item.id}, 1)" style="padding: 2px 8px;">+</button>
                <button onclick="window.removeItem(${item.id})" style="color: red; border: none; background: none; cursor: pointer; margin-left: 5px;">&times;</button>
            </div>
        </div>
    `).join('');

    // Actualizar Total
    const totalFormatted = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(state.getCartTotal());
    totalEl.innerText = totalFormatted;
}

function setupEventListeners() {
    // Buscador
    document.getElementById('search-products').addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = productsCache.filter(p => p.name.toLowerCase().includes(term));
        renderProductGrid(filtered);
    });

    // Botones globales del carrito
    document.getElementById('btn-clear').addEventListener('click', () => state.clearCart());
    document.getElementById('btn-checkout').addEventListener('click', () => {
        if (state.cart.length === 0) return alert('El carrito está vacío');
        alert(`Procesando pago por: $${state.getCartTotal()}`);
        // Aquí iría la lógica de enviar la venta al backend
    });

    // EXPONER FUNCIONES AL WINDOW (necesario para los onlick="" en el HTML string)
    // Esto es un "truco" común en Vanilla JS cuando no usas React/Vue
    window.addToCartHandler = (id) => {
        const product = productsCache.find(p => p.id === id);
        if (product) state.addToCart(product);
    };
    window.updateQty = (id, delta) => state.updateQuantity(id, delta);
    window.removeItem = (id) => state.removeFromCart(id);
}