import React, { useContext } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

function Dashboard() {
    const { user } = useContext(AuthContext);

    if (!user) {
        return <Navigate to="/login" />;
    }

    const isFarmer = user.userType === 'FARMER';
    const roleText = isFarmer ? 'Seller Hub' : 'My Account';
    const icon = isFarmer ? 'bi-shop' : 'bi-bag-check';

    return (
        <div className="container py-5 fade-in">
            <div className="d-flex justify-content-between align-items-center mb-4 bg-white bg-opacity-75 p-3 rounded-4 shadow-sm">
                <h2 className="fw-bold text-dark mb-0"><i className={`bi ${icon} me-2 text-success`}></i> {roleText}</h2>
                <span className="badge bg-success py-2 px-3 fs-6 rounded-pill">Welcome, {user.username}!</span>
            </div>
            <div className="row">
                <div className="col-md-3 mb-4">
                    <div className="list-group shadow-sm border-0 rounded-4 overflow-hidden">
                        <Link to="/dashboard" className="list-group-item list-group-item-action active bg-success border-success">
                            <i className="bi bi-speedometer2 me-2"></i> Overview
                        </Link>
                        {isFarmer ? (
                            <Link to="/farmer-products" className="list-group-item list-group-item-action">
                                <i className="bi bi-box-seam me-2"></i> My Products
                            </Link>
                        ) : (
                            <Link to="/cart" className="list-group-item list-group-item-action">
                                <i className="bi bi-cart3 me-2"></i> My Cart
                            </Link>
                        )}
                        {isFarmer ? (
                            <Link to="/farmer-orders" className="list-group-item list-group-item-action">
                                <i className="bi bi-receipt me-2"></i> Manage Orders
                            </Link>
                        ) : (
                            <Link to="/orders" className="list-group-item list-group-item-action">
                                <i className="bi bi-receipt me-2"></i> My Orders
                            </Link>
                        )}
                        <Link to="/profile" className="list-group-item list-group-item-action">
                            <i className="bi bi-gear me-2"></i> Settings
                        </Link>
                    </div>
                </div>

                <div className="col-md-9">
                    <div className="card border-0 shadow-soft p-4 rounded-4">
                        <h4 className="mb-4 fw-bold text-muted">Account Overview</h4>
                        <div className="alert alert-success border-0 rounded-3">
                            <i className="bi bi-check-circle-fill me-2"></i> Backend is <strong>LIVE</strong> and connected!
                        </div>
                        {isFarmer && (
                            <div className="alert alert-info border-0 rounded-3">
                                <i className="bi bi-lightbulb me-2"></i>
                                You are logged in as a <strong>Farmer</strong>. Go to{' '}
                                <Link to="/farmer-products" className="alert-link">My Products</Link>
                                {' '}to manage your listings.
                            </div>
                        )}
                        <div className="row gy-3 mt-2">
                            <div className="col-md-4">
                                <div className="p-3 bg-light rounded-3 text-center">
                                    <i className="bi bi-person-badge text-success fs-2"></i>
                                    <h6 className="mt-2 fw-bold">{user.userType}</h6>
                                    <small className="text-muted">Account Type</small>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="p-3 bg-light rounded-3 text-center">
                                    <i className="bi bi-envelope text-success fs-2"></i>
                                    <h6 className="mt-2 fw-bold text-truncate">{user.email}</h6>
                                    <small className="text-muted">Email</small>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="p-3 bg-light rounded-3 text-center">
                                    <i className="bi bi-shield-check text-success fs-2"></i>
                                    <h6 className="mt-2 fw-bold">Active</h6>
                                    <small className="text-muted">Status</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
