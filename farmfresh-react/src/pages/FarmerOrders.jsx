import React, { useState, useEffect, useContext } from 'react';
import { Navigate, Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import { AuthContext } from '../context/AuthContext';

function FarmerOrders() {
    const { user, apiFetch } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user && user.userType === 'FARMER') {
            fetchFarmerOrders();
        }
    }, [user]);

    const fetchFarmerOrders = async () => {
        try {
            const data = await apiFetch('/farmers/orders');
            setOrders(data || []);
        } catch (error) {
            console.error('Failed to fetch farmer orders');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (orderId, newStatus) => {
        try {
            await apiFetch(`/farmers/orders/${orderId}/status?status=${newStatus}`, { method: 'PUT' });
            Swal.fire({ icon: 'success', title: 'Status Updated', toast: true, position: 'top-end', showConfirmButton: false, timer: 1500 });
            fetchFarmerOrders();
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Update Failed', text: error.message });
        }
    };

    const toINR = (amount) => '₹' + parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const getStatusBadge = (status) => {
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

    if (!user || user.userType !== 'FARMER') return <Navigate to="/" />;

    return (
        <div className="container py-5 fade-in">
            <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
                <div>
                    <h2 className="fw-bold text-dark mb-0"><i className="bi bi-receipt-cutoff me-2 text-success"></i> Customer Orders</h2>
                    <small className="text-muted">Manage incoming product requests from customers</small>
                </div>
                <Link to="/farmer-products" className="btn btn-outline-success rounded-pill px-4">
                    <i className="bi bi-box-seam me-1"></i> My Products
                </Link>
            </div>

            {loading ? (
                <div className="text-center py-5"><div className="spinner-border text-success" role="status"></div></div>
            ) : orders.length === 0 ? (
                <div className="text-center py-5">
                    <i className="bi bi-inbox display-1 text-muted"></i>
                    <h4 className="mt-3 text-muted">No orders yet</h4>
                    <p className="text-muted">When customers buy your products, they will appear here.</p>
                </div>
            ) : (
                <div className="row g-4">
                    {orders.map(order => (
                        <div key={order.id} className="col-12">
                            <div className="card shadow-soft border-0 rounded-4 overflow-hidden">
                                <div className="card-header bg-white border-bottom p-3 d-flex justify-content-between align-items-center">
                                    <div>
                                        <span className="fw-bold text-dark">Order #{order.id}</span>
                                        <span className="mx-2 text-muted">|</span>
                                        <small className="text-muted">{new Date(order.orderDate).toLocaleDateString()}</small>
                                    </div>
                                    <div className="d-flex align-items-center gap-3">
                                        <span className={`badge rounded-pill ${getStatusBadge(order.status)}`}>{order.status}</span>
                                        <select
                                            className="form-select form-select-sm rounded-pill"
                                            style={{ width: '150px' }}
                                            value={order.status}
                                            onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                                        >
                                            <option value="PENDING">PENDING</option>
                                            <option value="CONFIRMED">CONFIRMED</option>
                                            <option value="PROCESSING">PROCESSING</option>
                                            <option value="SHIPPED">SHIPPED</option>
                                            <option value="DELIVERED">DELIVERED</option>
                                            <option value="CANCELLED">CANCELLED</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="card-body p-3">
                                    <div className="table-responsive">
                                        <table className="table table-sm table-borderless mb-0">
                                            <thead>
                                                <tr className="text-muted extra-small uppercase">
                                                    <th>Product</th>
                                                    <th>Quantity</th>
                                                    <th className="text-end">Subtotal</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {order.items.map(item => (
                                                    <tr key={item.id}>
                                                        <td className="fw-bold fs-6">{item.productName}</td>
                                                        <td>
                                                            <span className="badge bg-light text-dark border rounded-pill px-3">
                                                                {item.quantity} {item.unitType || 'Units'}
                                                            </span>
                                                        </td>
                                                        <td className="text-end fw-bold text-success fs-6">{toINR(item.subtotal)}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                            <tfoot className="border-top mt-2">
                                                <tr>
                                                    <td colSpan="2" className="text-end fw-bold">Order Total (from you):</td>
                                                    <td className="text-end fw-bold text-dark fs-5">{toINR(order.items.reduce((sum, i) => sum + i.subtotal, 0))}</td>
                                                </tr>
                                            </tfoot>
                                        </table>
                                    </div>
                                </div>
                                <div className="card-footer bg-light border-0 py-2 px-3 small">
                                    <i className="bi bi-geo-alt me-1"></i> <strong>Deliver to:</strong> {order.deliveryAddress}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default FarmerOrders;
