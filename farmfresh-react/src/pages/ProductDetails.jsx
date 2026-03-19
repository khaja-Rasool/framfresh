import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Swal from 'sweetalert2';

function ProductDetails() {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submittingReview, setSubmittingReview] = useState(false);
    const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
    const { user, apiFetch, refreshCartCount } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProductData = async () => {
            try {
                // Fetch Product
                const pResp = await fetch(`http://localhost:8080/api/products/${id}`);
                if (!pResp.ok) throw new Error('Product not found');
                const pData = await pResp.json();

                // Normalization
                const p = { ...pData };
                p.imageUrl = pData.imageUrl || pData.image_url || 'https://placehold.co/600x400';
                p.categoryName = pData.categoryName || (pData.category ? pData.category.name : 'General');
                p.farmerName = pData.farmerName || (pData.farmer ? pData.farmer.name : 'Local Farm');
                setProduct(p);

                // Fetch Reviews
                const rResp = await fetch(`http://localhost:8080/api/products/${id}/reviews`);
                if (rResp.ok) {
                    const rData = await rResp.json();
                    setReviews(rData || []);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
                Swal.fire({ icon: 'error', title: 'Oops...', text: 'Product data not available.' });
                navigate('/products');
            } finally {
                setLoading(false);
            }
        };

        fetchProductData();
    }, [id]);

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        if (!user) { navigate('/login'); return; }

        setSubmittingReview(true);
        try {
            await apiFetch('/reviews', {
                method: 'POST',
                body: JSON.stringify({
                    productId: product.id,
                    rating: parseInt(reviewForm.rating),
                    comment: reviewForm.comment
                })
            });

            Swal.fire({ icon: 'success', title: 'Review Submitted!', toast: true, position: 'top-end', showConfirmButton: false, timer: 1500 });
            setReviewForm({ rating: 5, comment: '' });

            // Refresh reviews
            const rResp = await fetch(`http://localhost:8080/api/products/${id}/reviews`);
            const rData = await rResp.json();
            setReviews(rData || []);
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Failed', text: error.message });
        } finally {
            setSubmittingReview(false);
        }
    };

    const handleAddToCart = async () => {
        if (!user) {
            Swal.fire({ icon: 'warning', title: 'Login Required', text: 'Please login as a Customer to add items.' });
            navigate('/login');
            return;
        }
        if (user.userType !== 'CUSTOMER') {
            Swal.fire({ icon: 'info', title: 'Action Denied', text: 'Only customers can purchase items.' });
            return;
        }

        try {
            await apiFetch('/cart/add', { method: 'POST', body: JSON.stringify({ productId: product.id, quantity: 1 }) });
            await refreshCartCount();
            Swal.fire({ icon: 'success', title: 'Added!', toast: true, position: 'top-end', showConfirmButton: false, timer: 1500 });
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Failed', text: error.message });
        }
    };

    const toINR = (amount) => '₹' + parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    if (loading) return <div className="text-center py-5"><div className="spinner-border text-success" role="status"></div></div>;
    if (!product) return null;

    return (
        <div className="container py-5 fade-in">
            <nav aria-label="breadcrumb" className="mb-4">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to="/" className="text-success text-decoration-none">Home</Link></li>
                    <li className="breadcrumb-item"><Link to="/products" className="text-success text-decoration-none">Shop</Link></li>
                    <li className="breadcrumb-item active" aria-current="page">{product.name}</li>
                </ol>
            </nav>

            <div className="row g-5">
                <div className="col-md-6">
                    <div className="card border-0 shadow-soft overflow-hidden rounded-4">
                        <img src={product.imageUrl} className="img-fluid" alt={product.name}
                            onError={(e) => e.target.src = 'https://placehold.co/600x400?text=Fresh+Produce'} />
                    </div>
                </div>
                <div className="col-md-6">
                    <div className="product-info-wrap">
                        <span className="badge bg-light text-success border border-success px-3 py-2 rounded-pill mb-3">
                            {product.categoryName}
                        </span>
                        <h1 className="fw-bold text-dark display-5 mb-3">{product.name}</h1>

                        <div className="d-flex align-items-center mb-4">
                            <h2 className="text-success fw-bold mb-0 me-3">{toINR(product.unitPrice)}</h2>
                            <span className="text-muted fs-5">/ {product.unitType || 'Unit'}</span>
                        </div>

                        <div className="p-3 bg-light rounded-4 border border-white shadow-sm mb-4">
                            <div className="d-flex align-items-center">
                                <i className="bi bi-person-circle fs-3 text-success me-3"></i>
                                <div>
                                    <div className="fw-bold">Sold by: {product.farmerName}</div>
                                    <div className="small text-muted">Verified FarmFresh Direct Partner</div>
                                </div>
                            </div>
                        </div>

                        <p className="lead text-muted mb-4">
                            {product.description || "This premium product is sourced directly from local organic farms, ensuring you receive only the freshest and most nutritious produce possible. No preservatives or artificial ripening agents are used."}
                        </p>

                        <div className="mb-4 d-flex align-items-center gap-3">
                            <span className="fw-bold">Availability:</span>
                            {product.availableQuantity > 0 ? (
                                <span className="text-success fw-bold"><i className="bi bi-check-circle-fill me-1"></i> In Stock ({product.availableQuantity} {product.unitType}s available)</span>
                            ) : (
                                <span className="text-danger fw-bold"><i className="bi bi-x-circle-fill me-1"></i> Out of Stock</span>
                            )}
                        </div>

                        <div className="d-grid gap-2 d-md-flex mt-5">
                            <button className="btn btn-success btn-lg px-5 rounded-pill fw-bold" onClick={handleAddToCart} disabled={product.availableQuantity <= 0}>
                                <i className="bi bi-cart-plus me-2"></i> Add to Cart
                            </button>
                            <Link to="/products" className="btn btn-outline-secondary btn-lg px-4 rounded-pill">
                                Keep Browsing
                            </Link>
                        </div>

                        <div className="mt-5 border-top pt-4">
                            <div className="row g-4">
                                <div className="col-4 text-center">
                                    <i className="bi bi-truck text-success fs-3"></i>
                                    <div className="small fw-bold mt-1">Fast Delivery</div>
                                </div>
                                <div className="col-4 text-center">
                                    <i className="bi bi-shield-check text-success fs-3"></i>
                                    <div className="small fw-bold mt-1">Quality Assured</div>
                                </div>
                                <div className="col-4 text-center">
                                    <i className="bi bi-arrow-repeat text-success fs-3"></i>
                                    <div className="small fw-bold mt-1">Easy Returns</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Reviews Section */}
            <div className="mt-5 pt-5 border-top">
                <div className="row g-5">
                    <div className="col-lg-7">
                        <h3 className="fw-bold mb-4">Customer Reviews ({reviews.length})</h3>
                        {reviews.length === 0 ? (
                            <div className="p-4 bg-light rounded-4 text-center">
                                <i className="bi bi-chat-left-dots fs-1 text-muted"></i>
                                <p className="mt-2 text-muted">No reviews yet. Be the first to share your experience!</p>
                            </div>
                        ) : (
                            <div className="review-list">
                                {reviews.map(rev => (
                                    <div key={rev.id} className="card border-0 shadow-sm p-4 mb-3 rounded-4">
                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                            <div className="fw-bold fs-6">{rev.customerName}</div>
                                            <div className="text-warning">
                                                {[...Array(5)].map((_, i) => (
                                                    <i key={i} className={`bi bi-star${i < rev.rating ? '-fill' : ''} me-1`}></i>
                                                ))}
                                            </div>
                                        </div>
                                        <p className="text-muted mb-0">{rev.comment}</p>
                                        <small className="extra-small text-muted mt-2 d-block">
                                            {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : 'Recent Purchase'}
                                        </small>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="col-lg-5">
                        <div className="card border-0 shadow-soft p-4 rounded-4 sticky-top" style={{ top: '100px' }}>
                            <h4 className="fw-bold mb-3">Add a Review</h4>
                            {user && user.userType === 'CUSTOMER' ? (
                                <form onSubmit={handleReviewSubmit}>
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">Rating</label>
                                        <select className="form-select rounded-pill"
                                            value={reviewForm.rating}
                                            onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}>
                                            <option value="5">5 Stars - Excellent</option>
                                            <option value="4">4 Stars - Good</option>
                                            <option value="3">3 Stars - Average</option>
                                            <option value="2">2 Stars - Poor</option>
                                            <option value="1">1 Star - Terrible</option>
                                        </select>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">Your Experience</label>
                                        <textarea className="form-control rounded-4" rows="4"
                                            placeholder="Tell us about the quality, taste, or freshness..."
                                            value={reviewForm.comment}
                                            onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                                            required></textarea>
                                    </div>
                                    <button type="submit" className="btn btn-success w-100 py-2 rounded-pill fw-bold" disabled={submittingReview}>
                                        {submittingReview ? 'Submitting...' : 'Post Review'}
                                    </button>
                                </form>
                            ) : (
                                <div className="text-center py-4 bg-light rounded-4">
                                    <i className="bi bi-person-lock fs-2 text-muted"></i>
                                    <p className="mt-2 mb-0 px-3">Please <Link to="/login" className="text-success fw-bold">Login</Link> as a Customer to post reviews.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProductDetails;
