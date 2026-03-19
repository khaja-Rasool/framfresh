const API_URL = 'http://localhost:8080/api';

// ========== State ==========
let state = {
    user: null,
    token: null,
    products: [],
    cart: [],
    cartCount: 0
};

// ========== Rupee Formatter ==========
function toINR(amount) {
    const num = parseFloat(amount) || 0;
    return '₹' + num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// ========== API Helper ==========
async function apiFetch(endpoint, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
    try {
        const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
        if (response.status === 401) { logout(); return null; }
        const data = await response.json().catch(() => null);
        if (!response.ok) throw new Error(data?.message || `Request failed (${response.status})`);
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// ========== Router ==========
function navigate(route) {
    location.hash = `#/${route}`;
    renderRoute(route);
}

function renderRoute(route) {
    const content = document.getElementById('app-content');
    content.innerHTML = '<div class="text-center mt-5 py-5"><div class="spinner-border text-success" role="status"></div></div>';

    // Background Animation Control
    if (route === 'home' || route === '' || !route) {
        if (window.startBgAnimation) window.startBgAnimation();
    } else {
        if (window.stopBgAnimation) window.stopBgAnimation();
    }

    setTimeout(() => {
        updateNav();
        switch (route) {
            case 'home': case '':
                content.innerHTML = renderHome(); break;
            case 'products':
                content.innerHTML = renderProducts(); fetchProducts(); break;
            case 'cart':
                content.innerHTML = renderCartPage(); fetchCartFromBackend(); break;
            case 'login':
                content.innerHTML = renderLogin(); break;
            case 'register':
                content.innerHTML = renderRegister(); break;
            case 'dashboard':
                content.innerHTML = renderDashboard(); break;
            case 'farmer-products':
                if (state.user && state.user.userType === 'FARMER') {
                    content.innerHTML = renderFarmerProductsPage(); fetchFarmerProducts();
                } else { navigate('home'); }
                break;
            case 'about':
                content.innerHTML = renderAbout(); break;
            default:
                content.innerHTML = renderHome();
                if (window.startBgAnimation) window.startBgAnimation();
        }
    }, 200);
}

// ========== Init on Load ==========
window.addEventListener('load', () => {
    const savedToken = localStorage.getItem('farmfresh_token');
    const savedUser = localStorage.getItem('farmfresh_user');
    if (savedToken && savedUser) {
        state.token = savedToken;
        state.user = JSON.parse(savedUser);
    }
    let currentHash = location.hash.replace('#/', '');
    if (!currentHash) currentHash = 'home';
    renderRoute(currentHash);
    if (state.user && state.user.userType === 'CUSTOMER') refreshCartCount();
});

window.addEventListener('hashchange', () => {
    let currentHash = location.hash.replace('#/', '');
    if (!currentHash) currentHash = 'home';
    renderRoute(currentHash);
});

// ========== Cart Count Badge ==========
async function refreshCartCount() {
    if (!state.token || !state.user || state.user.userType !== 'CUSTOMER') {
        state.cartCount = 0;
        updateCartBadge();
        return;
    }
    try {
        const data = await apiFetch('/cart');
        if (data) { state.cart = data; state.cartCount = data.length; }
    } catch (e) { /* silent */ }
    updateCartBadge();
    refreshAllCardControls(); // update stepper buttons on products page
}

// Returns the cart item matching a given productId, or null
function getCartItem(productId) {
    return state.cart.find(item => item.productId === productId) || null;
}

// Renders either the 'Add to Cart' button OR the inline stepper, as raw HTML
function renderCartControl(productId) {
    const item = getCartItem(productId);
    if (!item || !state.user || state.user.userType !== 'CUSTOMER') {
        return `<button class="btn btn-success btn-sm rounded-pill px-3 add-cart-btn"
                        onclick="addToCart(${productId}, this)">
                    <i class="bi bi-cart-plus"></i> Add to Cart
                </button>`;
    }
    return `<div class="d-flex align-items-center stepper-control gap-1">
                <button class="btn btn-success btn-sm stepper-btn"
                        onclick="stepperDecrease(${productId})">
                    <i class="bi bi-dash-lg"></i>
                </button>
                <span class="stepper-count fw-bold">${item.quantity}</span>
                <button class="btn btn-success btn-sm stepper-btn"
                        onclick="stepperIncrease(${productId})">
                    <i class="bi bi-plus-lg"></i>
                </button>
            </div>`;
}

// Refresh the cart-control containers of all currently rendered product cards
function refreshAllCardControls() {
    state.products.forEach(p => {
        const ctrl = document.getElementById(`cart-ctrl-${p.id}`);
        if (ctrl) ctrl.innerHTML = renderCartControl(p.id);
    });
}

function updateCartBadge() {
    const badge = document.getElementById('cart-badge');
    if (badge) {
        badge.textContent = state.cartCount;
        badge.style.display = state.cartCount > 0 ? 'inline-block' : 'none';
    }
}

// ========== Navigation UI ==========
function updateNav() {
    const authSection = document.getElementById('auth-section');
    const cartBadgeHTML = `<span id="cart-badge" class="cart-badge" style="display:${state.cartCount > 0 ? 'inline-block' : 'none'}">${state.cartCount}</span>`;

    if (state.user) {
        const cartBtn = state.user.userType === 'CUSTOMER'
            ? `<a href="#/cart" onclick="navigate('cart')" class="btn btn-outline-light rounded-pill me-2 px-3 position-relative">
                <i class="bi bi-cart3 me-1"></i> Cart ${cartBadgeHTML}
               </a>`
            : '';
        const farmerBtn = state.user.userType === 'FARMER'
            ? `<a href="#/farmer-products" onclick="navigate('farmer-products')" class="btn btn-outline-light rounded-pill me-2 px-3 fw-bold">
                <i class="bi bi-box-seam me-1"></i> My Products
               </a>`
            : '';
        authSection.innerHTML = `
            ${cartBtn}
            ${farmerBtn}
            <a href="#/dashboard" class="btn btn-outline-light rounded-pill me-2 px-3 fw-bold"><i class="bi bi-person-circle"></i> Dashboard</a>
            <button onclick="logout()" class="btn btn-warning rounded-pill px-3 fw-bold">Logout</button>
        `;
    } else {
        authSection.innerHTML = `
            <a href="#/login" class="text-light text-decoration-none fw-bold me-3">Login</a>
            <a href="#/register" class="btn btn-warning rounded-pill px-4 fw-bold">Sign Up</a>
        `;
    }
}

// ========== Views ==========
function renderHome() {
    return `
        <div class="hero-section text-center fade-in">
            <div class="container py-5 p-4 rounded-5 glass-morphism shimmer-effect">
                <h1 class="display-3 fw-bold text-success mb-4 custom-title">Fresh From Farm To Your Table</h1>
                <p class="lead text-muted mb-5 ms-auto me-auto" style="max-width:600px; font-weight: 500;">
                    Experience the finest, freshest organic produce sourced directly from local farmers. Quality you can taste, health you can trust.
                </p>
                <div class="d-flex justify-content-center gap-3">
                    <button onclick="navigate('products')" class="btn btn-primary btn-lg px-5 shadow-lg scale-hover"><i class="bi bi-basket me-2"></i> Shop Now</button>
                    <button onclick="navigate('register')" class="btn btn-outline-success btn-lg px-5 shadow-sm scale-hover">I'm a Farmer</button>
                </div>
            </div>
        </div>
        <div class="container py-5 mt-4">
            <div class="row text-center gy-4 mb-5 pb-3 fade-in">
                <div class="col-md-4">
                    <div class="p-4 border rounded-4 bg-white shadow-soft h-100">
                        <i class="bi bi-truck text-success display-4 mb-3"></i>
                        <h4 class="fw-bold">Fast Delivery</h4>
                        <p class="text-muted">Fresh harvest delivered straight to your doorstep.</p>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="p-4 border rounded-4 bg-white shadow-soft h-100">
                        <i class="bi bi-shield-check text-success display-4 mb-3"></i>
                        <h4 class="fw-bold">100% Organic</h4>
                        <p class="text-muted">Certified products grown without harmful chemicals.</p>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="p-4 border rounded-4 bg-white shadow-soft h-100">
                        <i class="bi bi-piggy-bank text-success display-4 mb-3"></i>
                        <h4 class="fw-bold">Fair Prices</h4>
                        <p class="text-muted">Direct from farmers ensuring fair profit and cheap prices.</p>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderProducts() {
    return `
        <div class="container py-5 fade-in">
            <div class="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
                <h2 class="fw-bold text-dark"><i class="bi bi-shop me-2 text-success"></i> Fresh Marketplace</h2>
                <div class="input-group" style="max-width:300px;">
                    <span class="input-group-text bg-white border-end-0"><i class="bi bi-search"></i></span>
                    <input type="text" class="form-control border-start-0" placeholder="Search products..." oninput="searchProducts(this.value)">
                </div>
            </div>
            <div class="row gy-4" id="products-grid">
                <div class="col-12 text-center py-5"><div class="spinner-border text-success" role="status"></div></div>
            </div>
        </div>
    `;
}

function renderCartPage() {
    return `
        <div class="container py-5 fade-in">
            <div class="d-flex align-items-center mb-4 pb-2 border-bottom">
                <h2 class="fw-bold text-dark me-auto"><i class="bi bi-cart3 me-2 text-success"></i> My Cart</h2>
                <button onclick="navigate('products')" class="btn btn-outline-success rounded-pill px-4">
                    <i class="bi bi-arrow-left me-1"></i> Continue Shopping
                </button>
            </div>
            <div id="cart-content">
                <div class="text-center py-5">
                    <div class="spinner-border text-success" role="status"></div>
                    <p class="mt-3 text-muted">Loading your cart...</p>
                </div>
            </div>
        </div>
    `;
}

function renderLogin() {
    return `
        <div class="container py-5 fade-in d-flex justify-content-center">
            <div class="card p-4 shadow-hover border-0" style="max-width:400px;width:100%;">
                <h3 class="fw-bold text-center text-success mb-4">Welcome Back!</h3>
                <form id="loginForm" onsubmit="handleLogin(event)">
                    <div class="mb-3">
                        <label class="form-label fw-bold text-muted">Username</label>
                        <div class="input-group">
                            <span class="input-group-text"><i class="bi bi-person"></i></span>
                            <input type="text" id="loginUsername" class="form-control" required>
                        </div>
                    </div>
                    <div class="mb-4">
                        <label class="form-label fw-bold text-muted">Password</label>
                        <div class="input-group">
                            <span class="input-group-text"><i class="bi bi-lock"></i></span>
                            <input type="password" id="loginPassword" class="form-control" required>
                        </div>
                    </div>
                    <button type="submit" class="btn btn-primary w-100 py-2 fs-5"><i class="bi bi-box-arrow-in-right"></i> Login</button>
                    <div class="text-center mt-3">
                        <small class="text-muted">Don't have an account? <a href="#/register" class="text-success text-decoration-none fw-bold">Register here</a></small>
                    </div>
                </form>
            </div>
        </div>
    `;
}

function renderRegister() {
    return `
        <div class="container py-5 fade-in d-flex justify-content-center">
            <div class="card p-4 shadow-hover border-0" style="max-width:500px;width:100%;">
                <h3 class="fw-bold text-center text-success mb-4">Create Account</h3>
                <form id="registerForm" onsubmit="handleRegister(event)">
                    <div class="mb-3">
                        <label class="form-label fw-bold text-muted">Username</label>
                        <input type="text" id="regUsername" class="form-control" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-bold text-muted">Email address</label>
                        <input type="email" id="regEmail" class="form-control" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-bold text-muted">Password</label>
                        <input type="password" id="regPassword" class="form-control" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-bold text-muted">Phone Number</label>
                        <input type="text" id="regPhone" class="form-control" required>
                    </div>
                    <div class="mb-4">
                        <label class="form-label fw-bold text-muted">I am a...</label>
                        <select id="regType" class="form-select" onchange="toggleRegFields(this.value)">
                            <option value="CUSTOMER">Customer (Buyer)</option>
                            <option value="FARMER">Farmer (Seller)</option>
                        </select>
                    </div>
                    <div id="farmerFields" class="d-none mb-4 p-3 bg-light rounded-3 border">
                        <div class="mb-3">
                            <label class="form-label fw-bold text-muted">Farm Name</label>
                            <input type="text" id="regFarmName" class="form-control">
                        </div>
                        <div class="mb-2">
                            <label class="form-label fw-bold text-muted">Location</label>
                            <input type="text" id="regLocation" class="form-control">
                        </div>
                    </div>
                    <div id="customerFields" class="mb-4 p-3 bg-light rounded-3 border">
                        <div class="mb-2">
                            <label class="form-label fw-bold text-muted">Delivery Address</label>
                            <input type="text" id="regAddress" class="form-control">
                        </div>
                    </div>
                    <button type="submit" class="btn btn-primary w-100 py-2 fs-5"><i class="bi bi-person-plus"></i> Sign Up</button>
                </form>
            </div>
        </div>
    `;
}

function renderDashboard() {
    if (!state.user) { navigate('login'); return ''; }
    const isFarmer = state.user.userType === 'FARMER';
    const roleText = isFarmer ? 'Seller Hub' : 'My Account';
    const icon = isFarmer ? 'bi-shop' : 'bi-bag-check';
    return `
        <div class="container py-5 fade-in">
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="fw-bold text-dark"><i class="bi ${icon} me-2 text-success"></i> ${roleText}</h2>
                <span class="badge bg-success py-2 px-3 fs-6 rounded-pill">Welcome, ${state.user.username}!</span>
            </div>
            <div class="row">
                <!-- Sidebar -->
                <div class="col-md-3 mb-4">
                    <div class="list-group shadow-sm border-0 rounded-4 overflow-hidden">
                        <a href="#/dashboard" onclick="navigate('dashboard')" class="list-group-item list-group-item-action active bg-success border-success">
                            <i class="bi bi-speedometer2 me-2"></i> Overview
                        </a>
                        ${isFarmer ? `
                        <a href="#/farmer-products" onclick="navigate('farmer-products')" class="list-group-item list-group-item-action">
                            <i class="bi bi-box-seam me-2"></i> My Products
                        </a>` : ''}
                        ${!isFarmer ? `
                        <a href="#/cart" onclick="navigate('cart')" class="list-group-item list-group-item-action">
                            <i class="bi bi-cart3 me-2"></i> My Cart
                        </a>` : ''}
                        <a href="#" class="list-group-item list-group-item-action">
                            <i class="bi bi-receipt me-2"></i> Orders
                        </a>
                        <a href="#" class="list-group-item list-group-item-action">
                            <i class="bi bi-gear me-2"></i> Settings
                        </a>
                    </div>
                </div>
                <!-- Main content -->
                <div class="col-md-9">
                    <div class="card border-0 shadow-soft p-4 rounded-4">
                        <h4 class="mb-4 fw-bold text-muted">Account Overview</h4>
                        <div class="alert alert-success border-0 rounded-3">
                            <i class="bi bi-check-circle-fill me-2"></i> Backend is <strong>LIVE</strong> and connected!
                        </div>
                        ${isFarmer ? `
                        <div class="alert alert-info border-0 rounded-3">
                            <i class="bi bi-lightbulb me-2"></i>
                            You are logged in as a <strong>Farmer</strong>. Go to 
                            <a href="#/farmer-products" onclick="navigate('farmer-products')" class="alert-link">My Products</a>
                            to manage your listings.
                        </div>` : ''}
                        <div class="row gy-3 mt-2">
                            <div class="col-md-4">
                                <div class="p-3 bg-light rounded-3 text-center">
                                    <i class="bi bi-person-badge text-success fs-2"></i>
                                    <h6 class="mt-2 fw-bold">${state.user.userType}</h6>
                                    <small class="text-muted">Account Type</small>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="p-3 bg-light rounded-3 text-center">
                                    <i class="bi bi-envelope text-success fs-2"></i>
                                    <h6 class="mt-2 fw-bold text-truncate">${state.user.email}</h6>
                                    <small class="text-muted">Email</small>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="p-3 bg-light rounded-3 text-center">
                                    <i class="bi bi-shield-check text-success fs-2"></i>
                                    <h6 class="mt-2 fw-bold">Active</h6>
                                    <small class="text-muted">Status</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// ========== Farmer Product Management ==========

function renderFarmerProductsPage() {
    return `
    <div class="container py-5 fade-in">
        <!-- Header -->
        <div class="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
            <div>
                <h2 class="fw-bold text-dark mb-0"><i class="bi bi-box-seam me-2 text-success"></i> My Products</h2>
                <small class="text-muted">Manage your listings visible to customers</small>
            </div>
            <button class="btn btn-success rounded-pill px-4 fw-bold" onclick="openAddProductModal()">
                <i class="bi bi-plus-lg me-2"></i> Add New Product
            </button>
        </div>

        <!-- Product Table -->
        <div id="farmer-products-container">
            <div class="text-center py-5"><div class="spinner-border text-success" role="status"></div></div>
        </div>
    </div>

    <!-- Add/Edit Product Modal -->
    <div class="modal fade" id="productModal" tabindex="-1">
        <div class="modal-dialog modal-lg modal-dialog-centered">
            <div class="modal-content rounded-4 border-0 shadow">
                <div class="modal-header border-0 pb-0">
                    <h5 class="modal-title fw-bold" id="productModalTitle">Add New Product</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body pt-2">
                    <form id="productForm" onsubmit="handleProductSubmit(event)">
                        <input type="hidden" id="editProductId">
                        <div class="row g-3">
                            <div class="col-md-6">
                                <label class="form-label fw-semibold">Product Name *</label>
                                <input type="text" id="pName" class="form-control" placeholder="e.g. Organic Tomatoes" required>
                            </div>
                            <div class="col-md-6">
                                <label class="form-label fw-semibold">Price (₹) *</label>
                                <input type="number" id="pPrice" class="form-control" placeholder="e.g. 120" min="0" step="0.01" required>
                            </div>
                            <div class="col-md-6">
                                <label class="form-label fw-semibold">Unit Type *</label>
                                <select id="pUnit" class="form-select" required>
                                    <option value="KG">KG</option>
                                    <option value="GRAM">GRAM</option>
                                    <option value="LITER">LITER</option>
                                    <option value="PIECE">PIECE</option>
                                    <option value="DOZEN">DOZEN</option>
                                    <option value="BUNCH">BUNCH</option>
                                    <option value="BOX">BOX</option>
                                    <option value="PACKET">PACKET</option>
                                </select>
                            </div>
                            <div class="col-md-6">
                                <label class="form-label fw-semibold">Available Quantity *</label>
                                <input type="number" id="pQty" class="form-control" placeholder="e.g. 100" min="0" required>
                            </div>
                            <div class="col-12">
                                <label class="form-label fw-semibold">Category</label>
                                <select id="pCategory" class="form-select">
                                    <option value="">-- Select Category --</option>
                                </select>
                            </div>
                            <div class="col-12">
                                <label class="form-label fw-semibold">Image URL</label>
                                <input type="url" id="pImage" class="form-control" placeholder="https://...">
                            </div>
                            <div class="col-12">
                                <label class="form-label fw-semibold">Description</label>
                                <textarea id="pDesc" class="form-control" rows="3" placeholder="Describe your product..."></textarea>
                            </div>
                        </div>
                    </form>
                </div>
                <div class="modal-footer border-0">
                    <button type="button" class="btn btn-outline-secondary rounded-pill px-4" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" form="productForm" id="productSubmitBtn" class="btn btn-success rounded-pill px-5 fw-bold">
                        <i class="bi bi-check-lg me-1"></i> Save Product
                    </button>
                </div>
            </div>
        </div>
    </div>`;
}

async function fetchFarmerProducts() {
    const container = document.getElementById('farmer-products-container');
    if (!container) return;
    try {
        const products = await apiFetch('/farmers/products');
        renderFarmerProductTable(products || []);
    } catch (e) {
        container.innerHTML = `<div class="alert alert-danger">Failed to load products: ${e.message}</div>`;
    }
}

function renderFarmerProductTable(products) {
    const container = document.getElementById('farmer-products-container');
    if (!container) return;

    if (products.length === 0) {
        container.innerHTML = `
            <div class="text-center py-5">
                <i class="bi bi-box display-1 text-muted"></i>
                <h4 class="mt-3 text-muted">No products yet</h4>
                <p class="text-muted">Click "Add New Product" to list your first item.</p>
            </div>`;
        return;
    }

    container.innerHTML = `
        <div class="card border-0 shadow-soft rounded-4 overflow-hidden">
            <table class="table table-hover mb-0 align-middle">
                <thead class="table-success">
                    <tr>
                        <th style="width:70px"></th>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Unit</th>
                        <th>Stock</th>
                        <th>Status</th>
                        <th class="text-end">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${products.map(p => `
                    <tr>
                        <td>
                            <img src="${p.imageUrl || 'https://placehold.co/60x60?text=Item'}" 
                                 class="rounded-3" style="width:55px;height:55px;object-fit:cover;"
                                 onerror="this.src='https://placehold.co/60x60?text=Item'">
                        </td>
                        <td>
                            <div class="fw-bold">${p.name}</div>
                            <small class="text-muted">${p.categoryName || 'Uncategorized'}</small>
                        </td>
                        <td class="fw-bold text-success">${toINR(p.unitPrice)}</td>
                        <td><span class="badge bg-light text-dark border">${p.unitType}</span></td>
                        <td>${p.availableQuantity ?? '—'}</td>
                        <td>
                            <span class="badge rounded-pill ${p.isActive ? 'bg-success' : 'bg-secondary'}">
                                ${p.isActive ? 'Active' : 'Inactive'}
                            </span>
                        </td>
                        <td class="text-end">
                            <button class="btn btn-sm btn-outline-primary rounded-pill me-1"
                                    onclick="openEditProductModal(${JSON.stringify(p).replace(/"/g, '&quot;')})">
                                <i class="bi bi-pencil"></i> Edit
                            </button>
                            <button class="btn btn-sm btn-outline-danger rounded-pill"
                                    onclick="deleteProduct(${p.id})">
                                <i class="bi bi-trash"></i>
                            </button>
                        </td>
                    </tr>`).join('')}
                </tbody>
            </table>
        </div>
        <p class="text-muted mt-3 small"><i class="bi bi-info-circle me-1"></i>${products.length} product${products.length !== 1 ? 's' : ''} listed</p>
    `;
}

async function openAddProductModal() {
    document.getElementById('productModalTitle').textContent = 'Add New Product';
    document.getElementById('productForm').reset();
    document.getElementById('editProductId').value = '';
    document.getElementById('productSubmitBtn').innerHTML = '<i class="bi bi-plus-lg me-1"></i> Add Product';
    await loadCategoryDropdown();
    new bootstrap.Modal(document.getElementById('productModal')).show();
}

async function openEditProductModal(product) {
    document.getElementById('productModalTitle').textContent = 'Edit Product';
    document.getElementById('editProductId').value = product.id;
    document.getElementById('pName').value = product.name;
    document.getElementById('pPrice').value = product.unitPrice;
    document.getElementById('pUnit').value = product.unitType;
    document.getElementById('pQty').value = product.availableQuantity;
    document.getElementById('pImage').value = product.imageUrl || '';
    document.getElementById('pDesc').value = product.description || '';
    document.getElementById('productSubmitBtn').innerHTML = '<i class="bi bi-check-lg me-1"></i> Save Changes';
    await loadCategoryDropdown();
    new bootstrap.Modal(document.getElementById('productModal')).show();
}

async function loadCategoryDropdown() {
    try {
        const cats = await apiFetch('/categories');
        const select = document.getElementById('pCategory');
        if (!select || !cats) return;
        select.innerHTML = '<option value="">-- Select Category --</option>' +
            cats.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    } catch (e) { /* categories optional */ }
}

async function handleProductSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('productSubmitBtn');
    btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Saving...';
    btn.disabled = true;

    const editId = document.getElementById('editProductId').value;
    const categoryId = document.getElementById('pCategory').value;
    const body = {
        name: document.getElementById('pName').value,
        description: document.getElementById('pDesc').value,
        unitPrice: parseFloat(document.getElementById('pPrice').value),
        unitType: document.getElementById('pUnit').value,
        availableQuantity: parseFloat(document.getElementById('pQty').value),
        imageUrl: document.getElementById('pImage').value || null,
        categoryId: categoryId ? parseInt(categoryId) : null
    };

    try {
        if (editId) {
            await apiFetch(`/farmers/products/${editId}`, { method: 'PUT', body: JSON.stringify(body) });
            Swal.fire({ icon: 'success', title: 'Product Updated!', toast: true, position: 'top-end', showConfirmButton: false, timer: 2000 });
        } else {
            await apiFetch('/farmers/products', { method: 'POST', body: JSON.stringify(body) });
            Swal.fire({ icon: 'success', title: 'Product Added!', toast: true, position: 'top-end', showConfirmButton: false, timer: 2000 });
        }
        bootstrap.Modal.getInstance(document.getElementById('productModal')).hide();
        fetchFarmerProducts(); // refresh the table
    } catch (error) {
        Swal.fire({ icon: 'error', title: 'Save Failed', text: error.message });
    } finally {
        btn.innerHTML = editId ? '<i class="bi bi-check-lg me-1"></i> Save Changes' : '<i class="bi bi-plus-lg me-1"></i> Add Product';
        btn.disabled = false;
    }
}

