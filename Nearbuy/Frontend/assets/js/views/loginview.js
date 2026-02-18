import { AuthService } from '../auth.js';

export function renderLogin() {
    const app = document.getElementById('app');
    
    // HTML del componente
    app.innerHTML = `
        <div class="login-container">
            <h2>Bienvenido a NearBuy</h2>
            <form id="loginForm">
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" id="email" required placeholder="admin@nearbuy.com">
                </div>
                <div class="form-group">
                    <label>Contraseña</label>
                    <input type="password" id="password" required placeholder="******">
                </div>
                <button type="submit" id="btn-login">Ingresar</button>
                <p id="error-msg" style="color: red; display: none;"></p>
            </form>
        </div>
    `;

    // Lógica del evento (Hydration)
    const form = document.getElementById('loginForm');
    const errorMsg = document.getElementById('error-msg');
    const btn = document.getElementById('btn-login');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Feedback visual de carga
        const originalText = btn.innerText;
        btn.innerText = 'Cargando...';
        btn.disabled = true;
        errorMsg.style.display = 'none';

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        const result = await AuthService.login(email, password);

        if (result.success) {
            // Redirección exitosa (asumiendo que tienes un router básico)
            window.location.hash = '#/dashboard'; 
        } else {
            errorMsg.innerText = result.message;
            errorMsg.style.display = 'block';
            btn.innerText = originalText;
            btn.disabled = false;
        }
    });
}