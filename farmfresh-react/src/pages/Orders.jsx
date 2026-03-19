import React, { useState, useEffect, useContext } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Swal from 'sweetalert2';

function Orders() {
    const { user, apiFetch } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user && user.userType === 'CUSTOMER') {
            fetchOrderHistory();
        } else {
            setLoading(false);
        }
    }, [user]);

    const fetchOrderHistory = async () => {
        try {
            const data = await apiFetch('/orders');
            setOrders(data || []);
        } catch (error) {
            console.error('Failed to load order history', error);
        } finally {
            setLoading(false);
        }
    };

    const toINR = (amount) => '₹' + parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const getStatusColor = (status) => {
        switch (status) {
            case 'PENDING': return 'bg-warning text-dark';
            case 'CONFIRMED': return 'bg-info text-white';
            case 'PROCESSING': return 'bg-primary text-white';
            case 'SHIPPED': return 'bg-secondary text-white';
            case 'DELIVERED': return 'bg-success text-white';
            case 'CANCELLED': return 'bg-danger text-white';
            default: return 'bg-light text-dark';
        }
    };

    if (!user || user.userType !== 'CUSTOMER') return <Navigate to="/" />;

    if (loading) return <div className="text-center py-5"><div className="spinner-border text-success" role="status"></div></div>;

    if (orders.length === 0) {
        return (
            <div className="container py-5 fade-in text-center">
                <i className="bi bi-receipt display-1 text-muted"></i>
                <h4 className="mt-3 text-muted">No orders yet</h4>
                <p className="text-muted">You haven't placed any orders with us yet.</p>
                <Link to="/products" className="btn btn-success mt-2 px-5 rounded-pill">
                    <i className="bi bi-basket me-2"></i> Start Shopping
                </Link>
            </div>
        );
    }

    return (
        <div className="container py-5 fade-in">
            <div className="d-flex align-items-center mb-4 pb-2 border-bottom bg-white bg-opacity-75 p-3 rounded-4 shadow-sm">
                <h2 className="fw-bold text-dark me-auto mb-0"><i className="bi bi-receipt me-2 text-success"></i> My Orders</h2>
                <Link to="/dashboard" className="btn btn-outline-secondary rounded-pill px-4">
                    <i className="bi bi-person me-1"></i> Dashboard
                </Link>
            </div>

            <div className="row g-4">
                {orders.map(order => (
                    <div key={order.id} className="col-12">
                        <div className="card shadow-soft border-0 rounded-4 overflow-hidden mb-3">
                            <div className="card-header bg-white border-bottom p-4 d-flex justify-content-between align-items-center flex-wrap gap-2">
                                <div>
                                    <h6 className="mb-1 text-muted small fw-bold">ORDER ID: #{order.id}</h6>
                                    <div className="fw-bold text-dark">Placed on: {new Date(order.orderDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                                    <span className="badge bg-light text-muted border rounded-pill mt-1">
                                        {order.items.length} Item(s)
                                    </span>
                                </div>
                                <div className="text-end">
                                    <span className={`badge rounded-pill px-3 py-2 fs-7 ${getStatusColor(order.status)}`}>
                                        <i className="bi bi-clock-history me-1"></i> {order.status}
                                    </span>
                                    <div className="mt-2 fw-bold text-success fs-5">{toINR(order.totalAmount)}</div>
                                </div>
                            </div>
                            <div className="card-body p-4">
                                <h6 className="fw-bold mb-3">Items in this order:</h6>
                                <div className="list-group list-group-flush">
                                    {order.items.map(item => (
                                        <div key={item.id} className="list-group-item px-0 border-0 bg-transparent d-flex justify-content-between align-items-center">
                                            <div className="d-flex align-items-center">
                                                <i className="bi bi-box-seam text-success me-3"></i>
                                                <div>
                                                    <div className="fw-bold fs-6">{item.productName || 'Product'}</div>
                                                    <div className="small text-muted">
                                                        <span className="fw-bold text-dark">{item.quantity} {item.unitType || 'Unit(s)'}</span>
                                                        <span className="mx-2">@</span>
                                                        <span className="text-success fw-semibold">{toINR(item.unitPrice)} / {item.unitType || 'Unit'}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="fw-bold">{toINR(item.subtotal)}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="card-footer bg-light border-0 p-4">
                                <div className="row">
                                    <div className="col-md-8 mb-3 mb-md-0">
                                        <div className="fw-bold small text-muted mb-2 uppercase"><i className="bi bi-geo-alt me-1"></i> Shipping Address:</div>
                                        <div className="small text-dark">{order.deliveryAddress || "N/A"}</div>
                                    </div>
                                    <div className="col-md-4 text-md-end">
                                        <div className="fw-bold small text-muted mb-2 uppercase"><i className="bi bi-credit-card me-1"></i> Payment Status:</div>
                                        <div className="d-flex flex-wrap gap-2">
                                            <span className={`badge ${order.paymentStatus === 'PAID' ? 'bg-success' : 'bg-warning text-dark'} rounded-pill px-3`}>
                                                {order.paymentStatus}
                                            </span>
                                            <span className="badge bg-secondary rounded-pill px-3">
                                                {order.paymentMethod || 'COD'}
                                            </span>
                                            {order.paymentMethod === 'ONLINE' && order.upiId && (
                                                <div className="extra-small text-muted mt-1">
                                                    <i className="bi bi-phone me-1"></i> Paid via: {order.upiId}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Orders;
