export function ProductCard(product) {
    // Formatear precio a moneda MXN
    const priceFormatted = new Intl.NumberFormat('es-MX', { 
        style: 'currency', 
        currency: 'MXN' 
    }).format(product.price);

    // Retorna string HTML
    return `
        <div class="product-card" data-id="${product.id}">
            <div class="product-img" style="background-image: url('${product.image}'); height: 120px; background-size: cover; background-position: center;"></div>
            <div class="product-info" style="padding: 10px;">
                <h4 style="margin: 0 0 5px 0;">${product.name}</h4>
                <p style="color: #666; font-size: 0.9em;">${product.category}</p>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px;">
                    <span style="font-weight: bold; color: #2c3e50;">${priceFormatted}</span>
                    <button class="btn-add" 
                        onclick="window.addToCartHandler(${product.id})"
                        style="background: #007bff; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer;">
                        + Agregar
                    </button>
                </div>
            </div>
        </div>
    `;
}