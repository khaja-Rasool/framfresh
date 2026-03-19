import React, { useState, useEffect, useContext } from 'react';
import { Navigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { AuthContext } from '../context/AuthContext';

function FarmerProducts() {
    const { user, apiFetch } = useContext(AuthContext);
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    const [formData, setFormData] = useState({
        id: '', name: '', price: '', unit: 'KG', qty: '', category: '', image: '', desc: ''
    });

    useEffect(() => {
        if (user && user.userType === 'FARMER') {
            fetchProducts();
            fetchCategories();
        }
    }, [user]);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const data = await apiFetch('/farmers/products');
            setProducts(data || []);
        } catch (error) {
            console.error('Failed to fetch farmer products');
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const data = await apiFetch('/categories');
            setCategories(data || []);
        } catch (error) {
            console.warn('Failed to fetch categories');
        }
    };

    const handleOpenModal = (product = null) => {
        if (product) {
            setFormData({
                id: product.id,
                name: product.name,
                price: product.unitPrice,
                unit: product.unitType,
                qty: product.availableQuantity,
                category: product.categoryId || '',
                image: product.imageUrl || '',
                desc: product.description || ''
            });
        } else {
            setFormData({
                id: '', name: '', price: '', unit: 'KG', qty: '', category: '', image: '', desc: ''
            });
        }
        setShowModal(true);
    };

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        const body = {
            name: formData.name,
            description: formData.desc,
            unitPrice: parseFloat(formData.price),
            unitType: formData.unit,
            availableQuantity: parseFloat(formData.qty),
            imageUrl: formData.image || null,
            categoryId: formData.category ? parseInt(formData.category) : null
        };

        try {
            if (formData.id) {
                await apiFetch(`/farmers/products/${formData.id}`, { method: 'PUT', body: JSON.stringify(body) });
                Swal.fire({ icon: 'success', title: 'Product Updated!', toast: true, position: 'top-end', showConfirmButton: false, timer: 2000 });
            } else {
                await apiFetch('/farmers/products', { method: 'POST', body: JSON.stringify(body) });
                Swal.fire({ icon: 'success', title: 'Product Added!', toast: true, position: 'top-end', showConfirmButton: false, timer: 2000 });
            }
            setShowModal(false);
            fetchProducts();
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Save Failed', text: error.message });
        }
    };

    const deleteProduct = async (id) => {
        const result = await Swal.fire({
            title: 'Delete product?',
            text: 'This will remove it from the marketplace.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc3545',
            cancelButtonColor: '#6c757d',
            confirmButtonText: 'Yes, Delete'
        });
        if (!result.isConfirmed) return;
        try {
            await apiFetch(`/farmers/products/${id}`, { method: 'DELETE' });
            Swal.fire({ icon: 'success', title: 'Deleted!', toast: true, position: 'top-end', showConfirmButton: false, timer: 1500 });
            fetchProducts();
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Error', text: error.message });
        }
    };

    if (!user || user.userType !== 'FARMER') return <Navigate to="/" />;

    const toINR = (amount) => '₹' + parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    return (
        <div className="container py-5 fade-in">
            <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
                <div>
                    <h2 className="fw-bold text-dark mb-0"><i className="bi bi-box-seam me-2 text-success"></i> My Products</h2>
                    <small className="text-muted">Manage your listings visible to customers</small>
                </div>
                <button className="btn btn-success rounded-pill px-4 fw-bold" onClick={() => handleOpenModal()}>
                    <i className="bi bi-plus-lg me-2"></i> Add New Product
                </button>
            </div>

            {loading ? (
                <div className="text-center py-5"><div className="spinner-border text-success" role="status"></div></div>
            ) : products.length === 0 ? (
                <div className="text-center py-5">
                    <i className="bi bi-box display-1 text-muted"></i>
                    <h4 className="mt-3 text-muted">No products yet</h4>
                    <p className="text-muted">Click "Add New Product" to list your first item.</p>
                </div>
            ) : (
                <div className="card border-0 shadow-soft rounded-4 overflow-hidden">
                    <table className="table table-hover mb-0 align-middle">
                        <thead className="table-success">
                            <tr>
                                <th style={{ width: '70px' }}></th>
                                <th>Product</th>
                                <th>Price</th>
                                <th>Unit</th>
                                <th>Stock</th>
                                <th>Status</th>
                                <th className="text-end">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map(p => (
                                <tr key={p.id}>
                                    <td>
                                        <img src={p.imageUrl || 'https://placehold.co/60x60?text=Item'}
                                            className="rounded-3" style={{ width: '55px', height: '55px', objectFit: 'cover' }}
                                            onError={(e) => e.target.src = 'https://placehold.co/60x60?text=Item'} alt="prod" />
                                    </td>
                                    <td>
                                        <div className="fw-bold">{p.name}</div>
                                        <small className="text-muted">{p.categoryName || 'Uncategorized'}</small>
                                    </td>
                                    <td className="fw-bold text-success">{toINR(p.unitPrice)}</td>
                                    <td><span className="badge bg-light text-dark border">{p.unitType}</span></td>
                                    <td>{p.availableQuantity ?? '—'}</td>
                                    <td>
                                        <span className={`badge rounded-pill ${p.isActive ? 'bg-success' : 'bg-secondary'}`}>
                                            {p.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="text-end">
                                        <button className="btn btn-sm btn-outline-primary rounded-pill me-1"
                                            onClick={() => handleOpenModal(p)}>
                                            <i className="bi bi-pencil"></i> Edit
                                        </button>
                                        <button className="btn btn-sm btn-outline-danger rounded-pill"
                                            onClick={() => deleteProduct(p.id)}>
                                            <i className="bi bi-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showModal && (
                <>
                    <div className="modal-backdrop fade show"></div>
                    <div className="modal fade show d-block" tabIndex="-1">
                        <div className="modal-dialog modal-lg modal-dialog-centered">
                            <div className="modal-content rounded-4 border-0 shadow">
                                <div className="modal-header border-0 pb-0">
                                    <h5 className="modal-title fw-bold">{formData.id ? 'Edit Product' : 'Add New Product'}</h5>
                                    <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                                </div>
                                <div className="modal-body pt-2">
                                    <form id="productForm" onSubmit={handleSubmit}>
                                        <div className="row g-3">
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold">Product Name *</label>
                                                <input type="text" name="name" className="form-control" required value={formData.name} onChange={handleChange} />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold">Price (₹) *</label>
                                                <input type="number" name="price" className="form-control" min="0" step="0.01" required value={formData.price} onChange={handleChange} />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold">Unit Type *</label>
                                                <select name="unit" className="form-select" required value={formData.unit} onChange={handleChange}>
                                                    <option value="KG">KG</option>
                                                    <option value="GRAM">GRAM</option>
                                                    <option value="LITER">LITER</option>
                                                    <option value="PIECE">PIECE</option>
                                                    <option value="DOZEN">DOZEN</option>
                                                    <option value="BUNCH">BUNCH</option>
                                                    <option value="BOX">BOX</option>
                                                    <option value="PACKET">PACKET</option>
                                                    <option value="COUNT">COUNT</option>
                                                </select>
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold">Available Quantity *</label>
                                                <input type="number" name="qty" className="form-control" min="0" required value={formData.qty} onChange={handleChange} />
                                            </div>
                                            <div className="col-12">
                                                <label className="form-label fw-semibold">Category</label>
                                                <select name="category" className="form-select" value={formData.category} onChange={handleChange}>
                                                    <option value="">-- Select Category --</option>
                                                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                                </select>
                                            </div>
                                            <div className="col-12">
                                                <label className="form-label fw-semibold">Image URL</label>
                                                <input type="url" name="image" className="form-control" value={formData.image} onChange={handleChange} />
                                            </div>
                                            <div className="col-12">
                                                <label className="form-label fw-semibold">Description</label>
                                                <textarea name="desc" className="form-control" rows="3" value={formData.desc} onChange={handleChange}></textarea>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                                <div className="modal-footer border-0">
                                    <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={() => setShowModal(false)}>Cancel</button>
                                    <button type="submit" form="productForm" className="btn btn-success rounded-pill px-5 fw-bold">
                                        <i className="bi bi-check-lg me-1"></i> Save Product
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default FarmerProducts;
