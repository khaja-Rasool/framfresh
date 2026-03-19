import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { AuthContext } from '../context/AuthContext';

function Register() {
    const [formData, setFormData] = useState({
        username: '', email: '', password: '', phone: '', userType: 'CUSTOMER',
        farmName: '', location: '', deliveryAddress: ''
    });
    const [loading, setLoading] = useState(false);

    const { apiFetch } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const body = {
                username: formData.username,
                email: formData.email,
                password: formData.password,
                phone: formData.phone,
                userType: formData.userType
            };
            if (formData.userType === 'FARMER') {
                body.farmName = formData.farmName;
                body.location = formData.location;
            } else {
                body.deliveryAddress = formData.deliveryAddress;
            }

            await apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(body) });
            Swal.fire({ icon: 'success', title: 'Registered!', text: 'Account created successfully. Please login.', timer: 2000, showConfirmButton: false });
            navigate('/login');
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Registration Failed', text: error.message });
            setLoading(false);
        }
    };

    return (
        <div className="container py-5 fade-in d-flex justify-content-center">
            <div className="card p-4 shadow-hover border-0" style={{ maxWidth: '500px', width: '100%' }}>
                <h3 className="fw-bold text-center text-success mb-4">Create Account</h3>
                <form onSubmit={handleRegister}>
                    <div className="mb-3">
                        <label className="form-label fw-bold text-muted">Username</label>
                        <input type="text" name="username" className="form-control" required value={formData.username} onChange={handleChange} />
                    </div>
                    <div className="mb-3">
                        <label className="form-label fw-bold text-muted">Email address</label>
                        <input type="email" name="email" className="form-control" required value={formData.email} onChange={handleChange} />
                    </div>
                    <div className="mb-3">
                        <label className="form-label fw-bold text-muted">Password</label>
                        <input type="password" name="password" className="form-control" required value={formData.password} onChange={handleChange} />
                    </div>
                    <div className="mb-3">
                        <label className="form-label fw-bold text-muted">Phone Number</label>
                        <input type="text" name="phone" className="form-control" required value={formData.phone} onChange={handleChange} />
                    </div>
                    <div className="mb-4">
                        <label className="form-label fw-bold text-muted">I am a...</label>
                        <select name="userType" className="form-select" value={formData.userType} onChange={handleChange}>
                            <option value="CUSTOMER">Customer (Buyer)</option>
                            <option value="FARMER">Farmer (Seller)</option>
                        </select>
                    </div>

                    {formData.userType === 'FARMER' ? (
                        <div className="mb-4 p-3 bg-light rounded-3 border">
                            <div className="mb-3">
                                <label className="form-label fw-bold text-muted">Farm Name</label>
                                <input type="text" name="farmName" className="form-control" value={formData.farmName} onChange={handleChange} />
                            </div>
                            <div className="mb-2">
                                <label className="form-label fw-bold text-muted">Location</label>
                                <input type="text" name="location" className="form-control" value={formData.location} onChange={handleChange} />
                            </div>
                        </div>
                    ) : (
                        <div className="mb-4 p-3 bg-light rounded-3 border">
                            <div className="mb-2">
                                <label className="form-label fw-bold text-muted">Delivery Address</label>
                                <input type="text" name="deliveryAddress" className="form-control" value={formData.deliveryAddress} onChange={handleChange} />
                            </div>
                        </div>
                    )}

                    <button type="submit" className="btn btn-primary w-100 py-2 fs-5" disabled={loading}>
                        {loading ? <><span className="spinner-border spinner-border-sm"></span> Processing...</> : <><i className="bi bi-person-plus"></i> Sign Up</>}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Register;
