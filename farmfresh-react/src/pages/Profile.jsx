import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { AuthContext } from '../context/AuthContext';

function Profile() {
    const { user, apiFetch, login } = useContext(AuthContext);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: '', // This will map to deliveryAddress for customers
        // Farmer specific
        farmName: '',
        farmLocation: '',
        description: ''
    });

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        fetchProfile();
    }, [user]);

    const fetchProfile = async () => {
        try {
            const endpoint = user.userType === 'FARMER' ? '/farmers/profile' : '/customers/profile';
            const data = await apiFetch(endpoint);
            if (data) {
                setFormData({
                    name: data.username || '', // Backend sends username as profile name usually
                    email: data.email || '',
                    phone: data.phone || '',
                    address: data.deliveryAddress || data.address || '',
                    farmName: data.farmName || '',
                    farmLocation: data.location || '', // Backend uses 'location'
                    description: data.description || ''
                });
            }
        } catch (error) {
            console.error('Failed to load profile', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const isFarmer = user.userType === 'FARMER';
            const endpoint = isFarmer ? '/farmers/profile' : '/customers/profile';
            
            const payload = isFarmer ? {
                farmName: formData.farmName,
                location: formData.farmLocation,
                address: formData.address,
                phone: formData.phone
            } : {
                deliveryAddress: formData.address,
                phone: formData.phone
            };

            const data = await apiFetch(endpoint, {
                method: 'PUT',
                body: JSON.stringify(payload)
            });

            if (data) {
                Swal.fire({ icon: 'success', title: 'Profile Updated!', toast: true, position: 'top-end', showConfirmButton: false, timer: 2000 });
            }
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Update Failed', text: error.message });
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="text-center py-5"><div className="spinner-border text-success" role="status"></div></div>;

    const isFarmer = user.userType === 'FARMER';

    return (
        <div className="container py-5 fade-in">
            <div className="row justify-content-center">
                <div className="col-lg-8">
                    <div className="card border-0 shadow-soft rounded-4 overflow-hidden bg-white bg-opacity-75">
                        <div className="card-header bg-success text-white p-4">
                            <h3 className="fw-bold mb-0">
                                <i className="bi bi-person-gear me-2"></i>
                                {isFarmer ? 'Farmer Profile Settings' : 'Customer Account Settings'}
                            </h3>
                        </div>
                        <div className="card-body p-4 p-md-5">
                            <form onSubmit={handleSubmit}>
                                <div className="row g-4">
                                    <div className="col-md-6">
                                        <label className="form-label fw-bold">Full Name</label>
                                        <input type="text" name="name" className="form-control"
                                            value={formData.name} onChange={handleChange} required />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label fw-bold">Email Address</label>
                                        <input type="email" name="email" className="form-control"
                                            value={formData.email} onChange={handleChange} required />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label fw-bold">Phone Number</label>
                                        <input type="tel" name="phone" className="form-control"
                                            value={formData.phone} onChange={handleChange} />
                                    </div>
                                    <div className="col-12">
                                        <label className="form-label fw-bold">{isFarmer ? 'Farm Address' : 'Delivery Address'}</label>
                                        <textarea name="address" className="form-control" rows="2"
                                            value={formData.address} onChange={handleChange}></textarea>
                                    </div>

                                    {isFarmer && (
                                        <>
                                            <div className="col-12 border-top pt-4 mt-4">
                                                <h5 className="fw-bold text-success mb-3">Farm Information</h5>
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label fw-bold">Farm Name</label>
                                                <input type="text" name="farmName" className="form-control border-success-subtle"
                                                    value={formData.farmName} onChange={handleChange} />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label fw-bold">Farm Location</label>
                                                <input type="text" name="farmLocation" className="form-control border-success-subtle"
                                                    value={formData.farmLocation} onChange={handleChange} />
                                            </div>
                                            <div className="col-12">
                                                <label className="form-label fw-bold">About Your Farm</label>
                                                <textarea name="description" className="form-control border-success-subtle" rows="3"
                                                    placeholder="Tell customers about your mission and produce..."
                                                    value={formData.description} onChange={handleChange}></textarea>
                                            </div>
                                        </>
                                    )}

                                    <div className="col-12 mt-5">
                                        <button type="submit" className="btn btn-success px-5 py-2 rounded-pill fw-bold" disabled={submitting}>
                                            {submitting ? 'Saving Changes...' : 'Save Profile'}
                                        </button>
                                        <button type="button" className="btn btn-link text-muted ms-3 text-decoration-none" onClick={() => navigate('/dashboard')}>
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Profile;
