import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import { AuthContext } from '../context/AuthContext';

function Checkout() {
    const { user, apiFetch, refreshCartCount } = useContext(AuthContext);
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [address, setAddress] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('COD');
    const [upiId, setUpiId] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        if (!user || user.userType !== 'CUSTOMER') {
            navigate('/login');
            return;
        }
        fetchCart();
    }, [user]);

    const fetchCart = async () => {
        try {
            const data = await apiFetch('/cart');
            if (!data || data.length === 0) {
                Swal.fire({ icon: 'info', title: 'Empty Cart', text: 'You need items in your cart to checkout.' });
                navigate('/products');
                return;
            }
            setCart(data);
        } catch (error) {
            console.error('Failed to load cart', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        if (!address.trim()) {
            Swal.fire({ icon: 'warning', title: 'Address Required', text: 'Please enter your delivery address.' });
            return;
        }

        if (paymentMethod === 'ONLINE' && !upiId.includes('@')) {
            Swal.fire({ icon: 'warning', title: 'Invalid UPI ID', text: 'Please enter a valid UPI ID (e.g. user@okaxis).' });
            return;
        }

        setSubmitting(true);

        // Simulated Payment Step
        if (paymentMethod === 'ONLINE') {
            await Swal.fire({
                title: 'Processing Payment',
                html: `Sending request to <b>${upiId}</b>...<br/>Please approve on your UPI app.`,
                allowOutsideClick: false,
                didOpen: () => { Swal.showLoading(); },
                timer: 3000,
                timerProgressBar: true
            });
        }

        try {
            const request = {
                deliveryAddress: address,
                paymentMethod: paymentMethod,
                upiId: paymentMethod === 'ONLINE' ? upiId : null
            };
            const response = await apiFetch('/orders', {
                method: 'POST',
                body: JSON.stringify(request)
            });

            if (response) {
                await refreshCartCount();
                Swal.fire({
                    icon: 'success',
                    title: 'Order Placed!',
                    text: `Your order #${response.id} has been placed successfully.`,
                    confirmButtonText: 'View My Orders',
                    confirmButtonColor: '#198754'
                }).then(() => {
                    navigate('/orders');
                });
            }
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Order Failed', text: error.message });
        } finally {
            setSubmitting(false);
        }
    };

    const toINR = (amount) => '₹' + parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const grandTotal = cart.reduce((sum, item) => sum + parseFloat(item.subtotal || 0), 0);

    if (loading) return <div className="text-center py-5"><div className="spinner-border text-success" role="status"></div></div>;

    return (
        <div className="container py-5 fade-in">
            <h2 className="fw-bold text-dark mb-4 pb-2 border-bottom">
                <i className="bi bi-wallet2 me-2 text-success"></i> Checkout
            </h2>
            <div className="row g-4">
                <div className="col-lg-7">
                    <div className="card border-0 shadow-soft rounded-4 p-4">
                        <h4 className="mb-4 fw-bold"><i className="bi bi-geo-alt me-2 text-success"></i> Shipping Details</h4>
                        <form onSubmit={handlePlaceOrder}>
                            <div className="mb-4">
                                <label className="form-label fw-semibold">Delivery Address *</label>
                                <textarea
                                    className="form-control"
                                    rows="4"
                                    placeholder="Enter your full address with landmark..."
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    required
                                ></textarea>
                                <small className="text-muted">We currently deliver only within the local region for maximum freshness.</small>
                            </div>
                            <div className="mb-4">
                                <label className="form-label fw-semibold d-block">Payment Method</label>
                                <div className={`form-check border p-3 rounded-3 mb-2 ${paymentMethod === 'COD' ? 'border-success bg-light' : ''}`}>
                                    <input
                                        className="form-check-input ms-0 me-2"
                                        type="radio"
                                        name="payment"
                                        id="cod"
                                        checked={paymentMethod === 'COD'}
                                        onChange={() => setPaymentMethod('COD')}
                                    />
                                    <label className="form-check-label fw-bold" htmlFor="cod">
                                        <i className="bi bi-cash me-2"></i> Cash on Delivery (COD)
                                    </label>
                                    <p className="small text-muted mb-0 ms-4">Pay when you receive the fresh products at your doorstep.</p>
                                </div>
                                <div className={`form-check border p-3 rounded-3 ${paymentMethod === 'ONLINE' ? 'border-success bg-light' : ''}`}>
                                    <input
                                        className="form-check-input ms-0 me-2"
                                        type="radio"
                                        name="payment"
                                        id="online"
                                        checked={paymentMethod === 'ONLINE'}
                                        onChange={() => setPaymentMethod('ONLINE')}
                                    />
                                    <label className="form-check-label fw-bold" htmlFor="online">
                                        <i className="bi bi-credit-card me-2"></i> Online Payment
                                    </label>
                                    <p className="small text-muted mb-0 ms-4">Pay securely using credit/debit card or UPI.</p>
                                    
                                    {paymentMethod === 'ONLINE' && (
                                        <div className="mt-3 ms-4">
                                            <label className="form-label small fw-bold">Enter UPI ID</label>
                                            <div className="input-group">
                                                <span className="input-group-text bg-white"><i className="bi bi-phone"></i></span>
                                                <input
                                                    type="text"
                                                    className="form-control border-start-0"
                                                    placeholder="example@upi"
                                                    value={upiId}
                                                    onChange={(e) => setUpiId(e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <small className="text-muted extra-small">A payment request will be sent to this ID.</small>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <button
                                type="submit"
                                className="btn btn-success w-100 py-3 fw-bold rounded-pill fs-5 shadow-sm"
                                disabled={submitting}
                            >
                                {submitting ? (
                                    <><span className="spinner-border spinner-border-sm me-2"></span> Processing...</>
                                ) : (
                                    <><i className="bi bi-check-circle me-2"></i> Confirm Order</>
                                )}
                            </button>
                        </form>
                    </div>
                </div>
                <div className="col-lg-5">
                    <div className="card border-0 shadow-soft rounded-4 overflow-hidden">
                        <div className="card-header bg-white border-bottom py-3 px-4">
                            <h5 className="mb-0 fw-bold">Order Summary</h5>
                        </div>
                        <div className="card-body p-4">
                            {cart.map(item => (
                                <div key={item.id} className="d-flex justify-content-between mb-3 align-items-center">
                                    <div className="d-flex align-items-center">
                                        <div className="position-relative">
                                            <img src={item.imageUrl || 'https://placehold.co/50x50'} alt="p" className="rounded-2" style={{ width: '50px', height: '50px', objectFit: 'cover' }} />
                                            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-success border border-light">
                                                {item.quantity}
                                            </span>
                                        </div>
                                        <div className="ms-3">
                                            <div className="fw-bold small">{item.productName}</div>
                                            <div className="text-success extra-small fw-bold">{toINR(item.unitPrice)} / {item.unitType || 'Unitless'}</div>
                                            <div className="text-muted extra-small">By {item.farmerName || 'Local Farmer'}</div>
                                        </div>
                                    </div>
                                    <div className="fw-bold">{toINR(item.subtotal)}</div>
                                </div>
                            ))}
                            <hr />
                            <div className="d-flex justify-content-between text-muted mb-2">
                                <span>Subtotal</span>
                                <span>{toINR(grandTotal)}</span>
                            </div>
                            <div className="d-flex justify-content-between text-muted mb-3">
                                <span>Delivery Fee</span>
                                <span className="text-success fw-bold">FREE</span>
                            </div>
                            <div className="d-flex justify-content-between fw-bold fs-4 text-success border-top pt-3">
                                <span>Total</span>
                                <span>{toINR(grandTotal)}</span>
                            </div>
                        </div>
                    </div>
                    <div className="mt-4 text-center">
                        <Link to="/cart" className="text-decoration-none text-success fw-bold">
                            <i className="bi bi-arrow-left me-1"></i> Back to Cart
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Checkout;
