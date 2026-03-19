import React, { useState, useEffect, useContext } from 'react';
import { Navigate, Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import { AuthContext } from '../context/AuthContext';

function AdminDashboard() {
    const { user, apiFetch } = useContext(AuthContext);
    const [users, setUsers] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('users'); // 'users' or 'orders'

    useEffect(() => {
        if (user && user.role === 'ROLE_ADMIN') {
            fetchAdminData();
        }
    }, [user]);

    const fetchAdminData = async () => {
        try {
            const usersData = await apiFetch('/admin/users');
            const ordersData = await apiFetch('/admin/orders');
            setUsers(usersData || []);
            setOrders(ordersData || []);
        } catch (error) {
            console.error('Failed to load admin data', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleUserStatus = async (userId, newStatus) => {
        try {
            await apiFetch(`/admin/users/${userId}/status?status=${newStatus}`, { method: 'PUT' });
            Swal.fire({ icon: 'success', title: 'Status Updated', toast: true, position: 'top-end', showConfirmButton: false, timer: 1500 });
            fetchAdminData();
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Action Failed', text: error.message });
        }
    };

    const toINR = (amount) => '₹' + parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    if (!user || user.role !== 'ROLE_ADMIN') return <Navigate to="/" />;

    return (
        <div className="container py-5 fade-in">
            <div className="bg-white bg-opacity-75 p-3 rounded-4 shadow-sm mb-4">
                <h2 className="fw-bold text-dark mb-0">
                    <i className="bi bi-shield-lock me-2 text-danger"></i> Administrator Control Panel
                </h2>
            </div>

            <ul className="nav nav-pills mb-4" id="adminTabs">
                <li className="nav-item">
                    <button className={`nav-link rounded-pill me-2 px-4 shadow-sm ${activeTab === 'users' ? 'active bg-danger border-danger' : 'text-dark bg-white border'}`}
                        onClick={() => setActiveTab('users')}>
                        <i className="bi bi-people me-2"></i> User Accounts
                    </button>
                </li>
                <li className="nav-item">
                    <button className={`nav-link rounded-pill px-4 shadow-sm ${activeTab === 'orders' ? 'active bg-danger border-danger' : 'text-dark bg-white border'}`}
                        onClick={() => setActiveTab('orders')}>
                        <i className="bi bi-receipt me-2"></i> Global Orders
                    </button>
                </li>
            </ul>

            {loading ? (
                <div className="text-center py-5"><div className="spinner-border text-danger" role="status"></div></div>
            ) : activeTab === 'users' ? (
                <div className="card shadow-soft border-0 rounded-4 overflow-hidden">
                    <div className="card-header bg-white p-3 border-bottom"><h5 className="mb-0 fw-bold">Manage Users ({users.length})</h5></div>
                    <div className="table-responsive">
                        <table className="table table-hover mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th>ID</th>
                                    <th>Username</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                    <th className="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(u => (
                                    <tr key={u.id} className="align-middle">
                                        <td>{u.id}</td>
                                        <td className="fw-bold">{u.username}</td>
                                        <td>{u.email}</td>
                                        <td>
                                            <span className={`badge px-3 py-2 rounded-pill ${u.userType === 'FARMER' ? 'bg-success' : u.userType === 'ADMIN' ? 'bg-danger' : 'bg-primary'}`}>
                                                {u.userType}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`badge rounded-pill ${u.isActive ? 'bg-success' : 'bg-secondary'}`}>
                                                {u.isActive ? 'Active' : 'Deactivated'}
                                            </span>
                                        </td>
                                        <td className="text-end">
                                            <button className={`btn btn-sm rounded-pill px-3 ${u.isActive ? 'btn-outline-danger' : 'btn-outline-success'}`}
                                                onClick={() => toggleUserStatus(u.id, !u.isActive)}>
                                                {u.isActive ? 'Deactivate' : 'Activate'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="card shadow-soft border-0 rounded-4 overflow-hidden">
                    <div className="card-header bg-white p-3 border-bottom"><h5 className="mb-0 fw-bold">Global Orders History ({orders.length})</h5></div>
                    <div className="table-responsive">
                        <table className="table table-hover mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th>ID</th>
                                    <th>Date</th>
                                    <th>Customer ID</th>
                                    <th>Total</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map(o => (
                                    <tr key={o.id} className="align-middle">
                                        <td className="fw-bold">#{o.id}</td>
                                        <td>{new Date(o.orderDate).toLocaleDateString()}</td>
                                        <td>{o.customerId}</td>
                                        <td className="text-success fw-bold">{toINR(o.totalAmount)}</td>
                                        <td>
                                            <span className={`badge px-2 ${o.status === 'DELIVERED' ? 'bg-success' : 'bg-warning text-dark'}`}>{o.status}</span>
                                        </td>
                                        <td>
                                            <Link to={`/orders`} className="btn btn-sm btn-outline-secondary rounded-pill">Details</Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminDashboard;