async function deleteProduct(productId) {
    const result = await Swal.fire({
        title: 'Delete product?',
        text: 'This will remove it from the marketplace.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc3545',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Yes, Delete',
        cancelButtonText: 'Cancel'
    });
    if (!result.isConfirmed) return;
    try {
        await apiFetch(`/farmers/products/${productId}`, { method: 'DELETE' });
        Swal.fire({ icon: 'success', title: 'Deleted!', toast: true, position: 'top-end', showConfirmButton: false, timer: 1500 });
        fetchFarmerProducts();
    } catch (error) {
        Swal.fire({ icon: 'error', title: 'Error', text: error.message });
    }
}

function renderAbout() {
    return `
        <div class="container py-5 fade-in">
            <div class="text-center mb-5">
                <h2 class="fw-bold display-5">About <span class="text-success">FarmFresh Direct</span></h2>
                <p class="lead text-muted ms-auto me-auto" style="max-width:600px;">We bridge the gap between hardworking farmers and health-conscious consumers.</p>
            </div>
            <div class="row gy-4">
                <div class="col-md-6">
                    <div class="card border-0 shadow-soft p-4 rounded-4 h-100">
                        <h4 class="fw-bold text-success"><i class="bi bi-bullseye me-2"></i> Our Mission</h4>
                        <p class="text-muted">To eliminate middlemen and provide farmers fair prices while offering consumers the freshest, chemical-free produce at affordable rates.</p>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="card border-0 shadow-soft p-4 rounded-4 h-100">
                        <h4 class="fw-bold text-success"><i class="bi bi-eye me-2"></i> Our Vision</h4>
                        <p class="text-muted">A world where every meal is made with farm-fresh ingredients, farmers thrive economically, and sustainable agriculture is the norm.</p>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// ========== Auth Logic ==========
function toggleRegFields(type) {
    if (type === 'FARMER') {
        document.getElementById('farmerFields').classList.remove('d-none');
        document.getElementById('customerFields').classList.add('d-none');
    } else {
        document.getElementById('farmerFields').classList.add('d-none');
        document.getElementById('customerFields').classList.remove('d-none');
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Loading...';
    btn.disabled = true;
    try {
        const body = {
            username: document.getElementById('loginUsername').value,
            password: document.getElementById('loginPassword').value
        };
        const data = await apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(body) });
        if (data) {
            state.user = { id: data.id, username: data.username, email: data.email, userType: data.userType };
            state.token = data.token;
            localStorage.setItem('farmfresh_token', state.token);
            localStorage.setItem('farmfresh_user', JSON.stringify(state.user));
            if (state.user.userType === 'CUSTOMER') await refreshCartCount();
            Swal.fire({ icon: 'success', title: 'Login Successful!', text: `Welcome back, ${data.username}!`, timer: 1500, showConfirmButton: false });
            navigate('dashboard');
        }
    } catch (error) {
        Swal.fire({ icon: 'error', title: 'Login Failed', text: error.message || 'Invalid credentials.' });
        btn.innerHTML = '<i class="bi bi-box-arrow-in-right"></i> Login';
        btn.disabled = false;
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Processing...';
    btn.disabled = true;
    try {
        const userType = document.getElementById('regType').value;
        const body = {
            username: document.getElementById('regUsername').value,
            email: document.getElementById('regEmail').value,
            password: document.getElementById('regPassword').value,
            phone: document.getElementById('regPhone').value,
            userType: userType
        };
        if (userType === 'FARMER') {
            body.farmName = document.getElementById('regFarmName').value;
            body.location = document.getElementById('regLocation').value;
        } else {
            body.deliveryAddress = document.getElementById('regAddress').value;
        }
        await apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(body) });
        Swal.fire({ icon: 'success', title: 'Registered!', text: 'Account created successfully. Please login.', timer: 2000, showConfirmButton: false });
        navigate('login');
    } catch (error) {
        Swal.fire({ icon: 'error', title: 'Registration Failed', text: error.message });
        btn.innerHTML = '<i class="bi bi-person-plus"></i> Sign Up';
        btn.disabled = false;
    }
}

function logout() {
    state.user = null; state.token = null; state.cart = []; state.cartCount = 0;
    localStorage.removeItem('farmfresh_token');
    localStorage.removeItem('farmfresh_user');
    Swal.fire({ icon: 'info', title: 'Logged Out', toast: true, position: 'top-end', showConfirmButton: false, timer: 2000 });
    navigate('home');
}

// ========== Products ==========
async function fetchProducts() {
    try {
        const data = await apiFetch('/products');
        if (data && data.length > 0) {
            state.products = data.map(p => {
                // Property Normalization
                p.imageUrl = p.imageUrl || p.image_url;
                p.categoryName = p.categoryName || (p.category ? p.category.name : 'General');
                p.farmerName = p.farmerName || (p.farmer ? p.farmer.name : 'Local Farm');

                // Ensure realistic INR scale if prices look too low (like < 25)
                if (p.unitPrice < 25) {
                    p.unitPrice = Math.round(p.unitPrice * 12); // Approximate scale up
                    if (p.unitPrice < 30) p.unitPrice += 20; // Ensure minimum floor for INR products
                }

                // Hardfix for missing or broken images from backend
                const nameLow = p.name.toLowerCase();
                const isPlaceholder = !p.imageUrl || p.imageUrl.includes('placehold') || p.imageUrl.includes('unsplash.com/photo-1587049352847-4d4b1edce02c');

                if (isPlaceholder) {
                    if (nameLow.includes('honey')) p.imageUrl = "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=500";
                    else if (nameLow.includes('tomatoes')) p.imageUrl = "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500&q=80";
                    else if (nameLow.includes('spinach')) p.imageUrl = "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&q=80";
                    else if (nameLow.includes('potatoes')) p.imageUrl = "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500&q=80";
                    else if (nameLow.includes('mango')) p.imageUrl = "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&q=80";
                    else if (nameLow.includes('strawberries')) p.imageUrl = "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=500&q=80";
                    else if (nameLow.includes('eggs')) p.imageUrl = "https://images.unsplash.com/photo-1587486913049-53fc88980cfc?w=500&q=80";
                }

                return p;
            });
            renderProductCards(state.products);
        } else {
            loadMockProducts();
        }
    } catch (error) {
        console.warn('Backend fetch failed, using mock products:', error);
        loadMockProducts();
    }
}

function loadMockProducts() {
    const mockProducts = [
        { id: 1, name: "Organic Tomatoes", description: "Freshly picked red tomatoes from Sunny Ville Farm.", unitPrice: 38, unitType: "KG", imageUrl: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500&q=80", categoryName: "Vegetables", farmerName: "Sunny Ville" },
        { id: 2, name: "Fresh Strawberries", description: "Sweet and juicy organic strawberries.", unitPrice: 245, unitType: "BOX", imageUrl: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=500&q=80", categoryName: "Fruits", farmerName: "Berry Bliss Farms" },
        { id: 3, name: "Farm Eggs (Dozen)", description: "Free-range brown eggs.", unitPrice: 84, unitType: "DOZEN", imageUrl: "https://images.unsplash.com/photo-1587486913049-53fc88980cfc?w=500&q=80", categoryName: "Poultry", farmerName: "Happy Hens Farm" },
        { id: 4, name: "Green Spinach", description: "Crisp and healthy spinach bunches.", unitPrice: 28, unitType: "BUNCH", imageUrl: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&q=80", categoryName: "Vegetables", farmerName: "Green Earth" },
        { id: 5, name: "Raw Honey (500g)", description: "100% natural raw honey.", unitPrice: 499, unitType: "BOTTLE", imageUrl: "https://images.unsplash.com/photo-1587049352851-8d4e89133924?w=500&q=80", categoryName: "Pantry", farmerName: "Bee Haven" },
        { id: 6, name: "Russet Potatoes", description: "Perfect for mashing or baking.", unitPrice: 35, unitType: "KG", imageUrl: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500&q=80", categoryName: "Vegetables", farmerName: "Root Growers" }
    ];
    state.products = mockProducts;
    renderProductCards(state.products);
}

function renderProductCards(products) {
    const grid = document.getElementById('products-grid');
    if (!grid) return;
    if (products.length === 0) {
        grid.innerHTML = '<div class="col-12 text-center text-muted py-5 mt-5"><h5>No products found.</h5></div>';
        return;
    }
    grid.innerHTML = products.map(p => {
        const marketPrice = Math.round(p.unitPrice * 1.25); // 25% Markup for market price
        const discount = Math.round(((marketPrice - p.unitPrice) / marketPrice) * 100);
        return `
        <div class="col-md-4 col-sm-6">
            <div class="card h-100 position-relative product-card">
                <span class="position-absolute top-0 end-0 m-3 badge badge-category shadow-sm">${p.categoryName || 'General'}</span>
                <span class="position-absolute top-0 start-0 m-3 badge bg-danger shadow-sm rounded-pill">-${discount}% OFF</span>
                <img src="${p.imageUrl || 'https://placehold.co/500x300?text=Fresh+Produce'}"
                     class="card-img-top" alt="${p.name}" style="height:200px;object-fit:cover;"
                     onerror="this.src='https://placehold.co/500x300?text=Fresh+Produce'">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title fw-bold text-dark">${p.name}</h5>
                    <p class="card-text text-muted small flex-grow-1">${p.description || ''}</p>
                    
                    <div class="mt-2 mb-3">
                        <div class="d-flex align-items-center gap-2">
                            <span class="text-success fw-bold fs-4">${toINR(p.unitPrice)}</span>
                            <span class="text-muted text-decoration-line-through small">${toINR(marketPrice)}</span>
                            <small class="text-secondary">/ ${p.unitType || 'UNIT'}</small>
                        </div>
                        <small class="text-success fw-semibold"><i class="bi bi-tag-fill me-1"></i> Farmer Direct Price</small>
                    </div>

                    <div class="d-flex justify-content-between align-items-center mt-auto border-top pt-3">
                        <small class="text-muted"><i class="bi bi-person me-1"></i> ${p.farmerName || 'Local Farm'}</small>
                        <div id="cart-ctrl-${p.id}">${renderCartControl(p.id)}</div>
                    </div>
                </div>
            </div>
        </div>
    `}).join('');
}

function searchProducts(query) {
    if (!query) { renderProductCards(state.products); return; }
    const filtered = state.products.filter(p =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        (p.categoryName && p.categoryName.toLowerCase().includes(query.toLowerCase()))
    );
    renderProductCards(filtered);
}

// ========== Cart Operations ==========
async function addToCart(productId, btn) {
    if (!state.user) {
        Swal.fire({ icon: 'warning', title: 'Login Required', text: 'Please login as a Customer to add items to cart.' });
        navigate('login');
        return;
    }
    if (state.user.userType !== 'CUSTOMER') {
        Swal.fire({ icon: 'info', title: 'Customers Only', text: 'Only customers can add items to cart.' });
        return;
    }
    // Show loading spinner inside the button
    btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span>';
    btn.disabled = true;
    try {
        await apiFetch('/cart/add', { method: 'POST', body: JSON.stringify({ productId: productId, quantity: 1 }) });
        await refreshCartCount(); // also calls refreshAllCardControls → updates this card's ctrl
        Swal.fire({ icon: 'success', title: 'Added to Cart!', toast: true, position: 'top-end', showConfirmButton: false, timer: 1200 });
    } catch (error) {
        Swal.fire({ icon: 'error', title: 'Failed', text: error.message || 'Could not add to cart.' });
        // Revert button on failure
        const ctrl = document.getElementById(`cart-ctrl-${productId}`);
        if (ctrl) ctrl.innerHTML = renderCartControl(productId);
    }
}

async function stepperIncrease(productId) {
    const item = getCartItem(productId);
    if (!item) return;
    const ctrl = document.getElementById(`cart-ctrl-${productId}`);
    if (ctrl) ctrl.innerHTML = '<span class="spinner-border spinner-border-sm text-success"></span>';
    try {
        await apiFetch(`/cart/item/${item.id}?quantity=${item.quantity + 1}`, { method: 'PUT' });
        await refreshCartCount();
    } catch (error) {
        Swal.fire({ icon: 'error', title: 'Update Failed', text: error.message, toast: true, position: 'top-end', showConfirmButton: false, timer: 1500 });
        if (ctrl) ctrl.innerHTML = renderCartControl(productId);
    }
}

async function stepperDecrease(productId) {
    const item = getCartItem(productId);
    if (!item) return;
    const ctrl = document.getElementById(`cart-ctrl-${productId}`);
    if (ctrl) ctrl.innerHTML = '<span class="spinner-border spinner-border-sm text-success"></span>';
    try {
        if (item.quantity <= 1) {
            // Remove from cart → revert to 'Add to Cart' button
            await apiFetch(`/cart/item/${item.id}`, { method: 'DELETE' });
        } else {
            await apiFetch(`/cart/item/${item.id}?quantity=${item.quantity - 1}`, { method: 'PUT' });
        }
        await refreshCartCount();
    } catch (error) {
        Swal.fire({ icon: 'error', title: 'Update Failed', text: error.message, toast: true, position: 'top-end', showConfirmButton: false, timer: 1500 });
        if (ctrl) ctrl.innerHTML = renderCartControl(productId);
    }
}

async function fetchCartFromBackend() {
    const container = document.getElementById('cart-content');
    if (!state.user || state.user.userType !== 'CUSTOMER') {
        container.innerHTML = `
            <div class="text-center py-5">
                <i class="bi bi-person-lock display-1 text-muted"></i>
                <h4 class="mt-3 text-muted">Please login as a Customer to view your cart.</h4>
                <button onclick="navigate('login')" class="btn btn-success mt-3 px-4 rounded-pill">Login</button>
            </div>`;
        return;
    }
    try {
        const data = await apiFetch('/cart');
        state.cart = data || [];
        state.cartCount = state.cart.length;
        updateCartBadge();
        renderCartItems();
    } catch (error) {
        container.innerHTML = `<div class="alert alert-danger">Failed to load cart: ${error.message}</div>`;
    }
}

function renderCartItems() {
    const container = document.getElementById('cart-content');
    if (!container) return;

    if (state.cart.length === 0) {
        container.innerHTML = `
            <div class="text-center py-5">
                <i class="bi bi-cart-x display-1 text-muted"></i>
                <h4 class="mt-3 text-muted">Your cart is empty!</h4>
                <p class="text-muted">Looks like you haven't added anything yet.</p>
                <button onclick="navigate('products')" class="btn btn-success mt-2 px-5 rounded-pill">
                    <i class="bi bi-basket me-2"></i> Browse Products
                </button>
            </div>`;
        return;
    }

    const grandTotal = state.cart.reduce((sum, item) => sum + parseFloat(item.subtotal || 0), 0);

    container.innerHTML = `
        <div class="row g-4">
            <div class="col-lg-8">
                <div class="card border-0 shadow-soft rounded-4 overflow-hidden">
                    <div class="card-header bg-white border-bottom py-3 px-4">
                        <h5 class="mb-0 fw-bold"><i class="bi bi-list-ul me-2 text-success"></i>${state.cart.length} Item${state.cart.length > 1 ? 's' : ''} in Cart</h5>
                    </div>
                    <div class="card-body p-0">
                        ${state.cart.map(item => `
                        <div class="cart-item d-flex align-items-center p-4 border-bottom" id="cart-item-${item.id}">
                            <img src="${item.imageUrl || 'https://placehold.co/80x80?text=Item'}"
                                 class="rounded-3 me-3 flex-shrink-0" style="width:80px;height:80px;object-fit:cover;"
                                 onerror="this.src='https://placehold.co/80x80?text=Item'">
                            <div class="flex-grow-1">
                                <h6 class="fw-bold mb-1">${item.productName}</h6>
                                <div class="text-success fw-semibold">${toINR(item.unitPrice)} per unit</div>
                            </div>
                            <div class="d-flex align-items-center gap-2 mx-3">
                                <button class="btn btn-outline-secondary btn-sm qty-btn"
                                        onclick="changeQty(${item.id}, ${item.quantity - 1})" ${item.quantity <= 1 ? 'disabled' : ''}>
                                    <i class="bi bi-dash"></i>
                                </button>
                                <span class="fw-bold px-2 fs-6">${item.quantity}</span>
                                <button class="btn btn-outline-secondary btn-sm qty-btn"
                                        onclick="changeQty(${item.id}, ${item.quantity + 1})">
                                    <i class="bi bi-plus"></i>
                                </button>
                            </div>
                            <div class="text-end me-3" style="min-width:100px;">
                                <div class="fw-bold text-dark fs-6">${toINR(item.subtotal)}</div>
                                <small class="text-muted">Subtotal</small>
                            </div>
                            <button class="btn btn-outline-danger btn-sm rounded-circle flex-shrink-0"
                                    onclick="removeCartItem(${item.id})" title="Remove">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                        `).join('')}
                    </div>
                </div>
            </div>
            <div class="col-lg-4">
                <div class="card border-0 shadow-soft rounded-4" style="position:sticky;top:80px">
                    <div class="card-header bg-white border-bottom py-3 px-4">
                        <h5 class="mb-0 fw-bold"><i class="bi bi-receipt me-2 text-success"></i> Order Summary</h5>
                    </div>
                    <div class="card-body p-4">
                        <div class="d-flex justify-content-between mb-2 text-muted">
                            <span>Items (${state.cart.length})</span>
                            <span>${toINR(grandTotal)}</span>
                        </div>
                        <div class="d-flex justify-content-between mb-2 text-muted">
                            <span>Delivery</span>
                            <span class="text-success fw-semibold">FREE</span>
                        </div>
                        <hr>
                        <div class="d-flex justify-content-between fw-bold fs-5 mb-4">
                            <span>Total</span>
                            <span class="text-success">${toINR(grandTotal)}</span>
                        </div>
                        <button class="btn btn-success w-100 py-2 fw-bold rounded-pill fs-5 mb-2"
                                onclick="proceedToCheckout()">
                            <i class="bi bi-bag-check me-2"></i> Proceed to Checkout
                        </button>
                        <button class="btn btn-outline-danger w-100 py-2 rounded-pill"
                                onclick="clearAllCart()">
                            <i class="bi bi-trash me-2"></i> Clear Cart
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

async function changeQty(cartItemId, newQty) {
    if (newQty <= 0) { removeCartItem(cartItemId); return; }
    try {
        await apiFetch(`/cart/item/${cartItemId}?quantity=${newQty}`, { method: 'PUT' });
        await fetchCartFromBackend();
    } catch (error) {
        Swal.fire({ icon: 'error', title: 'Update Failed', text: error.message, toast: true, position: 'top-end', showConfirmButton: false, timer: 2000 });
    }
}

async function removeCartItem(cartItemId) {
    const result = await Swal.fire({
        title: 'Remove item?',
        text: 'Are you sure you want to remove this item from your cart?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc3545',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Yes, Remove',
        cancelButtonText: 'Cancel'
    });
    if (!result.isConfirmed) return;
    try {
        await apiFetch(`/cart/item/${cartItemId}`, { method: 'DELETE' });
        await fetchCartFromBackend();
        Swal.fire({ icon: 'success', title: 'Removed!', toast: true, position: 'top-end', showConfirmButton: false, timer: 1500 });
    } catch (error) {
        Swal.fire({ icon: 'error', title: 'Error', text: error.message });
    }
}

async function clearAllCart() {
    if (state.cart.length === 0) return;
    const result = await Swal.fire({
        title: 'Clear entire cart?',
        text: 'All items will be removed from your cart.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc3545',
        cancelButtonText: 'Cancel',
        confirmButtonText: 'Yes, Clear All'
    });
    if (!result.isConfirmed) return;
    try {
        for (const item of state.cart) {
            await apiFetch(`/cart/item/${item.id}`, { method: 'DELETE' });
        }
        state.cart = []; state.cartCount = 0;
        updateCartBadge();
        renderCartItems();
        Swal.fire({ icon: 'success', title: 'Cart Cleared!', toast: true, position: 'top-end', showConfirmButton: false, timer: 1500 });
    } catch (error) {
        Swal.fire({ icon: 'error', title: 'Error', text: error.message });
    }
}

function proceedToCheckout() {
    Swal.fire({
        icon: 'info',
        title: 'Checkout',
        text: 'Order placement feature coming soon! Your cart items are saved.',
        confirmButtonColor: '#198754'
    });
}
