import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './index.css';

// Context
import { AuthProvider, AuthContext } from './context/AuthContext';

// Pages
import Home from './pages/Home';
import Products from './pages/Products';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import ProductDetails from './pages/ProductDetails';
import FarmerProducts from './pages/FarmerProducts';
import FarmerOrders from './pages/FarmerOrders';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import About from './pages/About';

// Components
import BackgroundAnimation from './components/BackgroundAnimation';
import Swal from 'sweetalert2';

function Navbar() {
  const { user, cartCount, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    Swal.fire({ icon: 'info', title: 'Logged Out', toast: true, position: 'top-end', showConfirmButton: false, timer: 2000 });
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-success sticky-top">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center fw-bold" to="/">
          <i className="bi bi-basket-fill me-2 fs-3"></i> FarmFresh Direct
        </Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link className="nav-link active" to="/">Home</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/products">Shop</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/about">About Us</Link>
            </li>
          </ul>
          <div className="d-flex align-items-center gap-3" id="auth-section">
            {user ? (
              <>
                {user.userType === 'CUSTOMER' && (
                  <Link to="/cart" className="btn btn-outline-light rounded-pill me-2 px-3 position-relative">
                    <i className="bi bi-cart3 me-1"></i> Cart
                    {cartCount > 0 && (
                      <span className="cart-badge d-inline-block">{cartCount}</span>
                    )}
                  </Link>
                )}
                {user.userType === 'CUSTOMER' && (
                  <Link to="/orders" className="btn btn-outline-light rounded-pill me-2 px-3">
                    <i className="bi bi-receipt me-1"></i> My Orders
                  </Link>
                )}
                {user.userType === 'FARMER' && (
                  <Link to="/farmer-products" className="btn btn-outline-light rounded-pill me-2 px-3 fw-bold">
                    <i className="bi bi-box-seam me-1"></i> My Products
                  </Link>
                )}
                <Link to="/dashboard" className="btn btn-outline-light rounded-pill me-2 px-3 fw-bold">
                  <i className="bi bi-person-circle"></i> Dashboard
                </Link>
                {user.role === 'ROLE_ADMIN' && (
                  <Link to="/admin" className="btn btn-danger rounded-pill me-2 px-3 fw-bold shadow-sm">
                    <i className="bi bi-shield-lock me-1"></i> Admin Panel
                  </Link>
                )}
                <Link to="/profile" className="btn btn-outline-light rounded-pill me-2 px-3" title="Profile Settings">
                  <i className="bi bi-gear"></i>
                </Link>
                <button onClick={handleLogout} className="btn btn-warning rounded-pill px-3 fw-bold">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-light text-decoration-none fw-bold me-3">Login</Link>
                <Link to="/register" className="btn btn-warning rounded-pill px-4 fw-bold">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />

        <main className="min-vh-100 pb-5">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/farmer-products" element={<FarmerProducts />} />
            <Route path="/farmer-orders" element={<FarmerOrders />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </main>

        <footer className="bg-dark text-light py-5 mt-auto">
          <div className="container">
            <div className="row gy-4">
              <div className="col-md-4">
                <h5 className="fw-bold mb-3"><i className="bi bi-basket2-fill me-2 text-success"></i> FarmFresh Direct</h5>
                <p className="text-muted">Connecting farmers directly to consumers for the freshest produce.</p>
              </div>
              <div className="col-md-4">
                <h5 className="fw-bold mb-3">Quick Links</h5>
                <ul className="list-unstyled">
                  <li><Link to="/" className="text-decoration-none text-muted hero-link">Home</Link></li>
                  <li><Link to="/products" className="text-decoration-none text-muted hero-link">Shop Products</Link></li>
                  <li><Link to="/about" className="text-decoration-none text-muted hero-link">Our Story</Link></li>
                </ul>
              </div>
              <div className="col-md-4">
                <h5 className="fw-bold mb-3">Contact Us</h5>
                <ul className="list-unstyled text-muted">
                  <li><i className="bi bi-geo-alt me-2"></i> 123 Farm Road, Green Valley, CA 90210</li>
                  <li><i className="bi bi-envelope me-2"></i> support@farmfresh.com</li>
                  <li><i className="bi bi-phone me-2"></i> +1 (555) 123-4567</li>
                </ul>
              </div>
            </div>
            <div className="border-top border-secondary mt-4 pt-3 text-center text-muted">
              &copy; {new Date().getFullYear()} FarmFresh Direct. All Rights Reserved.
            </div>
          </div>
        </footer>

        <BackgroundAnimation />
      </Router>
    </AuthProvider>
  );
}

export default App;
