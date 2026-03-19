import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { AuthContext } from '../context/AuthContext';

function Cart() {
    const { user, apiFetch, refreshCartCount } = useContext(AuthContext);
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        if (user && user.userType === 'CUSTOMER') {
            fetchCart();
        } else {
            setLoading(false);
        }
    }, [user]);

    const fetchCart = async () => {
        setLoading(true);
        try {
            const data = await apiFetch('/cart');
            setCart(data || []);
        } catch (error) {
            console.error('Failed to load cart', error);
        } finally {
            setLoading(false);
        }
    };

    const changeQty = async (cartItemId, newQty) => {
        if (newQty <= 0) {
            removeCartItem(cartItemId);
            return;
        }
        try {
            await apiFetch(`/cart/item/${cartItemId}?quantity=${newQty}`, { method: 'PUT' });
            await fetchCart();
            await refreshCartCount();
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Update Failed', text: error.message, toast: true, position: 'top-end', showConfirmButton: false, timer: 2000 });
        }
    };

    const removeCartItem = async (cartItemId) => {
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
            await fetchCart();
            await refreshCartCount();
            Swal.fire({ icon: 'success', title: 'Removed!', toast: true, position: 'top-end', showConfirmButton: false, timer: 1500 });
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Error', text: error.message });
        }
    };

    const clearAllCart = async () => {
        if (cart.length === 0) return;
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
            for (const item of cart) {
                await apiFetch(`/cart/item/${item.id}`, { method: 'DELETE' });
            }
            await fetchCart();
            await refreshCartCount();
            Swal.fire({ icon: 'success', title: 'Cart Cleared!', toast: true, position: 'top-end', showConfirmButton: false, timer: 1500 });
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Error', text: error.message });
        }
    };

    const proceedToCheckout = () => {
        navigate('/checkout');
    };

    const toINR = (amount) => '₹' + parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    if (!user || user.userType !== 'CUSTOMER') {
        return (
            <div className="container py-5 fade-in text-center">
                <i className="bi bi-person-lock display-1 text-muted"></i>
                <h4 className="mt-3 text-muted">Please login as a Customer to view your cart.</h4>
                <Link to="/login" className="btn btn-success mt-3 px-4 rounded-pill">Login</Link>
            </div>
        );
    }

    if (loading) {
        return <div className="text-center py-5"><div className="spinner-border text-success" role="status"></div></div>;
    }

    if (cart.length === 0) {
        return (
            <div className="container py-5 fade-in text-center">
                <i className="bi bi-cart-x display-1 text-muted"></i>
                <h4 className="mt-3 text-muted">Your cart is empty!</h4>
                <p className="text-muted">Looks like you haven't added anything yet.</p>
                <Link to="/products" className="btn btn-success mt-2 px-5 rounded-pill">
                    <i className="bi bi-basket me-2"></i> Browse Products
                </Link>
            </div>
        );
    }

    const grandTotal = cart.reduce((sum, item) => sum + parseFloat(item.subtotal || 0), 0);

    return (
        <div className="container py-5 fade-in">
            <div className="d-flex align-items-center mb-4 pb-2 border-bottom bg-white bg-opacity-75 p-3 rounded-4 shadow-sm">
                <h2 className="fw-bold text-dark me-auto mb-0"><i className="bi bi-cart3 me-2 text-success"></i> My Cart</h2>
                <Link to="/products" className="btn btn-outline-success rounded-pill px-4">
                    <i className="bi bi-arrow-left me-1"></i> Continue Shopping
                </Link>
            </div>
            <div className="row g-4">
                <div className="col-lg-8">
                    <div className="card border-0 shadow-soft rounded-4 overflow-hidden">
                        <div className="card-header bg-white border-bottom py-3 px-4">
                            <h5 className="mb-0 fw-bold"><i className="bi bi-list-ul me-2 text-success"></i>{cart.length} Item{cart.length > 1 ? 's' : ''} in Cart</h5>
                        </div>
                        <div className="card-body p-0">
                            {cart.map(item => (
                                <div key={item.id} className="cart-item d-flex align-items-center p-4 border-bottom">
                                    <img src={item.imageUrl || 'https://placehold.co/80x80?text=Item'}
                                        className="rounded-3 me-3 flex-shrink-0" style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                                        onError={(e) => e.target.src = 'https://placehold.co/80x80?text=Item'} alt="Product" />
                                    <div className="flex-grow-1">
                                        <h6 className="fw-bold mb-1">{item.productName}</h6>
                                        <div className="text-success fw-semibold">{toINR(item.unitPrice)} / {item.unitType || 'Unit'}</div>
                                    </div>
                                    <div className="d-flex align-items-center gap-2 mx-3">
                                        <button className="btn btn-outline-secondary btn-sm qty-btn"
                                            onClick={() => changeQty(item.id, item.quantity - 1)} disabled={item.quantity <= 1}>
                                            <i className="bi bi-dash"></i>
                                        </button>
                                        <span className="fw-bold px-2 fs-6">{item.quantity}</span>
                                        <button className="btn btn-outline-secondary btn-sm qty-btn"
                                            onClick={() => changeQty(item.id, item.quantity + 1)}>
                                            <i className="bi bi-plus"></i>
                                        </button>
                                    </div>
                                    <div className="text-end me-3" style={{ minWidth: '100px' }}>
                                        <div className="fw-bold text-dark fs-6">{toINR(item.subtotal)}</div>
                                        <small className="text-muted">Subtotal</small>
                                    </div>
                                    <button className="btn btn-outline-danger btn-sm rounded-circle flex-shrink-0"
                                        onClick={() => removeCartItem(item.id)} title="Remove">
                                        <i className="bi bi-trash"></i>
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="col-lg-4">
                    <div className="card border-0 shadow-soft rounded-4" style={{ position: 'sticky', top: '80px' }}>
                        <div className="card-header bg-white border-bottom py-3 px-4">
                            <h5 className="mb-0 fw-bold"><i className="bi bi-receipt me-2 text-success"></i> Order Summary</h5>
                        </div>
                        <div className="card-body p-4">
                            <div className="d-flex justify-content-between mb-2 text-muted">
                                <span>Items ({cart.length})</span>
                                <span>{toINR(grandTotal)}</span>
                            </div>
                            <div className="d-flex justify-content-between mb-2 text-muted">
                                <span>Delivery</span>
                                <span className="text-success fw-semibold">FREE</span>
                            </div>
                            <hr />
                            <div className="d-flex justify-content-between fw-bold fs-5 mb-4">
                                <span>Total</span>
                                <span className="text-success">{toINR(grandTotal)}</span>
                            </div>
                            <button className="btn btn-success w-100 py-2 fw-bold rounded-pill fs-5 mb-2"
                                onClick={proceedToCheckout}>
                                <i className="bi bi-bag-check me-2"></i> Proceed to Checkout
                            </button>
                            <button className="btn btn-outline-danger w-100 py-2 rounded-pill"
                                onClick={clearAllCart}>
                                <i className="bi bi-trash me-2"></i> Clear Cart
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Cart;
